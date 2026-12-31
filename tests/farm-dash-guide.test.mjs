import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../farm-dash/'+name,import.meta.url),'utf8');
const game=read('game.js'),farm=read('v7.js');
function part(s,from,to){
 const a=s.indexOf(from),b=s.indexOf(to,a+1);
 assert(a>=0&&b>a,from);
 return s.slice(a,b)
}
const runtime=[
 read('voices.js'),
 part(game,'const samples={};','// Leave space for the individual habitat'),
 part(game,'function unlock()', 'function soundState()'),
 part(farm,'const lastTip37=', 'let pending20='),
 part(farm,'const priority13=', 'const promptFeedback='),
 part(farm,'let proximity8=1;', 'for(const ev of'),
 part(farm,'function speak(restart)','function enterBook23()'),
 part(farm,'function clear21()', 'let conflictShown='),
 'globalThis.active=()=>activeCue13;globalThis.last=()=>lastTip37.get(g)'
].join('\n');

// Run the actual guide and mix code with a controllable media clock.
function fixture(){
 let now=0,seq=0;
 const timers=new Map(),clips=[];
 function advance(ms){
  const limit=now+ms;
  for(;;){
   const next=[...timers].sort((a,b)=>a[1].t-b[1].t)[0];
   if(!next||next[1].t>limit)break;
   const [id,{fn,t}]=next;timers.delete(id);now=t;fn()
  }
  now=limit
 }
 class Clip{
  constructor(src){this.src=src}
  play(){clips.push(this);this.onplaying?.();return Promise.resolve()}
  pause(){this.paused=true}
  load(){}
  removeAttribute(){}
 }
 const caption={setAttribute(){},toggleAttribute(){},dataset:{}};
 const data={guide:92,amb:0,narr:95};
 const nodes={app:{append(){}},panel:{append(){}},modal:{hidden:true}};
 const w={performance:{now:()=>now},setTimeout(fn,dt){timers.set(++seq,{t:now+dt,fn});return seq},
  clearTimeout(id){timers.delete(id)},document:{querySelector(){},hidden:false},window:{},
  music:{volume:.35},ambient:{pause(){}},state:'run',g:{runner:'Frog',zone:4},
  unlocked:true,muted:false,ac:null,reading:false,$:id=>nodes[id],make:()=>caption,
  Audio:Clip,data:()=>data,syncTrail27:()=>false,queue6(){},requestAnimationFrame(){},
  cast:['Frog'],skills:['Frog Leap · Leap'],powerAllowed24:()=>true,
  history:[],scene:'',current:1,sourcePage:1,flow:false,status7(){}};
 runInNewContext(runtime,w);
 return {w,clips,caption,advance,data,nodes}
}

test('Muting a spoken fork tip releases both the mix and the next equal-priority tip',()=>{
 for(const captions of [true,false]){
  const {w,clips,advance,data,caption}=fixture();
  data.captions13=captions;
  w.say(15);advance(1000);
  assert.equal(w.music.volume,.35*.17);
  w.muted=true;w.syncAudio();
  assert(clips[0].paused);assert.equal(w.music.volume,.35);
  advance(20000);assert.equal(w.active(),null);assert(caption.hidden);
  w.muted=false;w.syncAudio();w.say(18);
  assert.equal(w.active().lesson,18);assert.equal(clips.length,2)
 }
});

test('Paused sound preview and Last tip are audible without resuming or changing the last lesson',()=>{
 const {w,clips,nodes,advance}=fixture();
 w.say(14);assert.equal(w.last(),14);
 w.window.pauseMenu23=true;nodes.modal.hidden=false;w.state='menu';w.syncAudio();
 w.say(35,false,false,true);w.syncAudio();
 assert(w.active()?.preview);assert.equal(w.last(),14);assert(!clips.at(-1).paused);
 clips.at(-1).onended();advance(400);assert.equal(w.active(),null);
 w.state='paused';w.say(w.last(),false,true);w.syncAudio();
 assert(w.active()?.replay);assert.equal(w.state,'paused');
 assert.equal(clips.at(-1).currentTime,w.window.farmVoice13[14].start);
 w.clear21();assert(clips.at(-1).paused);assert.equal(w.active(),null);
 assert.equal(w.music.volume,.35);w.g={};assert.equal(w.last(),undefined)
});

test('A hidden tab cancels a pending reward line and stops an active one',()=>{
 for(const elapsed of [100,1000]){
  const {w,advance,clips}=fixture();
  w.state='over';w.say(29);advance(elapsed);
  w.document.hidden=true;w.syncAudio();advance(12000);
  assert.equal(clips.length,elapsed===100?0:1);
  assert(clips.every(c=>c.paused));assert.equal(w.active(),null);
  assert.equal(w.music.volume,.35)
 }
});

test('Listen recovers an interrupted reader on the same audio bus, respecting mute and visibility',()=>{
 const {w}=fixture();
 let connections=0,resumes=0,plays=0;
 w.reading=true;w.state='reading';
 w.narr={play(){plays++;return Promise.resolve()}};
 w.ac={state:'running',currentTime:0,createGain(){return {connect(){},gain:{}}},
  createMediaElementSource(){connections++;return {connect(){}}},
  resume(){resumes++;this.state='running';return Promise.resolve()}};
 w.speak(false);w.ac.state='interrupted';
 w.document.hidden=true;w.speak(false);
 w.document.hidden=false;w.muted=true;w.speak(false);
 assert.equal(resumes,0);assert.equal(plays,1);
 w.muted=false;w.speak(false);
 assert.equal(resumes,1);assert.equal(plays,2);assert.equal(connections,1)
});

test('Cold voice downloads get a full playback window and late responses cannot restart stale lessons',async()=>{
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 for(const delay of [1100,3000]){
  const {w,advance,caption}=fixture();
  let resolveAudio,source;
  const buffer=new Promise(resolve=>resolveAudio=resolve);
  w.AbortController=AbortController;
  w.fetch=async(url,options)=>{
   assert.match(url,/10\.mp3\?v=37$/);
   return {ok:true,arrayBuffer:()=>buffer}
  };
  w.ac={state:'running',currentTime:0,decodeAudioData:async value=>value,
   createGain:()=>({gain:{},connect(){},disconnect(){}}),
   createBufferSource:()=>source={connect(){},start(){this.started=true},stop(){this.stopped=true},disconnect(){}}};
  w.say(35);await flush();advance(delay);
  assert.equal(w.music.volume,.35);
  resolveAudio({duration:3.5});await flush();
  if(delay>2400){
   assert(!source);assert(!caption.hidden);advance(1200);assert(caption.hidden);
   assert.equal(w.music.volume,.35);continue
  }
  assert(source.started);assert.equal(w.music.volume,.35*.17);
  advance(3480);assert(!source.stopped);assert(!caption.hidden);
  source.onended();assert.equal(w.music.volume,.35);
  advance(360);assert(caption.hidden)
 }
});

test('Each chapter carries an audio track and timed captions',()=>{
 for(let n=1;n<=5;n++){
  const file='cinema31/'+n;
  const movie=readFileSync(new URL('../farm-dash/'+file+'.mp4',import.meta.url));
  const metadata=movie.subarray(0,movie.indexOf('mdat'));
  assert(metadata.includes('soun'),file+' has no audio stream');
  assert.match(read(file+'.vtt'),/--> .+\n\S/,file+' has no captions')
 }
});

test('Practice uses the real bale approach, waits for coins and never interrupts them to say Up',()=>{
 const {w,clips,advance,data}=fixture();
 assert.match(read('polish14.js'),/bridge\.practiceBale\?\.\(c\)/);
 runInNewContext(read('trail-rules14.js'),w);
 Object.assign(w.g,{practice25:true,assisted:true,pace26:1.35,velocity:297,scroll:0,
  items:[{kind:'hay',x:920,w:95,h:74}],jumps:0});
 const approach=feet=>{
  w.g.scroll=feet;
  const c=w.FrogTrail14.cue(w.g,{mode:'trial',intro:true});
  assert.equal(c.kind,'hay');w.practiceBale(c)
 };
 w.say(63,true);advance(3050);approach(630);approach(687);
 assert.equal(clips.length,1);
 clips[0].onended();advance(160);approach(707);
 assert.equal(clips.length,2);assert.equal(w.active().text,'Up and over!');
 assert.equal(clips[1].currentTime,2.08);assert.equal(w.last(),64);
 assert.deepEqual([...data.lessons24],[8,9]);
 advance(100);approach(723);assert.equal(clips.length,2);
 const late=fixture();
 Object.assign(late.w.g,{practice25:true,pace26:1.35});
 late.w.practiceBale({kind:'hay',eta:.12});
 assert.equal(late.clips.length,0)
});
