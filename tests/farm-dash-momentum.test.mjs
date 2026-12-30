import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../farm-dash/' + path, import.meta.url),'utf8');
const game = read('game.js'), saves = read('v6.js');
function block(file, from, to) {
  const i = file.indexOf(from), j = file.indexOf(to, i + 1);
  assert(i >= 0 && j > i, 'Missing production code for ' + from);
  return file.slice(i, j);
}
function harness(pct) {
  const world = vm.createContext({
    clamp: (v, lo, hi) => Math.max(lo, Math.min(v, hi)),
    extra6: { ghost: {} }, g: {}, mission: 1,
  });
  vm.runInContext([
    block(game, 'const RACE_PACE26', 'const cast=').replace(/RACE_PACE26=\d+;/, 'RACE_PACE26=' + pct + ';'),
    block(game, 'const thresholds=', '// Each authored route'),
    block(game, 'function silverSplit26', 'function statusBar'),
    block(saves, 'function paceRecord26', 'function ghostFor23'),
    read('trail-rules14.js'),
    'globalThis.goals = thresholds;',
  ].join('\n'), world);
  return world;
}
const near = (a, b) => assert(Math.abs(a-b) < 1e-7, a + ' ≠ ' + b);

for (const percent of [115,125,135]) {
  const ratio = percent/100;
  test(percent + ' applies to the whole course including practice, assisted races and One Step', () => {
    const pace = harness(percent).paceAt26;
    const r = {m:0,limit:300,zone:0};
    for(const assisted of [false,true]){
      for(const mode of ['step','trial','run','cup']){
        for(const m of [0,.01,7.5,15,145]){
          near(pace({...r,m,assisted},mode),ratio);
        }
      }
    }
    near(pace({...r,practice25:true,assisted:true},'trial'),ratio);
    near(pace({...r,side:0,trail27:{factor:1.09}},'run'),1.09);
    near(pace({...r,m:299},'trial'),ratio);
    near(pace({...r,m:245,zone:5},'trial'),ratio);
    near(pace({...r,m:285,zone:5},'trial'),ratio*1.04);
    near(pace({limit:1200,m:1185},'cup'),ratio*1.04);
  });
  test(percent + ' matches displayed cutoffs, precision requirement and silver marker', () => {
    const h = harness(percent);
    for (const [runner,[gold,silver]] of Object.entries(h.goals)) {
      assert.equal(h.raceRank(runner,gold-.01,14),3);
      assert.equal(h.raceRank(runner,gold-.01,13),2);
      assert.equal(h.raceRank(runner,gold-1e-10,14),2);
      assert.equal(h.raceRank(runner,silver-.01,14),2);
      assert.equal(h.raceRank(runner,silver,14),1);
      for(const m of [0,80,400,815,816,1100,1200])
        near(h.silverMarker26(h.silverSplit26(m,runner),runner),m);
      near(h.silverMarker26(silver+2,runner),1200);
    }
  });
  test(percent + ' keeps only current-pace references, independently per runner', () => {
    const h = harness(percent), ghost = h.extra6.ghost;
    ghost.Frog={time:72};
    assert.equal(h.runnerTime23('Frog'),0);
    ghost.Frog={time:72,pace26:percent===115?125:115};
    assert.equal(h.runnerTime23('Frog'),0);
    ghost.Frog={time:72,pace26:percent,bestMedal20:3};
    assert.equal(h.runnerTime23('Frog'),0);
    assert.equal(h.paceRecord26('Frog').bestMedal20,3);
    ghost.Frog.rules36=1;
    assert.equal(h.runnerTime23('Frog'),72);
    assert.equal(h.runnerTime23('Blaze'),0);
    assert.equal(h.betterTime23(71.9999,72),false);
    assert.equal(h.betterTime23(71.99,72),true);
  });
  test(percent + ' adapts late prompts without changing hazard geometry', () => {
    const { cue } = harness(percent).FrogTrail14;
    const run = {wait:0,scroll:0,pace26:ratio,speed:400*ratio,items:[{kind:'hay',x:284,w:95}]};
    const before = cue(run,{mode:'cup'});
    const after = cue({...run,lateCues23:2},{mode:'cup'});
    assert.equal(before.action,'Get ready');
    assert.equal(after.action,'Jump');
    near(before.eta,after.eta);
    near(before.span,after.span);
    assert.equal(cue({...run,hit:1},{mode:'cup'}).action,'Protected');
  });
}
test('wide crossings leave room for a 350 ms reaction at the public pace', () => {
  const { cue, radius } = harness(135).FrogTrail14;
  const water={kind:'pool',w:151};
  for(const [mode,speed,eta] of [['cup',400,.59],['run',400,.59],['step',245,.65]]){
    const x=radius(water)+speed*eta;
    const c=cue({wait:0,scroll:0,pace26:1.35,speed:speed*1.35,items:[{...water,x}]},{mode});
    assert.equal(c.action,'Jump');
    near(c.eta,eta);
    near(c.span,2*radius(water));
    assert(c.eta/1.35>.35+.02+.06,'include HUD cadence and time to lift off');
  }
});
test('the ribbon shows the settled number of clean sections', () => {
  const h = harness(125);
  h.g.clean = 2;
  assert.equal(h.challengeStats26(),'2/3 clean');
  h.g.clean++;
  assert.equal(h.challengeStats26(),'3/3 clean');
  h.mission = 19;
  h.g.clean++;
  assert.equal(h.challengeStats26(),'4/4 clean');
});
