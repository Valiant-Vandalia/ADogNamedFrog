import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../farm-dash/album30.js', import.meta.url), 'utf8');

function farm() {
  const v = { wins: 0, perfect: 0, pads: 0, seen: 0, secrets: 0, medals: Array(20).fill(0) };
  const p = { open: 1, master: 0, fast: 0, clean: 0, safe: 0, gold: 0 };
  const info = { pages: 0, d: { claims: {}, stars: Array(6).fill(0) } };
  const cast = ['Frog', 'Blaze', 'Green Frog', 'Tortoise'];
  const records = {};
  const window = { barnAlbumSource30: () => info };
  runInNewContext(source, {
    window, p, v, cast, sideNames: Array(6).fill('Trail'), names: Array(12).fill('Place'),
    gateZones: [2, 9, 8, 0, 1, 10], blazeGoal26: 60,
    count: n => n.toString(2).split('1').length - 1,
    won: () => v.medals.filter(Boolean).length,
    paceRecord26: name => records[name]
  });
  const album = window.album30;
  const badge = id => album.awards().find(a => a.id === id);
  return { album, badge, p, v, info, records, cast };
}

function legendFarm() {
  const f = farm();
  f.p.open = 15;
  f.p.master = 4095;
  f.v.secrets = 63;
  f.v.medals.fill(1);
  f.info.pages = 34;
  f.info.d.stars.fill(8);
  f.cast.forEach((_, i) => { f.info.d.claims['finish' + i] = 1; });
  return f;
}

test('Scrapbook has thirty unique, attainable awards and reads live progress without saving', () => {
  const f = farm();
  const before = JSON.stringify(f);
  const empty = f.album.awards();
  assert.equal(new Set(empty.map(a => a.id)).size, 30);
  assert.ok(empty.every(a => !a.earned && a.value >= 0 && a.value < a.total));
  assert.equal(f.album.legend(), false);
  assert.equal(JSON.stringify(f), before);
  const full = legendFarm();
  full.v.medals.fill(3);
  Object.assign(full.v, { perfect: 27, pads: 19, seen: 4095, wins: 4 });
  Object.assign(full.p, { clean: 1, fast: 1 });
  full.info.d.finished19 = true;
  for (const racer of full.cast) full.records[racer] = { time: 54, bestMedal20: 3 };
  const saved = JSON.stringify(full);
  const all = full.album.awards();
  assert.equal(all.length, 30);
  assert.ok(all.every(a => a.earned && a.value === a.total));
  assert.equal(JSON.stringify(full), saved);
});

test('Legend accepts Bronze, leaves Pure Gold separate and requires each of seven goals', () => {
  const f = legendFarm();
  assert.equal(f.album.legend(), true);
  assert.equal(f.badge('pure').earned, false);
  for (const remove of [
    f => f.p.open = 7,
    f => f.v.secrets = 31,
    f => f.info.d.stars[0] = 7,
    f => f.v.medals[4] = 0,
    f => f.p.master ^= 8,
    f => f.info.pages = 33,
    f => delete f.info.d.claims.finish0
  ]) {
    const partial = legendFarm();
    remove(partial);
    assert.equal(partial.badge('legend').value, 6);
    assert.equal(partial.album.legend(), false);
  }
});

test('Older farms retain keepsakes and finish records without guessing a medal from a fast time', () => {
  const f = legendFarm();
  f.info.d.stars.fill(0);
  f.p.gold = 63;
  delete f.info.d.claims.finish0;
  assert.equal(f.badge('stars').value, 48);
  assert.equal(f.badge('four').value, 3);
  f.records.Frog = { time: 52 };
  assert.equal(f.album.legend(), true);
  assert.equal(f.badge('gold0').earned, false);
  f.records.Frog.bestMedal20 = 3;
  assert.equal(f.badge('gold0').earned, true);
  f.p.master ^= 1 << 11;
  assert.equal(f.badge('master3').value, 2);
  assert.equal(f.badge('master2').value, 3);
});
