import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = p => readFile(new URL('../' + p, import.meta.url), 'utf8');
const base = 'https://adognamedfrog.com/';
const routes = ['', 'big-barnyard-race.html', 'preorder.html', 'libraries/', 'farm-dash/'];
const inventory = JSON.parse(await read('site-files.json'));
const jsonLD = html => Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), m => JSON.parse(m[1]));

test('sitemap, canonical URLs, link cards and headings identify each public destination', async () => {
  const links = Array.from((await read('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]);
  assert.deepEqual(links.sort(), routes.map(route => base + route).sort());
  const titles = new Set(), descriptions = new Set();
  for (const route of routes) {
    const body = await read(route.endsWith('.html') ? route : route + 'index.html');
    assert.equal(body.match(/<h1\b/gi)?.length, 1, route);
    assert.equal(body.match(/<link rel="canonical"/gi)?.length, 1, route);
    assert.ok(body.includes('rel="canonical" href="' + base + route + '"'), route);
    assert.ok(body.includes('property="og:url" content="' + base + route + '"'), route);
    assert.ok(body.includes('name="robots" content="index, follow, max-image-preview:large"'), route);
    const image = body.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(image.startsWith(base) && inventory.includes(image.slice(base.length)), image);
    assert.ok(body.includes('name="twitter:image" content="' + image + '"'));
    assert.match(body, /name="twitter:image:alt" content="[^"]+"/);
    assert.doesNotMatch(body, /noindex|\balpha\s*\d|online alpha/i);
    titles.add(body.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(body.match(/name="description" content="([^"]+)"/)[1]);
  }
  assert.equal(titles.size, routes.length);
  assert.equal(descriptions.size, routes.length);
});
test('the site, book series, editions and playable game use connected identifiers', async () => {
  const [one, site, two] = jsonLD(await read('index.html'));
  const [game] = jsonLD(await read('farm-dash/index.html'));
  assert.equal(site['@type'], 'WebSite');
  assert.equal(site.url, base);
  assert.deepEqual(site.about.hasPart.map(item => item['@id']), [one['@id'],two['@id']]);
  for (const book of [one,two]) assert.equal(book.isPartOf['@id'], site.about['@id']);
  assert.equal(game['@type'], 'VideoGame');
  assert.equal(game.url, base + 'farm-dash/');
  assert.equal(game['@id'], site.hasPart.mainEntity['@id']);
  assert.equal(game.image, base + 'assets/farm-dash-gameplay.webp');
  assert.equal(game.name, JSON.parse(await read('farm-dash/manifest.webmanifest')).name);
});
test('the hardcover gallery exposes four addressable, original photographs', async () => {
  const gallery = await read('preorder.html');
  assert.doesNotMatch(gallery,/data:image\/webp;base64/);
  const urls = [...gallery.matchAll(/<img class="slide[^"]*" src="([^"]+)" alt="[^"]+"/g)].map(m=>m[1]);
  assert.equal(new Set(urls).size, 4);
  for (const url of urls) assert.ok(inventory.includes(url),url);
});
test('runtime surfaces and generated cache do not carry prerelease labels', async () => {
  for (const path of inventory.filter(p => p.startsWith('farm-dash/') && /\.(css|html|js|webmanifest)$/.test(p))) {
    assert.doesNotMatch(await read(path), /\balpha(?:[ -]?\d| version| build)|online alpha|frog-dash-alpha/i, path);
  }
});
