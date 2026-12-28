import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../farm-dash/' + name, import.meta.url), 'utf8');
const game = read('game.js');
function section(start, end) {
  const a = game.indexOf(start), b = game.indexOf(end, a + start.length);
  assert(a >= 0 && b > a, 'Missing game code for ' + start);
  return game.slice(a, b);
}
// Use the shipped encounter, contact, input and checkpoint code. Rendering,
// persistence and audio are separate from the scoring contract.
const script = new vm.Script([
  read('trail-rules14.js'),
  section('const RACE_PACE26', 'const p={open:'),
  section('const trailZones=', 'function sign()'),
  section('function armTrail27(', 'function clearance17('),
  section('function events(o,x)', 'function spark('),
  section('function height(o)', 'function charge(n)'),
  section('function releaseJump(', 'function flushJump23('),
].join('\n'));
function enter(id, assisted = false) {
  const g = {
    side: null, runner: 'Green Frog', assisted, easy26: assisted,
    hp: 3, score: 0, items: [{x: 4000, kind: 'coin'}], m: 90,
    scroll: 2880, zone: 0, prev: 0, speed: 460, velocity: 460,
    charge: 12, boost: .5, duration: 3, slip: 0, chapter: 0, shortcuts: 0,
    rails20: 0, pads: 0, time: 10, chain: 5
  };
  const silent = () => {};
  const h = vm.createContext({
    g, state: 'run', mode: 'run', window: {}, reduced: false, performance: {now: () => 1000},
    p: {gold: 0, pads: 0}, v: {secrets: 0, stars: 0, pads: 0},
    storeV: silent, evaluate: silent, scoreMusic: silent, voice: silent, effect: silent,
    burst: silent, streak: silent, charge: silent, spark: silent,
    clamp: (v, lo, hi) => Math.min(hi, Math.max(lo, v)),
    collect: o => { o.dead = true; }, dropChain: () => { g.chain = 0; }
  });
  script.runInContext(h);
  h.enterSide(id);
  h.route = g.trail27;
  h.star = i => g.items.find(o => o.trail27 === i);
  h.trigger = i => g.items.find(o => o.key27 === i);
  return h;
}

test('every bonus route keeps the selected race multiplier against its own public velocity', () => {
  const old = [360,325,347,397,330,350];
  const h = enter(0);
  for (const pace of [1.15,1.25,1.35]) {
    for (const [id,base] of old.entries()) {
      const r = h.FrogTrail14.buildTrail(id,false,pace);
      const assist = h.FrogTrail14.buildTrail(id,true,pace);
      assert.ok(Math.abs(r.speed * r.factor - base * pace) < 1e-8);
      assert.ok(Math.abs(assist.speed * assist.factor - base * pace) < 1e-8);
      assert.ok(Math.abs(enter(id).g.velocity - base * h.paceAt26({m:0,limit:Infinity},'run')) < 1e-8);
    }
  }
});

test('Little Paws keeps the pace and offers earlier cues, wider boards and more forgiving catches', () => {
  const standard = enter(1), easy = enter(1, true);
  for (const h of [standard, easy]) {
    const {g, route} = h, star = h.star(0);
    g.scroll = star.x - route.speed * (.313 + .27 * route.factor);
    assert.equal(h.FrogTrail14.cue(g).action, g.assisted ? 'Tap' : 'Ready');
    Object.assign(g, {jumps: 1, manualJump23: true, y: star.y - 49});
    h.events(star, 55);
    assert.equal(g.sideLoot, g.assisted ? 1 : 0);
  }
  assert.equal(standard.g.velocity, easy.g.velocity);
  const regularRails = enter(2), easyRails = enter(2, true);
  for (let i = 0; i < 8; i++) assert(easyRails.trigger(i).w > regularRails.trigger(i).w);
});

test('trail pickups bank new power until Adventure resumes', () => {
  for (let id = 0; id < 6; id++) {
    const h = enter(id), {g} = h;
    vm.runInContext([
      section('function powerAllowed24()', '\n'),
      section('function charge(n)', 'function bonus(msg)'),
    ].join('\n'), h);
    Object.assign(g, {charge: 10, wait: 0, dashes: 0});
    h.charge(3);
    assert.equal(g.charge, 12);
    assert.equal(h.powerAllowed24(), false);
    assert.equal(h.spendPower24(), false);
    h.power();
    assert.equal(g.dashes, 0);
    assert.equal(g.boost, 0);
    h.exitSide();
    assert.equal(g.boost, .5);
    assert.equal(g.charge, 12);
    assert.equal(h.powerAllowed24(), true);
  }
});

test('six independent eight-star routes retain the original pickup budgets and a safe exit', () => {
  for (let id = 0; id < 6; id++) {
    const h = enter(id), r = h.route, easy = enter(id, true).route;
    const count = kind => r.items.filter(o => o.kind === kind).length;
    assert.equal(count('coin'), [16,16,32,32,0,32][id]);
    assert.equal(count('light'), id === 4 ? 16 : 0);
    assert.equal(count('star'), 8);
    assert.equal(r.targets.length, 8);
    assert.equal(r.items.at(-1).kind, 'exit');
    assert.equal(easy.speed * easy.factor, r.speed * r.factor);
    for (const q of r.targets) {
      assert.equal(q.x, h.star(q.i).x);
      assert.equal(q.x, easy.targets[q.i].x);
      assert(q.x < r.items.at(-1).x - 300);
      assert(q.x > (r.targets[q.i - 1]?.x || 0) + 700);
      assert(q.moves.length);
      if (q.trigger) assert.equal(h.trigger(q.i), q.trigger);
      q.armed = true;
      assert.equal(easy.targets[q.i].armed, false);
    }
  }
});

test('boost, frenzy and tongue cannot collect trail stars at ground level', () => {
  for (let id = 0; id < 6; id++) {
    const h = enter(id);
    h.g.boost = h.g.frenzy = 10;
    for (let i = 0; i < 8; i++) {
      const o = h.star(i);
      for (const x of [115, 55, 0, -70]) {
        h.g.scroll = o.x - x;
        h.events(o, x);
      }
      // A missed star must not look collected to the outer reward ledger.
      assert(!o.dead);
    }
    assert.equal(h.route.earned, 0);
    assert.equal(h.route.missed, 255);
    assert.equal(h.v.stars, 0);
    assert.equal(h.g.chain, 0);
    assert.equal(h.g.hp, 3);
    h.exitSide();
    assert.equal(h.p.gold, 0);
    assert.equal(h.g.score, 0);
  }
});

test('hidden pond requires a second push after the pad and ignores a replayed star', () => {
  const h = enter(0), {g} = h;
  h.events(h.trigger(0), 48);
  assert.equal(g.jumps, 1);
  g.y = h.star(0).y - 49;
  h.events(h.star(0), 0);
  assert.equal(g.sideLoot, 0);
  g.jumps = 2;
  h.trailJump27();
  h.events(h.star(0), 0);
  h.events(h.star(0), 0);
  assert.equal(g.sideLoot, 1);
  assert.equal(h.route.earned, 1);
  assert.equal(g.score, 100);
});

test('Hollow has distinct short and held jumps, each cued in advance', () => {
  const h = enter(1), {g, route} = h;
  Object.assign(g, {jumps: 1, manualJump23: true, v: 705});
  h.releaseJump(750);
  assert(!g.shortHop);
  h.releaseJump(925);
  assert.equal(g.shortHop, 435);
  for (const q of route.targets) {
    route.next = q.i;
    g.scroll = q.x - route.speed * 1.1;
    assert.equal(h.FrogTrail14.cue(g).action, 'Ready');
    g.scroll = q.x - route.speed * q.moves[0].at;
    assert.equal(h.FrogTrail14.cue(g).action, q.low ? 'Tap' : 'Hold');
    assert(h.FrogTrail14.cue(g).go27);
  }
});

test('Hayloft narrows the boards, requires a clean landing and a new takeoff', () => {
  for (const jumps of [1, 2]) {
    const h = enter(2), {g} = h, rail = h.trigger(0);
    assert(h.trigger(7).w < rail.w);
    Object.assign(g, {before: rail.h + 2, y: rail.h - 1, v: -300, jumps});
    h.events(rail, 0);
    assert.equal(g.y, rail.h);
    g.launchY20 = g.y;
    g.jumps = 1;
    h.trailJump27();
    assert.equal(h.route.targets[0].launched, jumps === 1);
  }
});

test('Autumn wind only boosts the takeoff after a leaf pile', () => {
  const h = enter(3), {g} = h;
  g.jumps = 1;
  g.v = 705;
  h.trailJump27();
  assert.equal(g.v, 705);
  h.events(h.trigger(0), 36);
  h.trailJump27();
  assert(g.v > 705);
  g.manualJump23 = true;
  h.releaseJump(920);
  assert(!g.shortHop);
  g.v = 705;
  h.trailJump27();
  assert.equal(g.v, 705);
});

test('Firefly Hollow needs direct contact with the lead firefly before the star lights', () => {
  const h = enter(4), {g} = h, light = h.trigger(0), star = h.star(0);
  g.boost = 3;
  h.events(light, 120);
  assert(!light.dead);
  g.y = star.y - 49;
  h.events(star, 0);
  assert.equal(g.sideLoot, 0);
  g.y = light.y - 49;
  h.events(light, 0);
  assert(light.dead);
  g.y = star.y - 49;
  h.events(star, 0);
  assert.equal(g.sideLoot, 1);
});

test('Moonlight stars follow distance at any frame rate and the high orbits need two jumps', () => {
  const h = enter(5, true), {g} = h, orb = h.star(1);
  g.scroll = orb.x - 100;
  const y = h.height(orb);
  assert.notEqual(y, orb.y);
  h.reduced = true;
  g.time += 1.25;
  assert.equal(h.displayHeight23(orb), y);
  g.scroll = orb.x;
  assert.equal(h.height(orb), orb.y);
  h.events(h.star(0), -100);
  g.y = orb.y - 49;
  g.jumps = 1;
  h.events(orb, 0);
  assert.equal(g.sideLoot, 0);
  g.jumps = 2;
  h.events(orb, 0);
  assert.equal(h.route.earned, 2);
  assert.equal(h.route.missed, 1);
});

test('eight earned stars give one keepsake and restore the Adventure checkpoint', () => {
  const h = enter(1), {g} = h;
  for (let i = 0; i < 8; i++) {
    Object.assign(g, {scroll:h.star(i).x, manualJump23:true, jumps:1, y:h.star(i).y - 49});
    h.events(h.star(i), 0);
  }
  assert.equal(h.route.earned, 255);
  h.exitSide();
  assert.equal(h.p.gold, 2);
  assert.equal(g.score, 8 * (100 + 150));
  assert.equal(g.scroll, 2880);
  assert.equal(g.boost, .5);
  assert.equal(g.velocity, 460);
  assert.equal(g.zone, 0);
  assert.equal(g.items[0].x, 4000);
  assert.equal(g.side, null);
  assert(!g.trail27);
});
