import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { bookSchemaMatches, sequelPurchaseChecks } from '../scripts/book-contract.mjs';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const source = await read('script.js');
const cutoff = Date.UTC(2026, 11, 31);
const paperback = 'https://www.amazon.com/dp/B0HXLWRSBV';
const kindle = 'https://www.amazon.com/dp/B0HXM2VKH4';
const pages = ['index.html', 'big-barnyard-race.html'];
const schemas = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, textContent]) => ({ textContent }));

// Execute the shipped script against a small DOM and a controllable UTC clock.
// Read product URLs and JSON-LD from each actual page. Never contact a retailer.
function render(html, now) {
  const state = { now, timers: new Map(), links: [], tags: schemas(html) };
  const events = {};
  const listen = (event, handler) => { events[event] = handler; };
  const module = html.match(/<section [^>]*id="big-barnyard-race"[\s\S]*?<\/section>/)?.[0];
  const promo = html.includes('data-race-promo') ? {} : null;
  const status = {
    dataset: { releaseUrl: module?.match(/data-release-url="([^"]+)"/)?.[1] },
    isConnected: true,
    replaceWith(link) {
      Object.defineProperty(link, 'replaceWith', { value: original => {
        assert.equal(original, status);
        state.links.splice(state.links.indexOf(link), 1);
        original.isConnected = true;
      } });
      state.links.push(link);
      this.isConnected = false;
    }
  };
  const label = {};
  const ebook = { href: module?.match(/<a [^>]*href="([^"]+)"[^>]*data-race-kindle>/)?.[1] };
  const elements = {
    '.format-status[data-release-url]': status,
    '[data-race-label]': label,
    '[data-race-kindle]': ebook
  };
  const race = module && { querySelector: selector => elements[selector] };
  const document = {
    querySelector: selector => ({ '#big-barnyard-race': race, '[data-race-promo]': promo })[selector],
    querySelectorAll: selector => selector === 'script[type="application/ld+json"]' ? state.tags : [],
    createElement: name => ({ name }),
    addEventListener: listen
  };
  runInNewContext(source, {
    Date: class extends Date { static now() { return state.now; } },
    document, window: { addEventListener: listen, matchMedia: () => ({ matches: true }) },
    setTimeout(fn, delay) { state.timers.set(fn, delay); return fn; },
    clearTimeout(fn) { state.timers.delete(fn); }
  });
  return Object.assign(state, { events, status, label, ebook, promo, document });
}

for (const path of pages) {
  const html = await read(path);
  const home = path === pages[0];
  const expected = schemas(html).map(tag => JSON.parse(tag.textContent));
  const released = structuredClone(expected);
  released.at(-1).workExample.find(book => book.isbn === '9798983435025').url = paperback;

  function verify(state, live) {
    assert.equal(state.ebook.href, kindle);
    assert.equal(state.ebook.textContent, live ? 'Kindle on Amazon' : 'Pre-order Kindle');
    assert.equal(state.label.textContent.trim(), live ? 'Published' : 'Coming');
    if (home) assert.match(state.promo.textContent, live ? /^Shop Book Two/ : /Coming December 31, 2026/);
    assert.equal(state.status.isConnected, !live);
    assert.equal(state.timers.size, 1);
    assert.deepEqual(state.tags.map(tag => JSON.parse(tag.textContent)), live ? released : expected);
    assert.deepEqual(state.links, live ? [{
      name: 'a', className: 'format-link', href: paperback, target: '_blank',
      rel: 'noopener', textContent: 'Paperback on Amazon'
    }] : []);
  }

  test(path + ' | static fallback, metadata and scope', () => {
    assert.doesNotMatch(html, /pre-order|coming december|available december|inStock/i);
    assert.match(html, /<script src="script\.js\?v=[a-z0-9]+" defer><\/script>/);
    assert.match(html, /<meta property="og:description" content="[^"]*Big Barnyard Race/);
    assert.match(html, /<meta name="description" content="[^"]*Big Barnyard Race/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
    assert.equal(html.match(/data-race-promo/g)?.length ?? 0, home ? 1 : 0);
    assert.equal(html.match(/data-race-kindle/g).length, 1);
    const page = home ? 'homepage-sequel' : 'sequel';
    assert.ok(bookSchemaMatches(html, page));
    assert.ok(!bookSchemaMatches(html.replace('9798983435025', '9798983435032'), page));
    assert.ok(!sequelPurchaseChecks(html.replace(paperback, kindle))['paperback-release']);
    assert.ok(!sequelPurchaseChecks(html.replace('Check back for hardcover', 'Available now'))['hardcover-status']);
  });

  test(path + ' | 1 ms before, exactly at, and well after midnight UTC', () => {
    verify(render(html, cutoff - 1), false);
    verify(render(html, cutoff), true);
    verify(render(html, cutoff + 86400000 * 365), true);
  });

  test(path + ' | open tab, suspended tab and history restoration', () => {
    for (const event of ['timer', 'visibilitychange', 'pageshow']) {
      const state = render(html, cutoff - 1);
      verify(state, false);
      const [[wake, delay]] = state.timers;
      assert.equal(delay, 1);
      state.now = cutoff;
      if (event === 'timer') wake();
      else state.events[event]();
      state.events.pageshow();
      state.events.visibilitychange();
      verify(state, true);
    }
  });

  test(path + ' | clock correction restores the embargo and clears the edition URL', () => {
    const state = render(html, cutoff);
    state.now = cutoff - 120000;
    state.events.focus();
    verify(state, false);
    state.document.hidden = true;
    state.events.visibilitychange();
    assert.equal(state.timers.size, 0);
    state.now = cutoff;
    state.document.hidden = false;
    state.events.visibilitychange();
    verify(state, true);
  });

  test(path + ' | reject other ASINs, tracking redirects and malformed destinations', () => {
    for (const url of [kindle, 'https://www.amazon.com/dp/B0BH33T6S3', paperback + '?ref=test', paperback + '/']) {
      const state = render(html.replace(paperback, url), cutoff);
      assert.equal(state.links.length, 0);
      assert.deepEqual(state.tags.map(tag => JSON.parse(tag.textContent)), expected);
      assert.match(state.status.textContent, /9798983435025/);
    }
  });

  test(path + ' | malformed unrelated schema cannot break the paperback transition', () => {
    const state = render('<script type="application/ld+json">{</script>' + html, cutoff);
    assert.equal(state.links[0].href, paperback);
    assert.deepEqual(JSON.parse(state.tags.at(-1).textContent), released.at(-1));
  });

  test(path + ' | early wakeup and invalid destination fail closed', () => {
    const state = render(html, cutoff - 90 * 86400000);
    const [[wake, delay]] = state.timers;
    assert.ok(delay > 0 && delay < 2 ** 31);
    wake();
    verify(state, false);
    const broken = render(html.replace(paperback, 'https://example.com/'), cutoff);
    assert.equal(broken.links.length, 0);
    assert.deepEqual(broken.tags.map(tag => JSON.parse(tag.textContent)), expected);
  });
}

test('no release work on signed-copy or unrelated pages', () => {
  for (const html of ['', '<body class="preorder-page"></body>']) {
    const state = render(html, cutoff);
    assert.equal(state.timers.size, 0);
    assert.equal(state.links.length, 0);
    assert.equal(state.events.pageshow, undefined);
  }
});

test('Book Two schema agrees across pages and the mobile announcement stays accessible', async () => {
  const [index, sequel, css] = await Promise.all([...pages, 'styles.css'].map(read));
  assert.deepEqual(JSON.parse(schemas(index).at(-1).textContent), JSON.parse(schemas(sequel)[0].textContent));
  assert.match(css, /\.home-page \.announcement\s*\{[^}]*display:\s*flex/);
  assert.match(css, /\.home-page \.announcement a\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /\.format-link,\s*\.format-status\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /@media \(max-width: 600px\)\s*\{\s*\.book-two \.sequel-jump \{ width: 100%/);
});
