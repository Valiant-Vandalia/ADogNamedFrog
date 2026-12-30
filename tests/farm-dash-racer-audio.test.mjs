import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('../farm-dash/'+name,import.meta.url),'utf8');
const game=read('game.js'), farm=read('v7.js');
function part(s,a,b) {
 const i=s.indexOf(a),j=s.indexOf(b,i+1);
 assert(i>=0&&j>i,a);
 return s.slice(i,j)
}
const audio=new vm.Script([
 part(game,'const samples={};','// Leave space for the individual habitat'),
 part(farm,'const voice6=voice;', 'const events6=events;')
].join('\n'));
const cast=['Frog','Blaze','Green Frog','Tortoise'];
const clips=['sounds/5.41.mp3','zip.mp3','croak.mp3','clop.mp3'];
const levels=[.66,.54,.86,.61];
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup(i=0){
 const started=[],tones=[],requests=[],fallback=[];
 let time=0;
 const env=vm.createContext({
  cast,state:'run',profile:{runner:cast[i]},g:{runner:cast[i],time:1,zone:0,chain:0},
  reduced:true,muted:false,document:{hidden:false},window:{},navigator:{},
  p:{fx:75},v:{volume:70},music:{volume:.35},performance:{now:()=>time},
  setTimeout(){},clearTimeout(){},rand:()=>1,rustle(){},streak(){env.g.chain++},
  effect:(...a)=>tones.push(a),
  fetch:async url=>{requests.push(url);return {ok:true,arrayBuffer:async()=>url}},
  ac:{state:'running',currentTime:0,decodeAudioData:async url=>url,
   createBufferSource:()=>({playbackRate:{},connect(g){this.gain=g},addEventListener(){},
     start(){started.push(this)},stop(){this.stopped=true},disconnect(){}}),
   createGain:()=>({gain:{setTargetAtTime(){}},connect(){},disconnect(){}})},
  Audio:class {constructor(url){this.url=url}play(){fallback.push(this);return Promise.resolve()}pause(){this.paused=true}}
 });
 audio.runInContext(env);
 return {env,started,tones,requests,fallback,advance:(n=1000)=>{time+=n;env.g.time+=n/1000}}
}
test('Every runner has feedback for footsteps, jumps, pickups, landings, powers, impacts, wins and streaks',async()=>{
 for(const [i,runner] of cast.entries()){
  const {env:w,started,requests,tones,advance}=setup(i);
  assert.equal(requests.length,0);
  w.warmRunner36(i);await flush();
  assert(requests.includes(clips[i]));
  assert.equal(started.length,0);
  for(const name of ['jump','foot','land','coin','double','hit','power','win']){
   advance(); const n=tones.length;
   w.voice(name);await flush();
   assert(tones.length>n,runner+' '+name);
  }
  assert.equal(started.length,4);
  for(const chain of [9,49]){advance();w.g.chain=chain;w.streak({});await flush()}
  for(const name of ['record','arrival','preview','select']){
   advance();w.sample(i,1,name);await flush()
  }
  assert.equal(started.length,10);
  for(const s of started)assert(i===0?s.buffer.startsWith('sounds/'):s.buffer===clips[i]);
  assert.equal(started.at(3).buffer,i===0?'sounds/3.55.mp3':clips[i]);
  const fresh=setup(i);fresh.env.voice('power');await flush();
  assert.equal(fresh.started[0].gain.gain.value,levels[i]*75/100);
  assert.equal(fresh.started[0].buffer,clips[i]);
 }
});
test('Only the latest preview sounds and stale, hidden or paused requests stay quiet',async()=>{
 const {env:w,started,advance}=setup();
 for(let i=0;i<4;i++)w.sample(i,1,'preview');
 await flush();assert.deepEqual(started.map(s=>s.buffer),['clop.mp3']);
 w.stopEffects11();assert(started[0].stopped);
 for(const [obj,key,value] of [[w,'muted',true],[w,'state','reading'],[w,'state','paused'],[w.p,'fx',0],
   [w.document,'hidden',true],[w.window,'pauseMenu23',true],[w,'story31',{active:true}]]){
  const old=obj[key];advance();w.sample(1);obj[key]=value;w.sample(2);await flush();obj[key]=old;
 }
 advance();w.sample(2);w.stopEffects11();await flush();
 assert.equal(started.length,1)
});
test('An interrupted context, failed decode and recovery use the right voice at the same gain',async()=>{
 for(const i of cast.keys()){
  const {env:w,started,fallback,advance}=setup(i);
  w.ac.state='interrupted';w.sample(i);
  assert.equal(fallback[0].url,clips[i]);assert.equal(fallback[0].volume,levels[i]*75/100);
  w.stopEffects11();assert(fallback[0].paused);
  w.ac.state='running';w.ac.decodeAudioData=async()=>{throw Error('codec')};
  advance();w.sample(i);await flush();assert.equal(fallback.length,2);
  w.ac.decodeAudioData=async name=>name;advance();w.sample(i);await flush();
  assert.equal(started.length,1);assert(fallback[1].paused)
 }
});
test('Shared cooldown prevents rapid duplicate calls but lets a power interrupt a double jump',async()=>{
 for(const i of cast.keys()){
  const {env:w,started,advance}=setup(i);
  w.voice('double');await flush();advance(60);w.voice('double');await flush();
  assert.equal(started.length,1);
  advance(100);w.voice('power');await flush();assert.equal(started.length,2);
  assert(started[0].stopped)
 }
});
test('Racing School allows a deliberate demo call only while its lesson is open',async()=>{
 for(const i of cast.keys()){
  const {env:w,started,advance}=setup(i);
  w.story31={active:true};const panel={isConnected:true};
  w.voice('win');await flush();assert.equal(started.length,0);
  w.sample(i,1,'lesson',panel);await flush();assert.equal(started.length,1);
  assert.equal(started[0].buffer,clips[i]);
  w.stopCall36();assert(started[0].stopped);
  advance();w.sample(i,1,'lesson',panel);panel.isConnected=false;w.story31.active=false;
  await flush();assert.equal(started.length,1)
 }
});
