import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  amazonHrefs, approvedAmazonHref, bookOneHardcoverAmazon, bookOneHardcoverBarnesNoble,
  bookSchemaMatches, farmDashChecks, homepageModuleChecks,
  sequelCopyChecks, sequelPageLinkChecks, sequelPurchaseChecks, soldOutFormatsMatch
} from '../scripts/book-contract.mjs';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('homepage keeps each book’s purchase paths in its own module', async () => {
  const html = await read('index.html');
  assert.doesNotMatch(html, /Frog(?:'|’)?s Quest|game\.html|frog-quest|fishing game/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/adognamedfrog\.com\/">/);
  assert.match(html, /<meta property="og:image:alt" content="Cover of A Dog Named Frog by Joshua Allen Lanham">/);
  assert.match(html, /mailto:joshualanham55@gmail\.com/);
  assert.ok(bookSchemaMatches(html, 'homepage'), 'Book One schema must include the Barnes & Noble hardcover');
  assert.match(html, /<strong>35 pages<\/strong><span>Paperback print length<\/span>/);
  assert.match(html, /href="https:\/\/www\.amazon\.com\/review\/create-review\?asin=B0BH33T6S3"/);
  assert.match(html, /<p class="purchase-note">Paperback and Kindle editions on Amazon\. Hardcover at Barnes & Noble\.<\/p>/);
  assert.doesNotMatch(html, /<iframe\b|preorder-form|signed-hardcover|farm-tune-toggle|frog-tune\.js/i);
  assert.doesNotMatch(html, /signed-promo|href="preorder\.html"/);
  assert.doesNotMatch(html, /<form\b/i);
  assert.doesNotMatch(html, /christmas/i);
  assert.doesNotMatch(html, /children ask to hear again|Little-reader approved|Grown-ups appreciate/i);

  for (const [check, ok] of Object.entries(homepageModuleChecks(html))) {
    assert.ok(ok, check);
  }
  const hero = html.match(/<section class="series-hero"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...hero.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ['#books', '/farm-dash/']);
  const play = hero.match(/<a [^>]*href="\/farm-dash\/"[^>]*>([\s\S]*?)<\/a>/)[1];
  assert.match(play, /<span>Play <span class="dash-name">Frog’s <\/span>Farm Dash<\/span>\s*$/);
  assert.match(play, /<svg [^>]*aria-hidden="true"/);
  const finalCta = html.match(/<section class="final-cta"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...finalCta.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ['#book-one', '#big-barnyard-race']);
  assert.ok(html.indexOf('id="big-barnyard-race"') < html.indexOf('id="true-story"'));
  assert.ok(html.indexOf('id="true-story"') < html.indexOf('id="author"'));
});

test('homepage contract rejects purchase links under the wrong book or outside both modules', async () => {
  const html = await read('index.html');
  const addLink = (at, href) => html.replace(at, `${at}<a href="${href}">Book</a>`);
  const bookOne = 'id="book-one-title">A Dog Named Frog</h2>';
  const bookTwo = 'id="sequel-title">A Dog Named Frog and <span>the Big Barnyard Race</span></h2>';
  for (const asin of ['B0HXLWRSBV', 'B0HXM2VKH4']) {
    assert.equal(homepageModuleChecks(addLink(bookOne, `https://www.amazon.com/dp/${asin}`))['book-one-link-scope'], false);
  }
  const amazonHardcoverCard = html.replace(`href="${bookOneHardcoverBarnesNoble}"`, `href="${bookOneHardcoverAmazon}"`);
  const wrongHardcover = homepageModuleChecks(amazonHardcoverCard);
  assert.equal(wrongHardcover['book-one-formats'], false);
  assert.equal(wrongHardcover['book-one-link-scope'], false);
  assert.equal(homepageModuleChecks(addLink(bookOne, bookOneHardcoverAmazon))['book-one-link-scope'], false);
  for (const href of ['https://www.amazon.com/dp/B0BH33T6S3', bookOneHardcoverAmazon, bookOneHardcoverBarnesNoble]) {
    assert.equal(homepageModuleChecks(addLink(bookTwo, href))['book-two-link-scope'], false);
  }
  const wsazLink = html.match(/<a\b[^>]*href="https:\/\/www\.wsaz\.com[^"]+"[^>]*>[^<]+<\/a>/)[0];
  const movedWsaz = html.replace(wsazLink, '').replace(bookTwo, `${bookTwo}${wsazLink}`);
  assert.equal(homepageModuleChecks(movedWsaz)['book-one-link-scope'], false);
  assert.equal(homepageModuleChecks(movedWsaz)['book-two-link-scope'], false);
  for (const href of [bookOneHardcoverAmazon, bookOneHardcoverBarnesNoble]) {
    assert.equal(homepageModuleChecks(addLink('<footer>', href))['outside-module-links'], false);
  }
});

test('sequel link and format contracts reject header and footer purchases and a fourth format row', async () => {
  const [index, sequel] = await Promise.all(['index.html', 'big-barnyard-race.html'].map(read));
  const hardcover = `<a href="${bookOneHardcoverAmazon}">Buy hardcover</a>`;
  for (const boundary of ['</header>', '</footer>']) {
    const wrongBook = sequel.replace(boundary, `${hardcover}${boundary}`);
    assert.equal(sequelPageLinkChecks(wrongBook)['page-link-set'], false);
  }
  const extraRow = '<li><a href="https://www.amazon.com/dp/B0HXM2VKH4">Buy hardcover</a></li>';
  for (const html of [index, sequel]) {
    const extraFormat = html.replace(/(<ul class="format-cards" aria-label="The Big Barnyard Race formats">[\s\S]*?)(<\/ul>)/, `$1${extraRow}$2`);
    assert.equal(sequelPurchaseChecks(extraFormat)['sequel-formats-and-prices'], false);
  }
  const extraBookOneRow = index.replace(/(<ul class="format-cards" aria-label="A Dog Named Frog formats">[\s\S]*?)(<\/ul>)/, '$1<li>Buy hardcover</li>$2');
  assert.equal(homepageModuleChecks(extraBookOneRow)['book-one-formats'], false);
});

test('both sequel surfaces enforce the scheduled print and Kindle paths', async () => {
  const paths = ['index.html', 'big-barnyard-race.html', 'preorder.html', 'game.html', '404.html'];
  const [index, sequel, ...otherPages] = await Promise.all(paths.map(read));
  const amazonLinks = amazonHrefs([index, sequel, ...otherPages].join(''));
  assert.ok(amazonLinks.length > 0 && amazonLinks.every(approvedAmazonHref), 'all Amazon hrefs must use approved destinations');
  assert.doesNotMatch(otherPages.join('') + await read('frog-tune.js'), /B0HXLWRSBV|\bdata-release-url\b/i);
  const script = await read('script.js');
  const guard = "if (url !== 'https://www.amazon.com/dp/B0HXLWRSBV')";
  assert.ok(script.includes(guard));
  assert.doesNotMatch(script.replace(guard, ''), /B0HXLWRSBV|\bdata-release-url\s*=/i);
  for (const [path, html] of [[paths[0], index], [paths[1], sequel]]) {
    for (const [check, ok] of Object.entries({ ...sequelPurchaseChecks(html), ...sequelCopyChecks(html) })) {
      assert.ok(ok, `${path}: ${check}`);
    }
  }
  for (const [check, ok] of Object.entries(sequelPageLinkChecks(sequel))) assert.ok(ok, check);
  assert.ok(bookSchemaMatches(sequel, 'sequel'), 'sequel schema must describe both print editions and the Kindle link');
});

test('approved sequel copy rejects identical drift on both pages', async () => {
  for (const path of ['index.html', 'big-barnyard-race.html']) {
    const html = await read(path);
    assert.equal(sequelCopyChecks(html.replace('The Big Race Is On!', 'The Big Race Is Here!'))['sequel-story'], false);
    assert.equal(sequelCopyChecks(html.replace('He is just a dog.', 'He is only a dog.'))['sequel-story'], false);
    assert.equal(sequelCopyChecks(html.replace('Frog and <span>the Big', 'Frog: <span>The Big'))['sequel-title'], false);
  }
});

test('book schema rejects missing or cross-book URLs and unapproved edition identifiers', async () => {
  const [index, preorder, sequel] = await Promise.all(['index.html', 'preorder.html', 'big-barnyard-race.html'].map(read));
  const invalidEdition = (html, page, format, change) => {
    const mutated = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, json, close) => {
      const book = JSON.parse(json);
      change(book.workExample.find(edition => edition.bookFormat.endsWith(`/${format}`)));
      return open + JSON.stringify(book) + close;
    });
    assert.equal(bookSchemaMatches(mutated, page), false);
  };
  invalidEdition(index, 'homepage', 'Paperback', edition => { edition.url = 'https://www.amazon.com/dp/B0HXM2VKH4'; });
  invalidEdition(index, 'homepage', 'Hardcover', edition => { delete edition.url; });
  invalidEdition(index, 'homepage', 'Hardcover', edition => { edition.url = bookOneHardcoverAmazon; });
  invalidEdition(index, 'homepage', 'EBook', edition => { edition.isbn = '9798849208596'; });
  invalidEdition(preorder, 'preorder', 'Hardcover', edition => { edition.url = bookOneHardcoverBarnesNoble; });
  invalidEdition(sequel, 'sequel', 'Paperback', edition => { edition.url = bookOneHardcoverAmazon; });
  invalidEdition(sequel, 'sequel', 'Hardcover', edition => { edition.identifier = 'invented'; });
  invalidEdition(sequel, 'sequel', 'EBook', edition => { edition['@id'] = 'https://example.com/ebook'; });
});

test('Book Two paperback release marker belongs only on the unlinked paperback status', async () => {
  const html = await read('big-barnyard-race.html');
  const marker = 'data-release-url="https://www.amazon.com/dp/B0HXLWRSBV"';
  const status = '<span class="format-status">Check back for hardcover</span>';
  const duplicate = html.replace(status, `<span class="format-status" ${marker}>Check back for hardcover</span>`);
  const moved = duplicate.replace(` ${marker}`, '');
  const href = html.replace('<footer>', '<footer><a href="https://www.amazon.com/dp/B0HXLWRSBV">Paperback</a>');
  for (const invalid of [duplicate, moved, href, html.replace(marker, '')]) {
    assert.equal(sequelPurchaseChecks(invalid)['paperback-release'], false);
  }
  assert.equal(sequelPurchaseChecks(duplicate)['hardcover-status'], false);
});

test('signed hardcover page is a sold-out notice with no order form', async () => {
  const html = await read('preorder.html');
  assert.match(html, /<title>Signed Hardcovers Sold Out \| A Dog Named Frog<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]*signed hardcover[^"]*">/);
  assert.doesNotMatch(html, /christmas/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/adognamedfrog\.com\/preorder\.html">/);
  assert.match(html, /<link rel="icon" href="favicon.svg"/);
  assert.match(html, /<link rel="stylesheet" href="styles.css[^"<>]*">/);
  assert.match(html, /<script src="script.js[^"<>]*" defer><\/script>/);
  const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]+)"`))?.[1];
  assert.doesNotMatch(html, /<iframe\b/i);
  const section = html.match(/<section\b[^>]*id="signed-hardcover"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.match(section, /All 25 signed hardcovers are spoken for/);
  assert.ok(soldOutFormatsMatch(section), 'sold-out panel must offer the correct Hardcover, Paperback, and Kindle links');
  assert.match(html, /href="\.\/#book-one">Shop the book/);
  assert.match(html, /class="nav-cta" href="\.\/#book-one">Shop Book One<\/a>/);
  assert.match(html, /<a class="mobile-buy" data-mobile-buy href="\.\/#book-one"/);
  assert.doesNotMatch(html, /<form\b|preorder-form|entry\.\d+|forms\.gle|docs\.google\.com\/forms/i);
  assert.match(section, /<button\b[^>]*id="farm-tune-toggle"[^>]*aria-pressed="false"/);
  assert.match(html, /<script src="frog-tune.js" defer><\/script>/);
  assert.ok((await read('frog-tune.js')).length > 0);
  for (const path of ['assets/preorder-art/hardcover-sunlit-tray.webp', 'assets/preorder-art/hardcover-cover.webp', 'assets/preorder-art/hardcover-blue-spine.webp', 'assets/preorder-art/hardcover-gold-lettering.webp', 'assets/preorder-art/portrait-frog.svg', 'assets/preorder-art/sunny-valley-backdrop.svg']) {
    assert.ok(section.includes(path));
    assert.ok((await readFile(new URL(`../${path}`, import.meta.url))).length > 0);
  }
  const anchors = [...html.matchAll(/<a\b[^>]*>/gi)].map(match => match[0]);
  const externalLinks = anchors.map(tag => attr(tag, 'href')).filter(href => /^https?:/i.test(href ?? ''));
  assert.ok(externalLinks.every(approvedAmazonHref), 'preorder external links must use approved Amazon destinations');
  assert.doesNotMatch(html, /Get the special hardcover edition/);
  assert.ok(bookSchemaMatches(html, 'preorder'), 'preorder schema must retain the Amazon hardcover URL');
});

test('retired public game route remains a no-index redirect while source is retained', async () => {
  const [html, source] = await Promise.all([read('game.html'), read('frog-quest.js')]);
  assert.match(html, /name="robots" content="noindex, nofollow, noarchive"/);
  assert.match(html, /rel="canonical" href="https:\/\/adognamedfrog\.com\/"/);
  assert.match(html, /http-equiv="refresh" content="0;url=\.\/"/);
  assert.match(html, /window\.location\.replace\("\.\/"\)/);
  assert.match(html, /href="\.\/"/);
  assert.doesNotMatch(html, /frog-quest\.js|frog-quest\.css|data-game-|<canvas|Play Frog(?:'|’)?s Quest/i);
  assert.match(source, /sunny-valley-map\.mjs/, 'retained game source should remain present');
});

test('search-engine control files expose the book pages and the canonical playable game', async () => {
  const [robots, sitemap] = await Promise.all([read('robots.txt'), read('sitemap.xml')]);
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/adognamedfrog\.com\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/preorder\.html<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/big-barnyard-race\.html<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/farm-dash\/<\/loc>/);
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 4);
  assert.doesNotMatch(sitemap, /game\.html|frog-quest/i);
});

test('nested 404 pages return visitors to the site root', async () => {
  const html = await read('404.html');
  assert.match(html, /<a href="\/">Return home<\/a>/);
  assert.doesNotMatch(html, /href="\.\/"/);
});

test('production artifact keeps the book site and Farm Dash on an explicit allowlist', async () => {
  const files = JSON.parse(await read('site-files.json'));
  assert.equal(files.filter(path => !path.startsWith('farm-dash/')).length, 33);
  for (const [check, ok] of Object.entries(farmDashChecks(files))) assert.ok(ok, check);
  for (const path of ['preorder.html', 'frog-tune.js', 'assets/preorder-art/portrait-frog.svg', 'assets/preorder-art/sunny-valley-backdrop.svg']) assert.ok(files.includes(path));
  assert.ok(files.includes('index.html'));
  assert.ok(files.includes('big-barnyard-race.html'));
  assert.ok(files.includes('assets/big-barnyard-race-cover.webp'));
  assert.ok(files.includes('robots.txt'));
  assert.ok(files.includes('sitemap.xml'));
  for (const path of files) {
    assert.doesNotMatch(path, /(?:^|\/)(?:tests|scripts|vendor|production|game)(?:\/|$)|frog-quest|GAME_PROGRESS|WEEKLY_SITE_WORKFLOW/i);
  }
});

test('Farm Dash excludes diagnostics and all story material beyond the cover and four-page preview', async () => {
  const files = JSON.parse(await read('site-files.json'));
  for (const extra of ['story/05.webp', 'story/5.mp3', 'story/movie.mp4', 'story/captions.vtt',
    'story/00.webp', 'story/00.webp.bak', 'check-rc1.html', '../test.js', 'Story/05.webp']) {
    const checks = farmDashChecks([...files, 'farm-dash/' + extra]);
    assert.ok(Object.values(checks).includes(false), extra);
  }
  const withoutPage = files.filter(path => path !== 'farm-dash/story/04.webp');
  assert.equal(farmDashChecks(withoutPage)['preview-only'], false);
  const manifest = JSON.parse(await read('farm-dash/manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
});

test('homepage navigation works without JavaScript and the preorder mobile bar keeps its scroll trigger', async () => {
  const [html, css, script] = await Promise.all([read('index.html'), read('styles.css'), read('script.js')]);
  assert.match(html, /<noscript><style>[\s\S]*?\.site-nav\{display:flex/);
  assert.doesNotMatch(html, /\bdata-mobile-buy\b/);
  assert.match(css, /\.mobile-buy:not\(\.is-visible\)\{display:none\}/);
  assert.match(script, /mobileBuy\.classList\.toggle\('is-visible', preorderBanner\.getBoundingClientRect\(\)\.bottom <= 72\)/);
});

test('primary green meets AA contrast on the cream background', async () => {
  const css = await read('styles.css');
  assert.match(css, /--green:#397a47/);
});

test('legacy GitHub Pages builds exclude retained internal source', async () => {
  const config = await read('_config.yml');
  for (const path of ['assets/game', 'assets/production', 'frog-quest.js', 'tests', 'vendor', 'SITE_MAINTENANCE.md']) {
    assert.match(config, new RegExp(`- ${path.replace('.', '\\.').replace('/', '\\/')}`));
  }
});

test('the opening illustration, book plates and full-page reader retain the original artwork', async () => {
  const [home, sequel, js] = await Promise.all(['index.html','big-barnyard-race.html','script.js'].map(read));
  assert.match(home, /class="farm-scene">\s*<img src="assets\/art-sunny-farm.webp"/);
  assert.match(home, /class="book-art">\s*<img src="assets\/book-cover.jpg"/);
  for (const page of [home, sequel]) {
    assert.match(page, /class="book-art">\s*<img src="assets\/big-barnyard-race-cover.webp"/);
    assert.match(page, /styles.css\?v=20261231g/);
    assert.match(page, /script.js\?v=20261231d/);
  }
  assert.deepEqual([...home.matchAll(/class="story-image"><img src="assets\/original-(\w+).webp"/g)].map(m => m[1]),
    ['family', 'pond', 'courage', 'name']);
  assert.match(home, /<dialog class="page-reader"[\s\S]*?data-close[\s\S]*?data-prev[\s\S]*?data-next/);
  assert.match(js, /typeof reader.showModal === 'function'/);
});

test('Farm Dash keeps the opening pages local and requests earned media through the reader', async () => {
  const { Script } = await import('node:vm');
  const files = new Set(JSON.parse(await read('site-files.json')));
  const game = name => read('farm-dash/' + name);
  const [index, worker, cueScript] = await Promise.all(['index.html', 'sw.js', 'cues.js'].map(game));
  const known = JSON.parse(worker.match(/^const known=(\[.*\]);$/m)[1]);
  for (const url of known) {
    assert.match(url, /^\.\//);
    assert.ok(files.has('farm-dash/' + url.slice(2).split('?')[0]), url);
  }
  for (const [, url] of index.matchAll(/(?:src|href)="([^"]+\.(?:css|js)(?:\?[^"]*)?)"/g)) {
    assert.ok(known.includes('./' + url), url);
  }
  for (const filename of files) {
    if (filename.startsWith('farm-dash/') && filename.endsWith('.js')) new Script(await read(filename), { filename });
  }
  const entries = JSON.parse(cueScript.match(/^const cues7=(\[.*\]);\s*$/)[1]);
  assert.equal(entries.length, 5);
  assert.ok(entries.every(([a,b]) => b > a));
  const reader = await game('v7.js');
  assert.ok(reader.includes('https://frog-farm-storybook.lanhamal.chatgpt.site/v1'));
  assert.match(reader, /FrogReader\.page\(n\)/);
  assert.match(reader, /FrogReader\.movie\(\)/);
  assert.doesNotMatch(reader, /Farm Note|OAI-Sites-Authorization|FARM_SOURCE/);
  assert.match(index, /name="farm-release" content="farm-dash-storybook"/);
  assert.doesNotMatch(worker + await game('v7.js'), /story\/(?:movie\.mp4|captions\.vtt)/);
  assert.match(index, /href="\.\.\/#books"/);
});
