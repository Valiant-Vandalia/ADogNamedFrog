import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const source=fs.readFileSync(new URL('../farm-dash/race-day30.js', import.meta.url),'utf8');
assert(!source.includes("Math.random"));
let paints=0, maxDepth=0, stack=[], sounds=[], soundOn=false, ops=0;
const original={globalAlpha:1};
const ctx=new Proxy({...original},{
 get(o,k){
  if(k in o)return o[k];
  if(k==='save')return ()=>{stack.push({...o}); maxDepth=Math.max(maxDepth,stack.length)};
  if(k==='restore')return ()=>{assert(stack.length);for(const p in o)delete o[p]; Object.assign(o,stack.pop())};
  return (...args)=>{
   if(k==='createLinearGradient')return {addColorStop(){}};
   if(k==='arc')assert(args[2]>0);
   if(k==='ellipse')assert(args[2]>0&&args[3]>0);
   assert(args.every(v=>typeof v!=='number'||Number.isFinite(v)),k);
   ops++;
  };
 },
 set(o,k,v){if(k==='globalAlpha')assert(v>=0&&v<=1);o[k]=v;return true;}
});
function audio(type){
 return {type,connect(v){return v},gain:{setValueAtTime(){},exponentialRampToValueAtTime(v){assert(v>0)}},frequency:{},Q:{},start(){sounds.push(type)},stop(){}}
}
const world={ctx,window:{},cast:['Frog','Blaze','Green Frog','Tortoise'],state:'run',clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),picture:()=>{},shadow:()=>{},hasArt23:()=>true,jumpWindow07:()=>.23,mission:0,trials:[["Race"]],Math:Object.assign(Object.create(Math),{random(){throw Error('RNG')}}),
 betterTime23:(a,b)=>Math.round(100*a)<Math.round(100*b),
 canSound11:()=>soundOn,
 p:{fx:68},guideSpeaking27:false,
 ac:{state:'running',sampleRate:44100,currentTime:0,createBuffer:(a,n,sampleRate)=>({sampleRate,getChannelData:()=>new Float32Array(n)}),createGain:()=>audio('gain'),createOscillator:()=>audio('bell'),createBiquadFilter:()=>audio('eq'),createBufferSource:()=>audio('cheer'),destination:{}},
 scheduleFX11:()=>{}};
vm.runInNewContext(source,world);
const api=world.window.raceDay30;
function clean(){assert.equal(stack.length,0);assert.deepEqual(ctx,original);paints++}
const fresh=()=>({time:0,wait:1,boost:0,duration:2.5,arcs9:0,m:0,scroll:0,limit:1200,runner:'Frog',y:0});
for(const [W,H] of [[576,1024],[1280,720],[1728,720]])for(const reduced of [true,false])for(const mode of ['cup','trial','run','step'])for(const runner of world.cast){
 const s=fresh();s.runner=runner;Object.assign(world,{W,H,ground:H*.69,px:W*.26,mode,reduced,g:new Proxy(s,{set(){throw Error('race mutated')}})});
 assert(api.countdown('Ready?'));clean();api.stage();clean();
 s.wait=.1;assert(api.countdown('Jump!'));clean();
 for (const key of ['resume21','retries','transition','side']){s[key]=true;assert.equal(api.countdown('Jump!'),false);clean();delete s[key]}
 s.wait=0;
 for(let z=0;z<12;z++){
  s.time=z*5+1;s.m=z*100+42;s.scroll=s.m*32;
  s.arcs9++;s.boost=s.duration-.15;
  const before=ops;
  api.air(z,{naturalHeight:900},760,10,1500,H*.63);clean();
  if(reduced)assert(ops===before);else assert(ops>before);
  api.stage();clean();s.time+=.12;api.stage();clean();
 }
 for(let side=0;side<6;side++){
  s.side=side;const before=ops;api.air(1,{naturalHeight:900},760,10,1500,H*.63);api.stage();assert.equal(ops,before);clean();
 }
 delete s.side;
 s.ghost=[[55,1110],[55.5,1120],[56,1130]];s.best17=60;s.time=55;s.m=1115;assert(api.ahead());s.time=55.4;assert.equal(api.ahead(),false);
 for(let m=1150;m<=1200;m+=5){
  s.m=m;s.done=m===1200;s.goalMet23=s.done;s.fall=.62;api.stage();clean();
 }
 assert(api.ahead());s.time=60.004;assert.equal(api.ahead(),false);
}
assert.equal(sounds.length,0);
world.mode='cup';soundOn=true;
const s=world.g=fresh();
s.wait=0;
api.stage();api.stage();s.time=55;s.m=1100;api.stage();api.stage();s.m=1175;api.stage();s.done=true;s.goalMet23=true;s.fall=1;s.m=1200;api.stage();api.stage();clean();
assert.deepEqual(sounds,['bell','bell','bell','cheer','cheer','cheer']);
console.log(JSON.stringify({paints,ops,maxDepth,sounds,checks:'PASS'}));
const texts=[];
ctx.fillText=(s)=>texts.push(s);
world.mode='trial';world.mission=10;world.trials[10]=['Morning Practice'];
for(const [r,name] of [['relay','Family relay'],['practice','Practice'],['','Morning Practice']]){
 world.g=fresh();world.g.practice25=r==='practice';world.runKind6=r;
 api.countdown('Ready?');assert.equal(texts.at(-2),name+'  ·  Frog');
}
console.log('Relay, tutorial, and challenge distinct',texts);
