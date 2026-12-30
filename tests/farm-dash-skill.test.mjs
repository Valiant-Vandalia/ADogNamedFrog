import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../farm-dash/' + name, import.meta.url), 'utf8');
const game = read('game.js'), v6 = read('v6.js');
function block(source, from, to) {
  const i = source.indexOf(from), j = source.indexOf(to, i + 1);
  assert(i >= 0 && j > i, 'Missing course code for ' + from);
  return source.slice(i, j);
}

// Generate actual course objects, independent of drawing, audio and saves.
const build = new vm.Script([
  read('trail-rules14.js'),
  block(game, 'const names=', 'const medals='),
  block(v6, 'const extraTrials=', 'for(const trial of trials)'),
  block(game, 'function route(n)', 'function advance()'),
  block(game, 'function patternNoise20(', 'const trinkets='),
  block(game, 'function populate()', 'function releaseJump('),
  block(v6, 'const authored6=', 'function hitTip23('),
  'function opening() {g.zone=route(0);' + block(game, 'if(g.zone===0)for(let k=0;', ' size();') + '}',
  block(game, 'function landingSoon23()', 'function deliberate23()'),
  'globalThis.course = {names, trials, mainRoute};',
].join('\n'));
function harness(mode, options = {}) {
  const {runner='Frog', seed=271828, mission=0, width=50000,
    assisted=false, runKind6='', limit} = options;
  const w = vm.createContext({mode, mission, runKind6, W:width});
  build.runInContext(w);
  const trial = mode === 'trial' && w.course.trials[mission];
  w.g = {
    scroll:0, built:-1, routes:[w.course.mainRoute], items:[], seed20:seed, runner,
    limit:limit ?? (trial ? trial[3] : 1200), challenge24:trial && trial[5],
    assisted, practice25:runKind6 === 'practice', side:null, pace26:1.35, velocity:480,
  };
  w.opening();
  w.sx = o => o.x - w.g.scroll;
  for (let x=0; x<32*w.g.limit; x+=width) {
    w.g.scroll = x;
    w.populate();
  }
  w.g.scroll = 0;
  return w;
}
const ofKind = (items,kind) => items.filter(o => o.kind === kind);
const hazards = (world,items) => items.filter(o => !o.tail && world.FrogTrail14.info[o.kind]?.type === 'hazard');
const runners = ['Frog','Blaze','Green Frog','Tortoise'];

test('All twelve race sections have real crossings, room to land and visible rewards', () => {
  for (const mode of ['run','cup']) for (const runner of runners) {
    const w = harness(mode,{runner});
    const items = w.g.items;
    const gates = ofKind(items,'gate').map(o => o.gate).sort();
    assert.deepEqual(gates, mode === 'run' ? [0,1,2,3,4,5] : []);
    assert.equal(ofKind(items,'flag').length,mode === 'cup' ? 3 : 0);
    assert.equal(new Set(w.course.mainRoute).size,12);
    for (const [i,id] of w.course.mainRoute.entries()) {
      const section = items.filter(o => Math.floor(o.x/3200) === i);
      const label = [runner, mode, w.course.names[id]].join(' ');
      const obstacles = hazards(w,section);
      assert(obstacles.length >= 2,label);
      assert(ofKind(section,'coin').length >= 6,label);
      for (const o of obstacles) {
        if (o.bounce14) {
          assert(section.some(p => p.kind === 'pad' && o.x-p.x === 197),label);
        }
        if (!o.pair) continue;
        const tail = section.find(a => a.tail && a.x === o.x+78);
        assert(tail,label);
        const {radius,offset} = w.FrogTrail14;
        const near = o.x + offset(o) - radius(o), far = tail.x + offset(tail) + radius(tail);
        const speed = (335+Math.min(155,i*19));
        assert((far-near)/speed <= .352001,label);
      }
      const centers = obstacles.map(o => o.x+(o.pair ? 39 : 0)).sort((a,b) => a-b);
      for (let j=1; j<centers.length; j++) assert(centers[j]-centers[j-1] >= 600,label);
    }
  }
});

test('Layout is independent of viewport, coin timing, and Cup seed', () => {
  const items = (mode,options) => JSON.stringify(harness(mode,options).g.items.sort((a,b) => a.x-b.x));
  assert.equal(items('cup',{width:480,seed:13}),items('cup',{width:51200,seed:777}));
  for (const seed of [0,13,777,271828,0xffffffff]) {
    const settings = {seed,limit:3600};
    assert.equal(items('run',{...settings,width:530}),items('run',{...settings,width:120000}));
  }
  assert.notEqual(items('run',{seed:13}),items('run',{seed:777}));
});

test('Each trial clips the ribbon, preserves its objectives and provides enough target pickups', () => {
  for (let mission=0; mission<20; mission++) {
    const w = harness('trial',{mission,width:480});
    const {limit,items,challenge24:rule} = w.g, label = w.course.trials[mission][0];
    assert.equal(items.filter(o => o.finishRC && o.x === limit*32).length,1,label);
    assert(items.every(o => o.finishRC || o.x < limit*32),label);
    assert(ofKind(items,'coin').length >= rule.gold,label);
    assert(items.filter(o => o.peak25).length >= (rule.highArcs || 0),label);
    assert(ofKind(items,'rail').filter(o => o.h<170).length >= (rule.rails || 0),label);
    assert(ofKind(items,'carrot').length >= (rule.carrots || 0),label);
    if (rule.shortcuts === false) assert.equal(ofKind(items,'gate').length,0,label);
    if (mission === 0) assert(hazards(w,items).every(o => o.x<3200),'First Steps ends gently');
  }
});

test('Each low rail in Over the Fence protects a hay crossing with one unambiguous cue', () => {
  const w = harness('trial',{mission:14});
  const bales = w.g.items.filter(o => o.underRail29);
  assert.equal(bales.length,4);
  for (const bale of bales) {
    const rail = w.g.items.find(o => o.railGoal20 && o.x === bale.x);
    assert(rail && rail.h < 170 && rail.h > bale.h);
    const cue = (distance,y) => w.FrogTrail14.cue({
      ...w.g, scroll:bale.x-distance, y, items:[rail,bale],
    },{mode:'trial'});
    assert.equal(cue(310,0).action,'Jump onto rail');
    assert.equal(cue(100,0).kind,'hay');
    assert.equal(cue(100,rail.h),null);
  }
  assert(!harness('trial',{mission:14,assisted:true}).g.items.some(o => o.underRail29));
});

test('Landing buffer changes on standard races only and still respects rail edges', () => {
  const w = harness('run');
  const {g} = w;
  const height = (s, floor=0) => floor - g.v*s*g.pace26 + 710*(s*g.pace26)**2;
  g.v = -370;
  g.items = [];
  g.y = height(.102);
  assert(w.landingSoon23());
  g.y = height(.11);
  assert(!w.landingSoon23());
  g.assisted = true;
  assert(w.landingSoon23());
  g.assisted = false;
  g.side = 0;
  assert(w.landingSoon23());
  g.side = null;
  w.mode = 'trial';
  assert(!w.landingSoon23());
  w.runKind6 = 'relay';
  assert(w.landingSoon23());
  w.runKind6 = 'practice';
  g.practice25 = true;
  assert(w.landingSoon23());
  g.practice25 = false;
  w.mode = 'cup';
  g.y = height(.10,116);
  const rail = {kind:'rail',x:50,h:116,w:415};
  g.items = [rail];
  assert(w.landingSoon23());
  rail.x = -190;
  assert(!w.landingSoon23());
});

test('Shuffling later Adventure laps leaves a landing before the next crossing', () => {
  for (const seed of [0,1,13,42,777,271828,0xffffffff]) {
    const w = harness('run',{seed,limit:4800,width:160000});
    const obstacles = hazards(w,w.g.items).sort((a,b) => a.x-b.x);
    const center = o => o.x + (o.pair ? 39 : 0);
    for (let i=1; i<obstacles.length; i++) {
      const previous = obstacles[i-1], next = obstacles[i];
      const gap = center(next)-center(previous);
      // Bounces travel farther than manual jumps. Check section seams too.
      const required = previous.bounce14 || next.bounce14 ? 750 : 600;
      assert(gap >= required, [seed, previous.kind, next.kind, gap].join(' '));
    }
    assert.equal(ofKind(w.g.items,'gate').length,24);
  }
});

test('The same course has identical pickup positions and collision geometry for all four runners',()=>{
 const compare=(mode,options)=>{
  const courses=runners.map(runner=>{
   const w=harness(mode,{...options,runner});
   return JSON.stringify(w.g.items)
  });
  for(const other of courses.slice(1))assert.equal(other,courses[0],mode+' '+JSON.stringify(options))
 };
 for(const assisted of [true,false]){
  for(let mission=0;mission<20;mission++)compare('trial',{mission,assisted});
  for(const seed of [0,27,1301])compare('run',{seed,assisted,limit:2400});
 }
 compare('cup',{});
 compare('trial',{mission:10,runKind6:'practice',assisted:true});
 compare('trial',{mission:10,runKind6:'relay'})
});
