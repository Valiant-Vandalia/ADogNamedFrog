import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// Test the actual skeleton and state adapter, independent of display density.
const source=readFileSync(new URL('../farm-dash/v7.js', import.meta.url),'utf8');
function part(a,b){
 const start=source.indexOf(a),end=source.indexOf(b,start);
 assert.ok(start>=0&&end>start);
 return source.slice(start,end);
}
const context={window:{run7:{}},clamp:(x,a,b)=>Math.max(a,Math.min(b,x))};
const rig=vm.runInNewContext(
 part("// Frog's running rig.","function toeShade")+
 part("window.run7.plant=","window.wear7=")+
 '({sample:dogPose27,limbs:limbs27,stride:stride27,stance:stance27,...window.run7})',context);
const tau=2*Math.PI;
const close=(a,b,limit=1e-7)=>assert.ok(Math.abs(a-b)<limit, a+' vs '+b);
const diff=(a,b,x,y)=>Math.hypot(a[x]-b[x],a[y]-b[y]);
test('Four staggered contacts plant the entire stance without skate or sole drift',()=>{
 assert.equal(new Set(rig.limbs.map(l=>l[4])).size,4);
 for(const [j,[,,mid,plane,phase]] of rig.limbs.entries()){
  for(const start of [0,17.0,915]){
   for(let i=0;i<=128;i++){
    const distance=rig.stride*rig.stance*i/128;
    const p=rig.sample(tau*(start+phase+distance/rig.stride)).joints[j];
    close(p.tx+distance,mid+rig.stride*rig.stance/2);
    close(p.ty,plane);close(p.roll,0);
   }
  }
 }
});
test('Hips and shoulders follow the spine and the three segments hold length through ground and flight',()=>{
 let worst=0,count=0;
 for(const air of [0,5,22,41,61,80,101,325]){
  for(const up of air?[-1,-.45,0,.45,1]:[0]){
   for(let i=0;i<256;i++){
    const {pitch,lift,joints}=rig.sample(tau*i/256,air,up);
    for(const [j,p] of joints.entries()){
     const [x,y,,,,a,b,c]=rig.limbs[j];
     const u=Math.cos(pitch),v=Math.sin(pitch);
     close(p.x,x*u-(y+68)*v);close(p.y,-68+x*v+(y+68)*u-lift);
     const A=Math.hypot(p.x-p.kx,p.y-p.ky,p.depth);
     const B=Math.hypot(p.wx-p.kx,p.wy-p.ky,p.depth);
     const C=Math.hypot(p.tx-p.wx,p.ty-p.sole-p.wy);
     worst=Math.max(worst,Math.abs(A-a),Math.abs(B-b),Math.abs(C-c));
     count++;
    }
   }
  }
 }
 console.log('Fixed-length chains',count,'maximum length error',worst);
 assert.ok(worst<1e-7);
});
test('Recovery, touchdown and phase wrap stay continuous through 1024 steps',()=>{
 let last=rig.sample(0),largest=0;
 for(let i=1;i<=1024;i++){
  const a=rig.sample(i*tau/1024);
  for(const [j,p] of a.joints.entries()){
   const prior=last.joints[j];
   for(const [x,y] of [['x','y'],['kx','ky'],['wx','wy'],['tx','ty']]){
    largest=Math.max(largest,diff(p,prior,x,y));
   }
   close(p.roll,prior.roll,.025);
  }
  last=a;
 }
 console.log('Largest joint step',largest);
 assert.ok(largest<.5);
});
test('Pace, boosts and landing offset advance in world distance',()=>{
 const s={runCycle:0,y:0,v:0,jumps:0};
 for(const speed of [280,452,680,813]){
  const before=rig.phase(s);
  s.runCycle+=speed*.01/153;
  close((rig.phase(s)-before)*rig.stride,speed*.01);
 }
 Object.assign(s,{y:8,v:-510,jumps:1});
 const landing=rig.phase(s);
 rig.plant(s);Object.assign(s,{y:0,v:0,jumps:0});
 close(rig.phase(s),landing);
 assert.ok(rig.sample(landing*tau).joints[0].stance);
});
test('Supported paws stand on the rafter, blend off the launch height and anticipate the actual landing',()=>{
 const rail={kind:'rail',x:370,h:95,w:190};
 const s={scroll:360,pace26:1,velocity:390,y:95,v:0,jumps:0,items:[rail]};
 close(rig.air(s),0);
 Object.assign(s,{y:100,v:695,jumps:1,launchY20:95});
 close(rig.air(s),5);
 Object.assign(s,{y:111,v:-423});
 close(rig.air(s),16);
 rail.x=520;close(rig.air(s),111);
 rail.x=370;rail.dead=true;close(rig.air(s),111);
});
