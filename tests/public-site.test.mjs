import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  amazonHrefs, approvedAmazonHref, bookSchemaMatches, homepageFormatsMatch,
  sequelPurchaseChecks, soldOutFormatsMatch
} from '../scripts/book-contract.mjs';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('homepage offers purchase paths for both books without game promotion', async () => {
  const html = await read('index.html');
  assert.doesNotMatch(html, /Frog(?:'|’)?s Quest|game\.html|frog-quest|fishing game/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/adognamedfrog\.com\/">/);
  assert.match(html, /<meta property="og:image:alt" content="Cover of A Dog Named Frog by Joshua Allen Lanham">/);
  assert.match(html, /mailto:joshualanham55@gmail\.com/);
  assert.ok(bookSchemaMatches(html), 'Book One schema must describe all three editions');
  assert.match(html, /<strong>35 pages<\/strong><span>Paperback print length<\/span>/);
  assert.match(html, /href="https:\/\/www\.amazon\.com\/review\/create-review\?asin=B0BH33T6S3"/);
  assert.match(html, /Available in hardcover, paperback, and Kindle editions on Amazon\./);
  assert.doesNotMatch(html, /<iframe\b|preorder-form|signed-hardcover|farm-tune-toggle|frog-tune\.js/i);
  assert.doesNotMatch(html, /signed-promo|href="preorder\.html"/);
  assert.doesNotMatch(html, /<form\b/i);
  assert.doesNotMatch(html, /christmas/i);
  assert.doesNotMatch(html, /children ask to hear again|Little-reader approved|Grown-ups appreciate/i);

  assert.ok(homepageFormatsMatch(html), 'all four Book One format groups must match their labels to the correct listings');
});

test('both sequel surfaces enforce the print release and Kindle pre-order paths', async () => {
  const paths = ['index.html', 'big-barnyard-race.html', 'preorder.html', 'game.html', '404.html'];
  const [index, sequel, ...otherPages] = await Promise.all(paths.map(read));
  const amazonLinks = amazonHrefs([index, sequel, ...otherPages].join(''));
  assert.ok(amazonLinks.length > 0 && amazonLinks.every(approvedAmazonHref), 'all Amazon hrefs must use approved destinations');
  const scripts = await Promise.all(['script.js', 'frog-tune.js'].map(read));
  assert.doesNotMatch([...otherPages, ...scripts].join(''), /B0HXLWRSBV/i);
  for (const [path, html] of [[paths[0], index], [paths[1], sequel]]) {
    for (const [check, ok] of Object.entries(sequelPurchaseChecks(html))) {
      assert.ok(ok, `${path}: ${check}`);
    }
  }
  assert.ok(bookSchemaMatches(sequel, true), 'sequel schema must describe both print editions and the Kindle pre-order');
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
  for (const path of ['assets/preorder-art/portrait-frog.svg', 'assets/preorder-art/sunny-valley-backdrop.svg']) {
    assert.ok(section.includes(path));
    assert.ok((await readFile(new URL(`../${path}`, import.meta.url))).length > 0);
  }
  const anchors = [...(html + await read('index.html')).matchAll(/<a\b[^>]*>/gi)].map(match => match[0]);
  const externalLinks = anchors.map(tag => attr(tag, 'href')).filter(href => /^https?:/i.test(href ?? ''));
  assert.ok(externalLinks.every(href => href === 'https://www.wsaz.com/2022/11/07/bookmark-monday-dog-named-frog/' || new URL(href).origin === 'https://www.amazon.com'), 'no other new external links');
  assert.doesNotMatch(html, /Get the special hardcover edition/);
  assert.ok(bookSchemaMatches(html), 'Book One schema must describe all three editions');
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

test('search-engine control files expose only the homepage, preorder, and sequel pages', async () => {
  const [robots, sitemap] = await Promise.all([read('robots.txt'), read('sitemap.xml')]);
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/adognamedfrog\.com\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/preorder\.html<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/big-barnyard-race\.html<\/loc>/);
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 3);
  assert.doesNotMatch(sitemap, /game\.html|frog-quest/i);
});

test('nested 404 pages return visitors to the site root', async () => {
  const html = await read('404.html');
  assert.match(html, /<a href="\/">Return home<\/a>/);
  assert.doesNotMatch(html, /href="\.\/"/);
});

test('production artifact is an explicit book-site allowlist', async () => {
  const files = JSON.parse(await read('site-files.json'));
  assert.equal(files.length, 26);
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

test('mobile purchase bar waits until the hero has passed and no-script content stays visible', async () => {
  const [html, css, script] = await Promise.all([read('index.html'), read('styles.css'), read('script.js')]);
  assert.match(html, /<noscript><style>\.reveal\{opacity:1;transform:none\}/);
  assert.match(html, /class="mobile-buy" data-mobile-buy/);
  assert.match(css, /\.mobile-buy:not\(\.is-visible\)\{display:none\}/);
  assert.match(script, /hero\.getBoundingClientRect\(\)\.bottom <= 72/);
  assert.match(script, /classList\.toggle\('is-visible', heroHasPassed && !sequelFormatsInView\)/);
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
