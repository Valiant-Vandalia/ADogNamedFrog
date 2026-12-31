import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { gameInExploreOnly, homepageModuleChecks, sequelPageLinkChecks } from '../scripts/book-contract.mjs';

const load = p => readFile(new URL('../' + p, import.meta.url));
const html = async p => (await load(p)).toString('utf8');
const [home, sequel, script, list] = await Promise.all(['index.html', 'big-barnyard-race.html', 'script.js', 'site-files.json'].map(html));

test('exact public file inventory outside the scoped game', () => {
  const marketing = JSON.parse(list).filter(path => !path.startsWith('farm-dash/'));
  assert.deepEqual(marketing.sort(), [
    'analytics.css', 'analytics.js', 'privacy.html',
    '404.html', 'big-barnyard-race.html', 'CNAME', 'favicon.svg', 'game.html', 'index.html',
    'libraries/index.html', 'libraries/library.css', 'libraries/library.js',
    'libraries/Frog-Library-Sheet.pdf', 'libraries/Is-Frog-Real.pdf', 'libraries/frog-opening.mp3',
    'preorder.html', 'robots.txt', 'script.js', 'frog-tune.js', 'sitemap.xml', 'styles.css',
    'assets/race/Fraunces_700Bold.woff', 'assets/race/Fraunces_700Bold_Italic.woff',
    'assets/race/Nunito_400Regular.woff', 'assets/race/Nunito_700Bold.woff', 'assets/race/font-licenses.txt',
    'assets/race/logotype.webp', 'assets/race/meadow.webp', 'assets/race/pup.webp', 'assets/race/rivals.webp',
    'assets/race/the-challenge.mp4', 'assets/race/the-challenge.vtt',
    'assets/art-happy-ending.webp', 'assets/art-sunny-farm.webp', 'assets/big-barnyard-race-cover.webp',
    'assets/book-cover.jpg', 'assets/josh-and-sirius.jpg', 'assets/joshua-lanham.jpg', 'assets/livia-reading.jpg',
    'assets/original-courage.webp', 'assets/original-family.webp', 'assets/original-name.webp',
    'assets/original-pond.webp', 'assets/original-splash.webp',
    'assets/preorder-art/hardcover-sunlit-tray.webp', 'assets/preorder-art/hardcover-cover.webp', 'assets/preorder-art/hardcover-blue-spine.webp', 'assets/preorder-art/hardcover-gold-lettering.webp', 'assets/preorder-art/portrait-frog.svg', 'assets/preorder-art/sunny-valley-backdrop.svg',
    'assets/farm-dash-gameplay.webp', 'assets/farm-dash-gameplay-640.webp', 'assets/farm-dash-gameplay.mp4'
  ].sort());
});

test('the only game link on either book page is in the initially closed Explore menu', () => {
  for (const page of [home, sequel]) {
    assert.equal((page.match(/<nav\b/g) || []).length, 1);
    assert.ok(gameInExploreOnly(page));
    const play = '<a href="/farm-dash/">Play Frog’s Farm Dash</a>';
    assert.ok(page.includes(play));
    const removed = page.replace(play, '');
    const moved = removed.replace('<div class="hero">', '$&' + play);
    const expanded = page.replace(/<details\b[^>]*>\s*<summary>Explore/, '<details open><summary>Explore');
    for (const wrong of [removed, moved, expanded, page.replace(play, play + play)]) {
      assert.equal(gameInExploreOnly(wrong), false);
    }
  }
  const nav = home.match(/<nav\b[\s\S]*?<\/nav>/)[0];
  assert.equal(homepageModuleChecks(home.replace(nav, nav + nav))['outside-module-links'], false);
  assert.equal(sequelPageLinkChecks(sequel.replace('/farm-dash/', '/game.html'))['page-link-set'], false);
});

test('book pages offer an on-demand, captioned story preview without embedding game media on load', () => {
  for (const page of [home, sequel]) {
    assert.doesNotMatch(page, /<(?:source|link|script|img|video|track)\b[^>]*\b(?:href|src|poster)="[^"]*(?:farm-dash\/|\.mp4|\.vtt)/i);
    assert.equal((page.match(/<video\b/g) || []).length, 1);
    assert.match(page, /<button\b[^>]*data-preview\b[^>]*hidden[^>]*aria-haspopup="dialog"[^>]*>[\s\S]*?Watch preview<\/button>/);
    const dialog = page.match(/<dialog class="trailer"[\s\S]*?<\/dialog>/)[0];
    assert.match(dialog, /data-close/);
    const video = dialog.match(/<video\b[\s\S]*?<\/video>/)[0];
    assert.doesNotMatch(video, /\bsrc\b|\bautoplay\b|<source\b/);
    for (const tag of ['controls', 'playsinline', 'preload="none"', 'width="720" height="1280"']) {
      assert.ok(video.includes(tag));
    }
  }
  assert.doesNotMatch(script, /farm-dash-gameplay/);
});

test('no video or track until requested, and returning to editions stops playback', () => {
  const target = () => ({ addEventListener(event, handle) { this['on' + event] = handle; } });
  const button = { ...target(), hidden: true };
  const clip = {
    ...target(), paused: true,
    hasAttribute(key) { return key in this; },
    replaceChildren(track) { this.track = track; },
    play() { this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; }
  };
  const controls = { video: clip, '[role="status"]': {}, '[data-close]': target(), a: target() };
  const dialog = {
    ...target(), open: false, querySelector: selector => controls[selector],
    showModal() { this.open = true; },
    close() { this.open = false; this.onclose(); }
  };
  const document = {
    ...target(), querySelectorAll: () => [],
    querySelector: selector => ({ '.trailer': dialog, '[data-preview]': button })[selector],
    createElement: name => ({ name })
  };
  runInNewContext(script, { document, window: { ...target(), matchMedia: () => ({ matches: true }) } });
  assert.equal(button.hidden, false);
  assert.equal(clip.src, undefined);
  assert.equal(clip.track, undefined);
  assert.equal(clip.paused, true);
  for (const exit of [controls.a, controls['[data-close]']]) {
    button.onclick();
    assert.equal(dialog.open, true);
    assert.equal(clip.src, 'assets/race/the-challenge.mp4');
    assert.equal(clip.currentTime, 0);
    assert.equal(clip.paused, false);
    assert.deepEqual(clip.track, { name: 'track', kind: 'captions', srclang: 'en',
      label: 'English', default: true, src: 'assets/race/the-challenge.vtt' });
    clip.currentTime = 10;
    exit.onclick();
    assert.equal(dialog.open, false);
    assert.equal(clip.paused, true);
  }
});

test('previously published gameplay clip and responsive poster URLs remain valid media', async () => {
  assert.equal((await load('assets/farm-dash-gameplay.mp4')).subarray(4,8).toString(), 'ftyp');
  for (const suffix of ['-640', '']) {
    const img = await load('assets/farm-dash-gameplay' + suffix + '.webp');
    assert.equal(img.subarray(8,12).toString(), 'WEBP');
  }
});

test('sequel trailer streams from the front of a mobile-sized file with a full timed track', async () => {
  const clip = await load('assets/race/the-challenge.mp4');
  const captions = await html('assets/race/the-challenge.vtt');
  assert.equal(clip.subarray(4, 8).toString(), 'ftyp');
  assert.ok(clip.indexOf('moov') > 0 && clip.indexOf('moov') < clip.indexOf('mdat'));
  assert.ok(clip.length < 2500000 && clip.includes('avc1') && clip.includes('mp4a'));
  assert.match(captions, /^WEBVTT/);
  assert.match(captions, /Blaze is the fastest[\s\S]*bunny on the farm\.[\s\S]*And he just challenged[\s\S]*a dog[\s\S]*to a race\./);
  const times = [...captions.matchAll(/^00:00:([0-9.]+) --> 00:00:([0-9.]+)/gm)];
  assert.ok(times.length >= 5);
  let end = 0;
  for (const [, from, to] of times) {
    assert.ok(+from >= end && +from < +to && +to <= 14);
    end = +to;
  }
});
