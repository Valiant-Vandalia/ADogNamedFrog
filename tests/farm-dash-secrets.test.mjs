import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const game = readFileSync(new URL('../farm-dash/game.js', import.meta.url),'utf8');
function block(a,b) {
  const first=game.indexOf(a), last=game.indexOf(b,first+1);
  assert(first>=0 && last>first);
  return game.slice(first,last);
}
function harness(options={}) {
  const tones=[], g={side:null,manualJump23:true,time:12.35,score:570,charge:3,speed:455,coins:12, ...options};
  const s=vm.createContext({g,mode:'cup',state:'run',tones,effect:(...a)=>tones.push(a)});
  vm.runInContext(block('function notePrecision29(', 'function paintPrecision29('),s);
  return s;
}

test('Precision feedback is cosmetic and audible on the third and fifth successive manual clears',()=>{
  const {g,tones,notePrecision29}=harness();
  const original={...g};
  for (const [i,tier] of [2,3,3,2,3,3].entries()) {
    notePrecision29(g,tier);
    assert.equal(g.line29,i+1);
    assert.equal(g.glint29.perfect,tier===3);
    assert.equal(g.glint29.at,g.time);
    assert.equal(tones.length,[0,0,1,1,3,3][i]);
    const {line29,glint29,...unchanged}=g;
    assert.deepEqual(unchanged,original);
  }
});
test('A close shave, ordinary clearance or automatic bounce breaks the precision streak',()=>{
  for (const [tier,manual] of [[0,true],[1,true],[3,false]]) {
    const {g,tones,notePrecision29}=harness();
    notePrecision29(g,3); notePrecision29(g,3);
    g.manualJump23=manual;notePrecision29(g,tier);
    assert.equal(g.line29,0);
    assert.equal(g.glint29,null);
    g.manualJump23=true;notePrecision29(g,2);
    assert.equal(g.line29,1);
    assert.equal(tones.length,0);
  }
});
test('A real unshielded collision resets the trail, drops one heart and leaves the previous score intact',()=>{
  const s=harness({line29:4,glint29:{level:4},hp:3,pace26:1.35,hits:0,m:200,stumble17:0,obstacle9:'hay'});
  const quiet=()=>{};
  Object.assign(s,{reduced:true,pressure9:()=>0,signalTiming23:quiet,burst:quiet,dropChain:quiet,voice:quiet,hud:quiet});
  vm.runInContext(block('function hit(x)', 'function restartGate()'),s);
  s.hit(30);
  assert.equal(s.g.line29,0);assert.equal(s.g.glint29,null);
  assert.equal(s.g.hp,2);assert.equal(s.g.score,570);
  s.hit(31);
  assert.equal(s.g.hp,2);assert.equal(s.g.hits,1);
});
test('The effect cannot spill into Little Paws, Practice, walking or any secret trail',()=>{
  for (const option of [{assisted:true},{nonRanked:true},{walk:true},...Array.from({length:6},(_,side)=>({side}))]){
    const s=harness(option);
    if(option.walk)s.mode='step';
    const before={...s.g};
    for(let j=0;j<6;j++)s.notePrecision29(s.g,3);
    assert.deepEqual(s.g,before);assert.equal(s.tones.length,0);
  }
});
test('All six destinations have distinct art, short labels and local badge images, decoded once per destination',()=>{
  let count=0;
  const context=vm.createContext({Image:class{constructor(){count++;this.complete=true;this.naturalWidth=256}}});
  vm.runInContext(block('const forkLook29=', 'function drawFork29(')+block('const forkImages29=', 'function ray29(')+'globalThis.themes=forkLook29;',context);
  assert.equal(context.themes.length,6);
  assert.equal(new Set(context.themes.map(a=>a[4])).size,6);
  const srcs=new Set();
  for (let i=0;i<6;i++){
    const im=context.badgeImage29(i);
    assert.equal(context.badgeImage29(i),im);
    assert.match(im.src,/^data:image\/svg\+xml/);
    assert(!decodeURIComponent(im.src).includes('href='));
    srcs.add(im.src);
  }
  assert.equal(srcs.size,6);assert.equal(count,6);
});
