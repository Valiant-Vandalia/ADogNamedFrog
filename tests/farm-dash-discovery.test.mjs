import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { homepageModuleChecks, sequelPageLinkChecks } from '../scripts/book-contract.mjs';

const load = p => readFile(new URL('../' + p, import.meta.url));
const html = async p => (await load(p)).toString('utf8');
const [home, sequel, script, list] = await Promise.all(['index.html', 'big-barnyard-race.html', 'script.js', 'site-files.json'].map(html));

test('exact public file inventory outside the scoped game', () => {
  const marketing = JSON.parse(list).filter(path => !path.startsWith('farm-dash/'));
  assert.deepEqual(marketing.sort(), [
    '404.html', 'big-barnyard-race.html', 'CNAME', 'favicon.svg', 'game.html', 'index.html',
    'preorder.html', 'robots.txt', 'script.js', 'frog-tune.js', 'sitemap.xml', 'styles.css',
    'assets/art-happy-ending.webp', 'assets/art-sunny-farm.webp', 'assets/big-barnyard-race-cover.webp',
    'assets/book-cover.jpg', 'assets/josh-and-sirius.jpg', 'assets/joshua-lanham.jpg', 'assets/livia-reading.jpg',
    'assets/original-courage.webp', 'assets/original-family.webp', 'assets/original-name.webp',
    'assets/original-pond.webp', 'assets/original-splash.webp',
    'assets/preorder-art/hardcover-sunlit-tray.webp', 'assets/preorder-art/hardcover-cover.webp', 'assets/preorder-art/hardcover-blue-spine.webp', 'assets/preorder-art/hardcover-gold-lettering.webp', 'assets/preorder-art/portrait-frog.svg', 'assets/preorder-art/sunny-valley-backdrop.svg',
    'assets/farm-dash-gameplay.webp', 'assets/farm-dash-gameplay-640.webp', 'assets/farm-dash-gameplay.mp4'
  ].sort());
});

test('one Play destination in each navigation, hero, showcase and Book Two context', () => {
  assert.equal((home.match(/<nav\b/g) || []).length, 1);
  const nav = home.match(/<nav\b[\s\S]*?<\/nav>/)[0];
  assert.match(nav, /href="\/farm-dash\/"[^>]*>Play<\/a>/);
  const spot = home.match(/<section class="dash-preview"[\s\S]*?<\/section>/)[0];
  assert.match(spot, /href="\/farm-dash\/"[^>]*>Play<\/a>/);
  assert.equal((home.match(/href="\/farm-dash\/"/g) || []).length, 3);
  assert.ok(home.indexOf('id="book-two-formats"') < home.indexOf(spot));
  assert.ok(home.indexOf(spot) < home.indexOf('id="true-story"'));
  assert.equal((sequel.match(/href="\/farm-dash\/"/g) || []).length, 1);
  assert.equal(homepageModuleChecks(home.replace(nav, nav + nav))['outside-module-links'], false);
  assert.equal(sequelPageLinkChecks(sequel.replace('/farm-dash/', '/game.html'))['sequel-module-links'], false);
});

test('the showcase opens with responsive art and an inert video element', async () => {
  for (const page of [home, sequel]) {
    assert.doesNotMatch(page, /<(?:source|link|script|img|video)\b[^>]*\b(?:href|src)="[^"]*(?:\/farm-dash\/|\.mp4)/i);
  }
  assert.equal((home.match(/<video\b/g) || []).length, 1);
  const video = home.match(/<video\b[\s\S]*?<\/video>/)[0];
  assert.doesNotMatch(video, /\bsrc\b|\bautoplay\b|<source\b/);
  for (const tag of ['controls', 'muted', 'playsinline', 'preload="none"', 'width="960" height="540"']) {
    assert.ok(video.includes(tag));
  }
  assert.match(home, /srcset="assets\/farm-dash-gameplay-640.webp 640w, assets\/farm-dash-gameplay.webp 960w"/);
  assert.match(home, /data-watch aria-controls="dash-clip">Watch gameplay/);
  assert.match(script, /watch.addEventListener\('click',[\s\S]*?clip.src = 'assets\/farm-dash-gameplay.mp4'/);
  assert.equal((await load('assets/farm-dash-gameplay.mp4')).subarray(4,8).toString(), 'ftyp');
  for (const suffix of ['-640', '']) {
    const img = await load('assets/farm-dash-gameplay' + suffix + '.webp');
    assert.equal(img.subarray(8,12).toString(), 'WEBP');
  }
});
