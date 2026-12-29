import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source=readFileSync(new URL('../farm-dash/v7.js',import.meta.url),'utf8');
function code(first,last) {
 const start=source.indexOf(first), end=source.indexOf(last,start+1);
 assert.ok(start>=0 && end>start);
 return source.slice(start,end);
}
function rig(reduced=false) {
 const calls={random:0,sounds:0};
 const sandbox={window:{run7:{}},clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),reduced,
  rand:()=>{calls.random++;return 1},prepareNoise06:()=>false,
  voice:(event,k,sample)=>{assert.equal(k,1);assert.equal(event,'foot');assert.equal(sample.pitch,1);calls.sounds++}};
 const live=vm.runInNewContext(
  code("// Frog's running rig.",'function toeShade')+
  code('// Blaze runs in short pairs', 'function blazeSegment(')+
  code('window.run7.plant=', 'window.wear7=')+
  '({pose:blazePose,frame:blazeFrame,plant:blazePlant,ready:blazeReady,advance:blazeAdvance,clock:blazeClock,stride:blazeStride})',sandbox);
 return {...live,calls};
}
const state=()=>({time:0,y:0,v:0,boost:0,jumps:0,wait:0,items:[],pace26:1.35,velocity:500,scroll:0});
const close=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);

test('Blaze keeps both hind paws planted together and leads the landing with his front paws',()=>{
 const {pose,stride}=rig();
 for(const sprint of [0,.5,1]){
  for(const [j,start,duration] of [[2,.91,.21],[3,.91,.21],[0,.615,.198],[1,.648,.198]]){
   const toe=pose(start,sprint).legs[j].tx;
   for(let i=0;i<128;i++){
    const d=duration*i/128;
    const l=pose((start+d)%1,sprint).legs[j];
    assert.ok(l.support);close(l.tx+stride*d,toe);close(l.ty,l.plane);close(l.roll,0);
   }
  }
  assert.deepEqual(Array.from(pose(.615,sprint).legs,l=>l.support),[true,false,false,false]);
  assert.deepEqual(Array.from(pose(.035,sprint).legs,l=>l.support),[false,false,true,true]);
  assert.ok(pose(.36,sprint).legs.every(l=>l.ty<l.plane-25));
  assert.ok(pose(0,sprint).y-pose(.36,sprint).y>20);
 }
});

test('Blaze has smooth joints across the loop, clear of the ground and inside the effects buffer',()=>{
 const {pose}=rig();
 for(const sprint of [0,1]){
  const fields=['x','top','kx','ky','wx','wy','tx','ty','roll'];
  let last=pose(0,sprint);
  for(let i=1;i<=2048;i++){
   const now=pose(i/2048%1,sprint);
   for(const [j,l] of now.legs.entries()){
    for(const k of fields)assert.ok(Math.abs(l[k]-last.legs[j][k])<.5,'Discontinuous '+k+' at '+i);
    assert.ok(l.ty<=l.plane+1e-7 && l.wy+5.9<=.01);
    assert.ok(l.kx>-102 && l.tx>-105 && l.tx<100);
    assert.equal(now.legs[2].support,now.legs[3].support);
   }
   last=now;
  }
 }
});

test('The sprint lengthens the flight without changing the contact speed or the random stream',()=>{
 const r=rig();
 function sample(boost) {
  const s=Object.freeze({...state(),boost});
  const clock=r.clock(s);clock.sprint=boost;
  let distance=0;
  do {
   const previous=r.frame(s);
   r.advance(s,1,.002,distance===152);distance++;
   const current=r.frame(s);
   for(const [j,l] of current.legs.entries()){
    if(l.support&&previous.legs[j].support)close(l.tx+1,previous.legs[j].tx);
   }
   if(current.p<previous.p)break;
   assert.ok(distance<330);
  }while(true);
  return distance
 }
 const normal=sample(0),fast=sample(1);
 assert.ok(Math.abs(normal-212)<=1);assert.ok(fast>normal+25);
 assert.equal(r.calls.random,2);assert.equal(r.calls.sounds,2);
 assert.ok(r.pose(.36,1).y>r.pose(.36,0).y+6);
});

test('Road, rails, jump, double jump and finish coast use the correct support surface',()=>{
 const r=rig(),s=state();
 Object.assign(s,{items:[{kind:'rail',x:112,h:97,w:100}],scroll:100,y:106,v:-490,jumps:1});
 close(r.frame(s).air,9);close(r.frame(s).p,.615);
 r.plant(s);Object.assign(s,{y:97,v:0,jumps:0});
 close(r.frame(s).air,0);assert.ok(r.frame(s).legs[0].support);
 Object.assign(s,{launchY20:97,y:105,v:600,jumps:1});
 close(r.frame(s).air,8);
 Object.assign(s,{jumps:2,v:720});assert.equal(r.frame(s).fly,1);
 Object.assign(s,{y:0,jumps:0,v:0,done:true});r.plant(s);
 for(let i=32;i>0;i--){s.fall=i/100;r.advance(s,.4,.01,false,true)}
 assert.ok(r.frame(s).legs[2].support);assert.ok(r.frame(s).legs[3].support);
 assert.equal(r.calls.sounds,0);
 r.ready(s);close(r.frame(s).p,0);
});

test('Reduced motion has a fixed supported pose and independent races never share phase',()=>{
 const fixed=rig(true),normal=rig(),s=state(),other=state(),start=fixed.frame(s);
 for(let i=0;i<60;i++){
  s.boost=i%2;fixed.advance(s,7,.01,false);normal.advance(s,7,.01,false);
  assert.deepEqual(fixed.frame(s),start);close(normal.frame(other).p,0)
 }
 assert.notEqual(normal.frame(s).p,0);
});

test('Landing takes priority over the next foot cue while the original random draw is retained',()=>{
 const r=rig(),s=state();
 s.land8=s.time;r.plant(s);
 r.advance(s,5,.01,true);
 assert.equal(r.calls.random,1);
 assert.equal(r.calls.sounds,0);
 for(let tick=0;tick<43;tick++){s.time+=.01;r.advance(s,5,.01,false)}
 assert.equal(r.calls.sounds,1);
});
