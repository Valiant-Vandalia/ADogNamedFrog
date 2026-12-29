import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../farm-dash/'+name, import.meta.url), 'utf8');
const game = read('game.js'), v6 = read('v6.js');
function block(text, from, to) {
  const i=text.indexOf(from), j=text.indexOf(to, i+1);
  assert(i>=0 && j>i, 'Missing scoring code for '+from);
  return text.slice(i,j);
}

// Exercise the production cadence, participation and medal checks in order.
// Setting played23 to true in advance would skip the original failure.
const scoring = new vm.Script([
  block(game,'const RACE_PACE26','const p='),
  block(game,'const names=','const atlas='),
  block(v6,'const extraTrials=','v.medals=Array.from'),
  block(game,'const thresholds=','function challengeNotes24('),
  block(v6,'window.markLine24=','window.activePlay23='),
  block(v6,'function resolveRun24()','end=function()'),
  block(game,'function resolveScore24()','function end()'),
  'globalThis.course={trials,cast};'
].join('\n'));

function garden(options={}, kind='') {
  const g={runner:'Frog',line24:[{skill:true,coins:11},{skill:true,coins:12}],
    m:200,limit:200,done:true,coins:23,carrots:4,arcs9:6,hits:0,inputs20:17,
    lights:0,pads:0,babies:0,dashes:0,score:2600,time:13.41,prev:3,
    courseTime26:18.1035,beforeCards:0,...options};
  const env=vm.createContext({
    g,window:{},mode:'trial',mission:15,runKind6:kind,extra6:{runs:0,daily:{}},
    p:{coins:7,sets:0,flies:0,leaps:0,dashes:0,pads:0,snags:0,blocks:0},
    v:{medals:Array(20).fill(0),pads:0,babies:0,perfect:0,stars:0,streak:0},
    profile:{paws:0,lights:0},date6:()=>'2026-01-01',
    award(){},evaluate(){},avatar(){},finishRecord(){},cardsWon:()=>0
  });
  scoring.runInContext(env);
  assert.equal(env.course.trials[15][0],'The Garden Harvest');
  return env;
}

function presses(env, times) {
  const {g}=env, finish=g.courseTime26;
  for (const time of times) {
    g.courseTime26=time;
    env.window.notePress24();
  }
  g.courseTime26=finish;
}

test('Garden credits 15–17 jumps as Gold and 18 as Silver for all four runners',()=>{
  // Elapsed times, course times and collected coins from clean runs.
  for (const [runner,time,courseTime26,coins] of [
    ['Frog',13.41,18.1035,[21,22,23,23]],
    ['Blaze',12.83,17.3205,[20,22,23,23]],
    ['Green Frog',13.41,18.1035,[21,22,22,22]],
    ['Tortoise',13.97,18.8595,[20,21,21,21]]
  ]) for (const [i,n] of coins.entries()) {
    const env=garden({runner,time,courseTime26,coins:n,inputs20:15+i});
    const goal=env.course.trials[15][5].jumps;
    assert.equal(goal,17);
    env.resolveRun24();
    assert.equal(env.g.played23,true);
    assert.equal(env.g.goalMet23,true);
    assert.equal(env.v.medals[15],i===3?2:3);
    assert.equal(env.p.coins,7+n);
    assert.equal(env.g.recap24.coins,n);
  }
});

test('Daily Garden credits the actual cadence of a double-jump Gold run',()=>{
  const env=garden({},'daily');
  presses(env,[.62,1.13,1.93,2.08,3.35,3.86,4.66,4.81,6.03,7.45,7.96,8.76,8.91,10.04,11.21,11.36,12.57].map(t=>t*1.35));
  env.resolveRun24();
  assert.equal(env.g.frequent24,false);
  assert.equal(env.v.medals[15],3);
  assert.equal(env.extra6.daily['2026-01-01'].coins,23);
  assert.equal(env.extra6.daily['2026-01-01'].done,true);
});

test('Blaze keeps Gold on a two-sprint finish even when the last press came early',()=>{
  const env=garden({runner:'Blaze',coins:36,time:11.03,courseTime26:14.8905,dashes:2});
  presses(env,[.57,1.08,1.96,2.11,2.96,3.47,4.36,4.49,5.34,5.46,6.24,6.75,7.63,7.78,9.06,9.21,10.21].map(t=>t*1.35));
  assert.equal(env.g.frequent24,true);
  env.resolveRun24();
  assert.equal(env.g.frequent24,false);
  assert.equal(env.v.medals[15],3);
  assert.equal(env.p.coins,43);
});

test('A Silver replay banks this run and keeps the previous Gold medal',()=>{
  const env=garden({inputs20:18});
  env.v.medals[15]=3;
  env.resolveRun24();
  assert.equal(env.g.scorecard24.result,'Silver');
  assert.equal(env.v.medals[15],3);
  assert.equal(env.p.coins,30);
});

test('Idle, unattended, metronomic, rapid and excessive inputs earn no coins or medal',()=>{
  for (const env of [
    garden({inputs20:0}), garden({line24:[{skill:false,coins:23}]}),
    garden({inputs20:30}), garden({done:false,inputs20:16})
  ]) rejected(env);
  const regular=garden(), rapid=garden(), overBudget=garden({inputs20:22});
  presses(regular,Array.from({length:17},(_,i)=>i+1));
  presses(rapid,Array.from({length:48},(_,i)=>.2+i*.3+(i%2)*.1));
  presses(overBudget,Array.from({length:22},(_,i)=>.2+i*.8+(i%2)*.1));
  rejected(regular);
  rejected(rapid);
  rejected(overBudget);
  function rejected(env) {
    env.resolveRun24();
    assert.equal(env.g.played23,false);
    assert.equal(env.v.medals[15],0);
    assert.equal(env.p.coins,7);
    assert.equal(env.extra6.runs,0);
  }
});
