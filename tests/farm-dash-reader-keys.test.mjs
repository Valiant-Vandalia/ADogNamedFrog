import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=name=>readFileSync(new URL('../farm-dash/'+name+'.js',import.meta.url),'utf8');
const readerSource=source('v7');
const readerCode=readerSource.slice(readerSource.indexOf('window.FrogReader=(()=>{'),readerSource.indexOf('function progress(){'));
const filmBytes=9978228;

// Run the shipped reader against synthetic bytes and advance only its download clock.
// No real book, credentials or connection to the reader service are needed.
function fixture({status=200,parts=[filmBytes],delay=1000,fallback=false}={}){
 const timers=new Set(),created=[],revoked=[],requests=[];
 const state={owner:{},pages:34,now:0,unlocked:0};
 function advance(ms){
  state.now+=ms;
  for(const timer of timers)if(timer.at<=state.now){timers.delete(timer);timer.fn()}
 }
 const env={window:{},data:()=>state.owner,pages:()=>state.pages,storyProof:()=>({edition:1}),
  AbortController,Blob,URL:{
   createObjectURL(blob){created.push([blob.type,blob.size]);return 'blob:'+created.length},
   revokeObjectURL(url){revoked.push(url)}
  },
  setTimeout(fn,ms){const timer={fn,at:state.now+ms};timers.add(timer);return timer},
  clearTimeout:timer=>timers.delete(timer),
  fetch:async (url,request)=>{
   const {asset,proof}=JSON.parse(request.body);
   requests.push(asset);assert.equal(request.credentials,'omit');assert.equal(proof.edition,1);
   if(asset==='captions')return new Response(new Uint8Array(4217),{headers:{'Content-Type':'text/vtt'}});
   assert.equal(asset,'movie');
   let i=0;
   const response={status,ok:status===200,headers:new Headers({'Content-Type':'video/mp4'})};
   if(fallback)response.blob=async()=>{
    advance(delay);request.signal.throwIfAborted();return new Blob([new Uint8Array(parts[0])],{type:'video/mp4'})
   };
   else response.body={getReader:()=>({
    async read(){
     if(i===parts.length)return {done:true};
     advance(delay);request.signal.throwIfAborted();
     return {done:false,value:new Uint8Array(parts[i++])}
    },
    releaseLock(){state.unlocked++}
   })};
   return response
  }};
 vm.runInNewContext(readerCode,env);
 return {reader:env.window.FrogReader,state,timers,created,revoked,requests}
}
test('an earned movie can keep making progress beyond 55 seconds and releases both URLs',async()=>{
 const {reader,state,timers,created,revoked,requests}=fixture({parts:Array(4).fill(filmBytes/4),delay:20000});
 const progress=[],film=await reader.movie(n=>progress.push(n));
 assert.equal(state.now,80000);assert.deepEqual(progress,[25,50,75,100]);
 assert.deepEqual(created,[['video/mp4',filmBytes],['text/vtt',4217]]);
 assert.equal(state.unlocked,1);assert.equal(timers.size,0);
 assert.equal(await reader.movie(),film);assert.deepEqual(requests,['movie','captions']);
 reader.release();assert.deepEqual(revoked,[film.video,film.captions])
});
test('empty chunks do not hide a stall and short or oversized video cannot be played',async()=>{
 for(const [parts,delay,message] of [[[1,0,filmBytes-1],30000,/abort/i],[[filmBytes-1],1,/Incomplete/],[[filmBytes+1],1,/size/]]){
  const {reader,state,timers,created}=fixture({parts,delay});
  await assert.rejects(reader.movie(),message);
  assert.equal(state.unlocked,1);assert.equal(timers.size,0);assert.equal(created.length,0)
 }
});
test('movie access stays gated before and during transfer, including cancellation and denied responses',async()=>{
 const locked=fixture();locked.state.pages=33;
 await assert.rejects(locked.reader.movie(),/Locked/);assert.equal(locked.requests.length,0);
 const denied=fixture({status:403});
 await assert.rejects(denied.reader.movie(),err=>err.denied===true);
 assert.equal(denied.requests.filter(x=>x==='movie').length,1);assert.equal(denied.created.length,0);
 for(const change of [f=>f.reader.release(),f=>f.state.owner={},f=>f.state.pages=33]){
  const f=fixture({parts:[1,filmBytes-1]});
  await assert.rejects(f.reader.movie(()=>change(f)),/abort|interrupted/i);
  assert.equal(f.created.length,0);assert.equal(f.timers.size,0);assert.equal(f.state.unlocked,1)
 }
});
test('the no-stream fallback also tolerates slow downloads and enforces a finite timeout',async()=>{
 const slow=fixture({fallback:true,delay:80000});
 await slow.reader.movie();assert.equal(slow.created.length,2);slow.reader.release();
 const stalled=fixture({fallback:true,delay:301000});
 await assert.rejects(stalled.reader.movie(),/abort/i);assert.equal(stalled.timers.size,0)
});

test('illustrated map native button activation takes one bounded step and preserves button focus',()=>{
 const js=source('v6'),events={},buttons=['right','down','left','up'].map(dir=>({dataset:{dir},setPointerCapture(){}}));
 const target={hidden:false};
 const env={window:{},state:'home',hub:{hidden:false},hubDirection:new Set(),aim:null,walkQueue6:[1],targetSign:2,
  document:{},world6:{},hx:59,hy:78,unlock(){},wakeHub6(){},clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
  $:id=>id==='hubControls'?{querySelectorAll:()=>buttons}:target,addEventListener:(k,fn)=>events[k]=fn};
 vm.runInNewContext(js.slice(js.indexOf('const solid6='),js.indexOf('function pathTo6('))+
  js.slice(js.indexOf('const keyDir6='),js.indexOf('function wakeHub6(')),env);
 for(const [i,goal] of [[0,[62,78]],[1,[59,81]],[2,[56,78]],[3,[59,75]]]){
  const b=buttons[i];env.document.activeElement=b;
  for(const code of ['Enter','Space']){
   assert.equal(env.window.hub6Key({code}),false); // leave native button click enabled
   b.onclick({detail:0});assert.deepEqual([env.aim.x,env.aim.y],goal);
   assert.equal(env.document.activeElement,b);
   assert.equal(env.walkQueue6.length,0);assert.equal(env.targetSign,-1);assert.ok(target.hidden);
   events.blur();assert.equal(env.aim,null)
  }
 }
 const right=buttons[0];
 right.onpointerdown({preventDefault(){},button:0,pointerId:3});
 assert.ok(env.hubDirection.has('right'));right.onpointerup();right.onclick({detail:1});
 assert.equal(env.aim,null);assert.equal(env.hubDirection.size,0);
 env.hx=61;env.hy=33;right.onclick({detail:0});assert.equal(env.aim.x,62); // barn wall
 env.hub.hidden=true;events.blur();right.onclick({detail:0});assert.equal(env.aim,null)
});
