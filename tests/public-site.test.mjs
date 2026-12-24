import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('homepage remains a book-only purchase flow', async () => {
  const html = await read('index.html');
  const preorder = await read('preorder.html');
  assert.doesNotMatch(html, /Frog(?:'|’)?s Quest|game\.html|frog-quest|fishing game/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/adognamedfrog\.com\/">/);
  assert.match(html, /<meta property="og:image:alt" content="Cover of A Dog Named Frog by Joshua Allen Lanham">/);
  assert.match(html, /mailto:joshualanham55@gmail\.com/);
  assert.match(html, /"numberOfPages":35/);
  assert.match(html, /<strong>35 pages<\/strong><span>Paperback print length<\/span>/);
  assert.match(html, /href="https:\/\/www\.amazon\.com\/review\/create-review\?asin=B0BH33T6S3"/);
  assert.match(html, /Available in hardcover, paperback, and Kindle editions on Amazon\./);
  assert.doesNotMatch(html, /<iframe\b|preorder-form|signed-hardcover|farm-tune-toggle|frog-tune\.js/i);
  assert.doesNotMatch(html, /signed-promo|href="preorder\.html"/);
  assert.doesNotMatch(html, /<form\b/i);
  assert.doesNotMatch(html, /christmas/i);
  assert.doesNotMatch(html, /children ask to hear again|Little-reader approved|Grown-ups appreciate/i);

  const amazonLinks = [...(html + preorder).matchAll(/href=["']([^"']*amazon\.com[^"']+)["']/g)].map(match => match[1]);
  assert.ok(amazonLinks.length >= 1, 'homepage should include an Amazon destination');
  assert.ok(amazonLinks.every(link => {
    const url = new URL(link);
    if (url.pathname === '/review/create-review') return url.searchParams.get('asin') === 'B0BH33T6S3';
    return ['B0BH33T6S3', '1088264654'].includes(url.pathname.match(/\/dp\/([^/]+)\/?$/)?.[1]);
  }), 'every Amazon product link must use the paperback or hardcover ASIN');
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
  const panel = section.match(/<div class="preorder-soldout">([\s\S]*?)<\/div>/)?.[1] ?? '';
  const panelLinks = [...panel.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(match => [match[2].trim(), match[1]]);
  assert.deepEqual(panelLinks, [
    ['Unsigned Hardcover on Amazon', 'https://www.amazon.com/dp/1088264654'],
    ['Paperback on Amazon', 'https://www.amazon.com/Dog-Named-Frog-Joshua-Lanham/dp/B0BH33T6S3']
  ]);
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
  assert.doesNotMatch(html, /9781088264652|Get the special hardcover edition/);
  const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);
  assert.equal(jsonLd.bookFormat, 'https://schema.org/Paperback');
  assert.equal(jsonLd.isbn, '9798849208596');
  assert.ok(!('workExample' in jsonLd));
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

test('search-engine control files expose only the approved homepage and preorder page', async () => {
  const [robots, sitemap] = await Promise.all([read('robots.txt'), read('sitemap.xml')]);
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/adognamedfrog\.com\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/adognamedfrog\.com\/preorder\.html<\/loc>/);
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 2);
  assert.doesNotMatch(sitemap, /game\.html|frog-quest/i);
});

test('nested 404 pages return visitors to the site root', async () => {
  const html = await read('404.html');
  assert.match(html, /<a href="\/">Return home<\/a>/);
  assert.doesNotMatch(html, /href="\.\/"/);
});

test('production artifact is an explicit book-site allowlist', async () => {
  const files = JSON.parse(await read('site-files.json'));
  assert.equal(files.length, 24);
  for (const path of ['preorder.html', 'frog-tune.js', 'assets/preorder-art/portrait-frog.svg', 'assets/preorder-art/sunny-valley-backdrop.svg']) assert.ok(files.includes(path));
  assert.ok(files.includes('index.html'));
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
  assert.match(script, /classList\.toggle\('is-visible', heroHasPassed\)/);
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
