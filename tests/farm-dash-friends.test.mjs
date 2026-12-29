import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source=readFileSync(new URL('../farm-dash/v7.js',import.meta.url),'utf8');
function section(begin,end){
 const start=source.indexOf(begin),stop=source.indexOf(end,start+1);
 assert.ok(start>=0&&stop>start,begin);
 return source.slice(start,stop)
}
function rig(reduced=false){
 const calls={draws:0,steps:[]};
 const env={window:{run7:{}},reduced,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
  art:{spring:'spring',tortoise:'tortoise'},runnerReady23:()=>true,
  outfit:(c,k,w,h,item)=>assert.equal(item,null),
  rand:()=>{calls.draws++;return 1},prepareNoise06:()=>false,
  voice:(e,k,sample)=>{assert.equal(e,'foot');assert.equal(sample.pitch,1);calls.steps.push(k)}};
 const api=vm.runInNewContext(
  section("// Frog's running rig.",'function toeShade')+
  section('// Green Frog. A 228-unit leap','function stride(c,k,w,h,t,air,item')+
  section('window.run7.plant=','window.wear7=')+
  '({pose:friendPose,walk:friendWalk,flight:friendFlight,frame:friendFrame,phase:friendPhase,plant:friendPlant,foot:friendStep,coast:friendCoast,tongue:pondTongue,ghost:friendGhost,paint:friendPaint})',env);
 return {...api,calls}
}
const state=()=>({time:0,runCycle:0,v:0,y:0,jumps:0,pace26:1.35,velocity:480,scroll:0,items:[]});
const close=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);

test('Green Frog catches on both hands, loads both hind feet and leaves the ground once',()=>{
 const {pose}=rig();
 const support=p=>Array.from(pose(2,p,0,.5,0).legs,l=>l.support);
 assert.deepEqual(support(.05),[false,true,false,true]);
 assert.ok(support(.15).every(Boolean));
 assert.deepEqual(support(.25),[true,false,true,false]);
 assert.ok(pose(2,.63,0,.5,0).legs.every(l=>l.ty<l.plane-38));
 assert.ok(pose(2,.16,0,.5,0).y-pose(2,.63,0,.5,0).y>45);
 let takes=0,last=true;
 for(let i=0;i<1024;i++){
  const planted=support(i/1024).some(Boolean);
  if(last&&!planted)takes++;
  last=planted
 }
 assert.equal(takes,1)
});

test('All planted palms and soles travel one unit per unit of road, including during Shell Guard',()=>{
 const {pose}=rig();
 for(const k of [2,3])for(const boost of [0,.5,1]){
  const road=k===2?228:194;
  const times=k===2?[[.122,.22],[.016,.192],[.106,.22],[0,.192]]:[[.27,.27],[.5,.27],[.77,.27],[0,.27]];
  for(const [ix,[start,span]] of times.entries()){
   const x=pose(k,start,0,.5,boost).legs[ix].tx;
   for(let n=0;n<256;n++){
    const t=n*span/256,l=pose(k,start+t,0,.5,boost).legs[ix];
    assert.ok(l.support);close(l.tx+t*road,x);close(l.ty,l.plane);close(l.roll,0)
   }
  }
  if(k===3)for(let i=0;i<1024;i++)assert.ok(pose(k,i/1024,0,.5,boost).legs.some(l=>l.support))
 }
});

test('Gaits remain continuous across contact, release and cycle boundaries at different jump heights',()=>{
 const {pose}=rig();
 for(const k of [2,3])for(const air of [0,.45,1]){
  let old=pose(k,0,air,.5,1);
  for(let i=1;i<=2048;i++){
   const a=pose(k,i/2048,air,.5,1);
   close(old.y,a.y,.3);close(old.pitch,a.pitch,.01);
   for(const [ix,l] of a.legs.entries()){
    const prev=old.legs[ix];
    for(const field of ['tx','ty','wx','wy','kx','ky','x','top'])if(field in l)close(prev[field],l[field],.65);
    close(l.roll,prev.roll,.025);
    if(air)assert.ok(!l.support)
   }
   old=a
  }
 }
});

test('Both jump poses tuck, extend, and land on a raised rail at the same phase as on the road',()=>{
 const {frame,plant}=rig();
 for(const k of [2,3]){
  const s={...state(),runCycle:12.74,y:155,jumps:1,v:510};
  const up=frame(s,k);
  s.v=-510;
  const down=frame(s,k);
  assert.ok(up.pitch<down.pitch);
  assert.ok(down.legs[3].tx>up.legs[3].tx);
  assert.ok(up.legs.every(l=>!l.support));
  s.items=[{kind:'rail',x:52,h:116,w:415}];s.y=116;
  const touching=frame(s,k);
  close(touching.p,0);close(touching.air,0);assert.ok(touching.legs[3].support);
  plant(s);s.v=s.jumps=0;
  const planted=frame(s,k);close(planted.p,0);close(planted.y,touching.y);
  s.runCycle+=.08;
  close(frame(s,k).p,.08);close(frame(s,k).air,0);
  Object.assign(s,{v:500,launchY20:116,jumps:1,y:120});
  assert.ok(frame(s,k).air<.04)
 }
});

test('Tongue Snatch always starts at the moving mouth and reaches the specified pickup',()=>{
 const {pose,tongue}=rig();
 for(let i=0;i<128;i++){
  const a=pose(2,i/128,0,.5,0);
  const c={save(){},restore(){},beginPath(){},lineTo(){},stroke(){},
   moveTo(x,y){close(x,a.lipX);close(y,a.lipY)},
   quadraticCurveTo(cx,cy,x,y){close(x,212);close(y,-92)}};
  tongue(c,a,212,-92,1);
  close(Math.hypot(a.lipX-a.x,a.lipY-a.y),Math.hypot(43,19))
 }
});

test('Rephased foot sounds keep the original number of random draws, one per cycle',()=>{
 for(const k of [2,3]){
  const {plant,foot,calls}=rig(),s=state();
  for(let n=0;n<800;n++){
   if(n===20)plant(s);
   const old=s.runCycle;s.runCycle+=.023;
   foot(s,k,old,Math.floor(s.runCycle)!==Math.floor(old))
  }
  assert.equal(calls.draws,Math.floor(s.runCycle));
  assert.equal(calls.steps.length,Math.floor(s.runCycle-.46));
  assert.ok(calls.steps.every(i=>i===k))
 }
});

test('Reduced motion holds a fixed pose, and finish coasting cannot strand a runner in the air',()=>{
 const quiet=rig(true),live=rig();
 for(const k of [2,3]){
  const s=state(),rest=quiet.frame(s,k);
  s.runCycle=2.7;s.v=700;s.jumps=1;s.y=80;s.boost=2;s.duration=6;
  assert.deepEqual(quiet.frame(s,k),rest);
  for(let i=0;i<64;i++){
   const t={...state(),runCycle:i/64};
   for(let n=32;n>0;n--){t.fall=n/100;t.runCycle+=.003;live.coast(t,k,.01)}
   assert.ok(live.frame(t,k).legs.some(l=>l.support))
  }
 }
});

test('Reduced-motion ghosts keep the same forward-facing pose as the runner through a jump',()=>{
 const {ghost,frame,paint}=rig(true);
 const trace=[[0,0,0],[.25,4,115],[.5,8,0]];
 function record(draw){
  const commands=[];
  const c=new Proxy({globalAlpha:1,shadowBlur:0,createLinearGradient:()=>({addColorStop(){}})},
   {get:(obj,key)=>obj[key]??((...args)=>commands.push([key,...args]))});
  draw(c);
  return commands
 }
 for(const k of [2,3]){
  const standing=record(c=>paint(c,k,frame(state(),k),null));
  if(k===3)assert.ok(standing.some(([key,x])=>key==='transform'&&x<0),'flip the left-facing painting');
  for(const h of [0,9,11,115]){
   const commands=record(c=>assert.equal(ghost(c,k,15,500-h,4*h/115,h,trace,0,h/115),true));
   assert.deepEqual(commands,[['save'],['translate',15,500-h],...standing,['restore']])
  }
 }
});

test('Double jumps and the lily pad ceiling ease the legs through abrupt velocity changes',()=>{
 for(const k of [2,3]){
  const {flight,frame}=rig();
  const s={...state(),jumps:1,y:170,v:-560};
  flight(s,.01);
  let a=frame(s,k);
  for(const [y,v] of [[181,671],[190,652],[199,633],[207,614],[215,595],[223,576],
   [231,557],[239,538],[246,519],[253,500],[260,481],[267,462],[274,443],[280,424],
   [286,405],[291,386],[296,367],[301,348],[306,329],[310,310],[314,291],[318,272],
   [322,253],[325,0],[324,-19]]){
   s.y=y;s.v=v;s.jumps=2;flight(s,.01);
   const b=frame(s,k);
   for(const [i,l] of b.legs.entries())assert.ok(Math.hypot(l.tx-a.legs[i].tx,l.ty-a.legs[i].ty)<7);
   assert.deepEqual(frame(s,k),b,'drawing twice must not advance the pose');
   a=b
  }
 }
});

test('Stopping on the farm map settles the feet without snapping from apex or restarting midair',()=>{
 const {walk,pose}=rig();
 for(const k of [2,3])for(let n=0;n<52;n++){
  const avatar={};
  let p=walk(avatar,k,true,n/100);
  for(let i=0;i<44;i++){
   const q=walk(avatar,k,false,.01);
   assert.ok(q>=p&&q-p<.04);p=q
  }
  assert.ok(pose(k,p,0,.5,0).legs.some(l=>l.support));
  const q=walk(avatar,k,true,.01);
  close(q,(p+.01/.52)%1)
 }
});
