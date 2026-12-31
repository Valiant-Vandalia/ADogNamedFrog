'use strict';
(()=>{
const make=(tag,id,html='')=>{const el=document.createElement(tag);el.id=id;el.innerHTML=html;return el},
 bind=(id,fn)=>$(id).onclick=()=>{click();fn()},idx=()=>Math.max(0,cast.indexOf(profile.runner)),
 pic=n=>'story/'+String(n>=0&&n<=4?n:0).padStart(2,'0')+'.webp',
 coin='<img class="gold7" alt="paw coins" src="coin.webp">',
 levels=[0];for(let n=2;n<=34;n++)levels.push(levels.at(-1)+(n<=5?15:n<=12?30:n<=22?45:n<=30?60:75));
const legacyGoods=[
 ['Barn red bow',40,'parts/bow',0],['Bluebell bow',40,'parts/bow',210],['Honey bow',60,'parts/bow',40],
 ['Maple pin',75,'maple',0],['Orchard pin',75,'parts/leaf1',-28],['Frog’s lily',100,'pad',0],
 ['Meadow bow',100,'parts/bow',105],['Plum ribbon',100,'parts/bow',285],['Sunset leaf',125,'parts/leaf2',18],
 ['Paw medallion',150,'coin',0],['Pond blossom',150,'pad',68],['Copper cluster',175,'parts/leaf2',-20],
 ['Golden bow',250,'parts/bow',48],['Storybook rosette',300,'parts/bow',215],['Champion rosette',500,'parts/bow',0]];
const goods=legacyGoods.concat(Array(4),window.FarmItems10.map(o=>[o.name,o.price,o.src,o.kind,o.group]));
const ids10=[...legacyGoods.map((_,i)=>'legacy-'+String(i).padStart(2,'0')),'master-frog','master-blaze','master-pond','master-tortoise',...window.FarmItems10.map(o=>o.id)];
// Lazy menu art uses the same queue and surfaces as the race. A redraw
// is not a retry. Failed art can be requested again by a deliberate action.
const image=src=>{
 const entry=imageEntry11(src);
 if(entry.status==='idle'){
  loadImage11(src,2).then(()=>{
   if(!src.startsWith('wardrobe16/'))return;
   if(state==='home'&&$('face7'))paintFace23();
   if(state==='menu'&&$('fit15')?.dataset?.waiting==='true'&&src.endsWith('-0.webp'))$('pose20')?.onchange?.({target:$('pose20')})
  },()=>{if(!src.startsWith('wardrobe16/'))assetNotice11()})
 }
 return entry.im
};
// New save fields are specific to a single farm. Only completed adventures migrate as complete.
function validProgress20(d){
 const bool=k=>d[k]===undefined||typeof d[k]==='boolean';
 return ['finished19','hide19','finale20','intro'].every(bool)
  &&(d.welcome19===undefined||Array.isArray(d.welcome19)&&d.welcome19.length<=4&&d.welcome19.every((n,i,a)=>Number.isInteger(n)&&n>=1&&n<=4&&(!i||n>a[i-1])))
  &&(d.pick19===undefined||typeof d.pick19==='string'&&/^(master[0-3]-[0-2]|pages|explore|medals20|record|today|looks)$/.test(d.pick19))
  &&(d.lastShop19===undefined||[0,1,2,3].includes(d.lastShop19))
  &&(d.clean19===undefined||Number.isSafeInteger(d.clean19)&&d.clean19>=0)
}
// Validate every farm, including the ones the player has not selected. This
// function runs on a detached parse, so migrations cannot touch a live profile.
window.validateSeven24=function(o){
 const x=o.extras.seven,cat=window.FarmWardrobe15,total=o.p.coins+x.bonus;
 if(!validProgress20(x)||!counters24(x,'bonus spent location page read old')||!nat24(total)||
    x.location>9||x.page>35||x.read>34||x.old>34||!bool24(x.ghost)||
    !['amb','narr'].every(k=>finite24(x[k],100))||
    (x.guide!==undefined&&!finite24(x.guide,100))||
    (x.pageSeconds23!==undefined&&!finite24(x.pageSeconds23,3600))||
    (x.turn8!==undefined&&(!finite24(x.turn8,1.5)||x.turn8<.5))||
    !['left8','pad8','captions13','readCaptions14','coach14','large21'].every(k=>x[k]===undefined||bool24(x[k])))return false;
 const unlocked=Math.max(x.old,x.intro||total>=15?levels.filter(n=>n<=total).length:0);
 if(x.read>unlocked||x.page>(unlocked===34?35:unlocked))return false;
 if(x.pose!==undefined&&(!record24(x.pose)||!finite24(x.pose.x,64)||!finite24(x.pose.y,64)||!Number.isFinite(x.pose.yaw)))return false;
 if(!record24(x.stats)||!Object.entries(x.stats).every(([key,r])=>/^[0-3]$/.test(key)&&counters24(r,'coins chain clean'))||
    !Array.isArray(x.stars)||x.stars.length!==6||!x.stars.every(n=>nat24(n,8))||
    !record24(x.claims)||!Object.entries(x.claims).every(([key,n])=>n===1&&(
     /^(practice|story|(?:finish|master)[0-3]|(?:trail|stars)[0-5]|medal(?:[0-9]|1[0-9])-[1-3])$/.test(key)||
     key.startsWith('daily')&&day24(key.slice(5)))))return false;
 if(x.lessons24!==undefined&&(!unique24(x.lessons24)||!x.lessons24.every(n=>nat24(n,99))))return false;
 const r=x.lastRun24;
 if(r!==undefined&&(!counters24(r,'coins bonus')||!nat24(r.pages,34)||!bool24(r.won)||
    !['run','cup','step','trial'].includes(r.mode)||!nat24(r.runner,3)||!nat24(r.medal,3)||
    typeof r.id!=='string'||r.id.length<1||r.id.length>128))return false;
 // Older exports held both numeric and named IDs. Reject inconsistent ledgers
 // before any recognized legacy migration is allowed to reset a wardrobe.
 if(!unique24(x.owned)||!x.owned.every(n=>nat24(n)&&goods[n])||!Array.isArray(x.wear)||x.wear.length!==4||
    !x.wear.every((n,i)=>n===-1||x.owned.includes(n)||(n===15+i&&(o.p.master>>(i*3)&7)===7))||
    x.spent!==x.owned.reduce((sum,n)=>sum+goods[n][1],0)||x.spent>total)return false;
 if(x.ids10!==undefined&&(!record24(x.ids10)||
    JSON.stringify(x.ids10.owned)!==JSON.stringify(x.owned.map(n=>ids10[n]))||
    JSON.stringify(x.ids10.wear)!==JSON.stringify(x.wear.map(n=>ids10[n]||null))))return false;
 if(x.ward15===undefined||x.ward15?.version===1){
  if(o.extras.played21!==undefined||['clean19','pageSeconds23','lessons24','lastRun24'].some(k=>x[k]!==undefined))return false;
  if(x.ward15!==undefined&&!cat.valid({...x.ward15,version:2},item=>earned15(item,o.p,o.v,x)))return false;
  cat.migrate(x)
 }
 return record24(x.ward15)&&cat.valid(x.ward15,item=>earned15(item,o.p,o.v,x))&&cat.cost(x.ward15.owned)<=total
};
farmStore23.open();
const synced10=new WeakSet();
function data(){
 if(!extra6.seven){
 let prior=p.coins||extra6.runs||profile.longest?Math.min(34,cardsWon()):0;
 extra6.seven={bonus:0,spent:0,owned:[],wear:[-1,-1,-1,-1],claims:{},stars:Array(6).fill(0),page:0,read:0,old:prior,amb:35,narr:95,ghost:true,stats:{},intro:false,location:0};
 }
 const d=extra6.seven;
 window.FarmWardrobe15.migrate(d);
 if(!synced10.has(d)){
   // Stable IDs are authoritative when present. Numeric fields keep older saves readable.
   if(d.ids10&&Array.isArray(d.ids10.owned)&&Array.isArray(d.ids10.wear)){
     const owned=d.ids10.owned.map(id=>ids10.indexOf(id));
     const wear=d.ids10.wear.map(id=>id===null?-1:ids10.indexOf(id));
     if(owned.every(i=>i>=0&&!!goods[i])&&wear.length===4&&wear.every((n,i)=>n===-1||owned.includes(n)||n===15+i)){
       d.owned=[...new Set(owned)];d.wear=wear;
     }
   }
   if(!validProgress20(d)){
     for(const key of ['welcome19','pick19','lastShop19','clean19','hide19','intro','finished19','finale20'])if(!validProgress20({[key]:d[key]}))delete d[key]
   }
   if(d.welcome19)d.welcome19=d.welcome19.filter(k=>k===4?d.finished19:available(k));
   if(d.finished19)d.finale20=true;
   synced10.add(d)
 }
 return d
}
const persistBefore10=persist6;
persist6=function(){
 if(window.farmRestoring11)return;
 const d=data();
 d.ids10={owned:d.owned.map(i=>ids10[i]),wear:d.wear.map(i=>ids10[i]||null)};
 return persistBefore10()
};

// Award distance-earned coins on a completed segment only. A rollback discards
// tentative credit. Historical wallet balances and story pages never decrease.
window.bank20=function(){
 if(mode==='trial'){section24().coins++;return false}
 if(mode==='run'){g.waiting20=(g.waiting20||0)+1;return false}
 if(mode==='cup')return false;
 if(!bankable23()){g.waiting20=(g.waiting20||0)+1;return false}
 p.coins++;return true
};
function commitRace20(){
 if(!bankable23()){
  // A later honest segment cannot retroactively bank unattended stretches.
  g.void24=g.coins-(g.banked20||0);
  return
 }
 const earned=g.coins-(g.banked20||0)-(g.void24||0);
 if(earned<=0)return;
 p.coins+=earned;if(g.runner===cast[0])profile.paws+=earned;
 g.banked20=(g.banked20||0)+earned;g.credited24=g.banked20
}
function recordSplit20(){
 if(!g.ghost||!g.chapter||g.chapter>=12)return;
 const n=g.chapter,x=n*100,trace=g.ghost,i=trace.findIndex(p=>p[1]>=x);
 if(i<1)return;
 const a=trace[i-1],b=trace[i];if(b[0]-a[0]>1.2)return;
 const t=a[0]+(b[0]-a[0])*(x-a[1])/(b[1]-a[1]||1);
 (g.splits20??=[0])[n]=g.time-t;
 if(n%3===0){
  const gap=g.splits20[n];
  g.split20={until:g.time+2.4,label:x+' m · '+(Math.abs(gap)<.005?'Level with best':Math.abs(gap).toFixed(2)+'s '+(gap<0?'ahead':'behind'))}
 }
}
function releasePending23(boundary=false){
 if(mode==='run'){
  if(!boundary)return;
  const kept=!g.frequent24&&(g.aimed24||g.side!=null||g.route24)?g.waiting20||0:0;
  g.credited24=(g.credited24||0)+kept;g.waiting20=0;
  if(kept){p.coins+=kept;if(g.runner===cast[0])profile.paws+=kept;queue6()}
  return
 }
 if(g.waiting20&&bankable23()){
  p.coins+=g.waiting20;if(g.runner===cast[0])profile.paws+=g.waiting20;
  g.waiting20=0;queue6()
 }
}
function updateGoal20(){
 releasePending23();
 if(g.wait||g.transition||g.nonRanked||!g.goal20||g.time<(g.poll20||0))return;
 g.poll20=g.time+.3;
 const a=g.goal20,values={dash:p.dashes,fireflies:p.flies,trio:p.sets,tongue:p.snags,pads:p.pads,shell:p.blocks,coins:p.coins,clean:100*g.clean7,secrets:count(v.secrets),hidden:v.secrets&1};
 const now=Math.min(a.n,values[a.id]||0);
 if(now<=a.x)return;
 if(!$('feedback6').hidden||!$('fork').hidden||!$('toast').hidden||!caption13.hidden)return;
 const labels={dash:'Lightning Dash',fireflies:'Fireflies',trio:'Lily pad trio',tongue:'Tongue catches',pads:'Lily pads',shell:'Shell blocks',coins:'Paw coins',clean:'Clean metres',secrets:'Secret trails',hidden:'Hidden Pond'};
 feedback6(labels[a.id]+' · '+now+'/'+a.n+(now===a.n?' ✓':''),'good',1.3);
 a.x=now
}
window.updateGoal20=updateGoal20;
const lifetime=()=>p.coins+data().bonus,wallet=()=>lifetime()-window.FarmWardrobe15.cost(data().ward15.owned);
function pages(){let d=data();return Math.max(d.old,d.intro||lifetime()>=15?levels.filter(n=>n<=lifetime()).length:0)}
// Send only progress for the selected farm. No dates, save files, names or run IDs.
function storyProof(){
 const d=data(),a=d.claims;
 const bits=(prefix,n,offset=0)=>{let mask=0;for(let i=0;i<n;i++)if(a[prefix+(i+offset)]===1)mask|=1<<i;return mask};
 return {
  edition:1,coins:p.coins,bonus:d.bonus,runs:extra6.runs,
  best:Math.max(0,...Object.values(d.stats).map(x=>x.coins)),streak:v.streak,
  medals:v.medals.slice(),paid:v.medals.map((_,i)=>bits('medal'+i+'-',3,1)),
  trails:v.secrets,stars:d.stars.slice(),master:p.master,wins:v.wins,
  awards:[a.practice||0,bits('finish',4),bits('master',4),bits('trail',6),bits('stars',6),a.story||0],
  daily:Object.keys(a).filter(k=>k.startsWith('daily')).length,
  intro:!!d.intro,legacy:d.old,cards:[profile.longest,v.pads,v.seen,v.babies,profile.lights]
 }
}

// Only ask for content that the selected farm has earned. No name, save file,
// cookie or durable identifier is needed. Keep decoded URLs local to this tab.
window.FrogReader=(()=>{
 const endpoint='https://frog-farm-storybook.lanhamal.chatgpt.site/v1';
 const sizes={"5":[189806,83139],"6":[74034,63987],"7":[118196,49875],"8":[152356,75075],"9":[203714,49539],"10":[186296,82803],"11":[110968,93219],"12":[199074,69699],"13":[103140,93891],"14":[84304,40803],"15":[133848,42483],"16":[86558,76755],"17":[84872,41811],"18":[139556,69699],"19":[63162,45843],"20":[66430,73731],"21":[79966,67011],"22":[83178,67011],"23":[120456,73731],"24":[121052,60963],"25":[66908,52899],"26":[67544,76083],"27":[198318,38451],"28":[95324,50547],"29":[127016,49875],"30":[111724,62643],"31":[64520,47187],"32":[124274,62979],"33":[212754,52899],"34":[174642,22659],"35":[97876,29043],"movie":9978228,"captions":4217};
 let active=null;
 function release(){
  if(!active)return;
  active.controller?.abort();
  for(const url of active.urls)URL.revokeObjectURL(url);
  active=null
 }
 function session(){
  const owner=data();
  if(active?.owner===owner)return active;
  release();
  active={owner,items:new Map(),urls:[],controller:typeof AbortController==='function'?new AbortController():null};
  return active
 }
 function object(s,b){
  if(s!==active||s.owner!==data())throw Error('Farm changed');
  const url=URL.createObjectURL(b);s.urls.push(url);return url
 }
 function bytes(raw,len,mime){
  if(typeof raw!=='string'||raw.length!==4*Math.ceil(len/3))throw Error('Missing media');
  const bin=atob(raw);if(bin.length!==len)throw Error('Incomplete page');
  const buf=new Uint8Array(len);
  for(let i=0;i<len;i++)buf[i]=bin.charCodeAt(i);
  return new Blob([buf],{type:mime})
 }
 async function read(s,asset,page,onProgress){
  // Repeat transient transport failures only. A denied page stays denied.
  for(let attempt=0;;attempt++){
   try{return await transfer(s,asset,page,onProgress)}
   catch(e){
    if(!e.retryable&&e.name!=='TypeError'||attempt>=2||active!==s||s.owner!==data())throw e;
    await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
    if(active!==s||s.owner!==data())throw Error('Farm changed')
   }
  }
 }
 async function transfer(s,asset,page,onProgress){
  const movie=asset==='movie',controller=new AbortController(),abort=()=>controller.abort();
  // For a movie, limit silence between chunks instead of the total download.
  // Older browsers without streamed responses get a bounded whole-file wait.
  let timer;
  function watch(ms){clearTimeout(timer);timer=setTimeout(abort,ms)}
  watch(movie?55000:18000);
  s.controller?.signal.addEventListener('abort',abort,{once:true});
  try{
   const response=await fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,
     headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({asset,page,proof:storyProof()})});
   const mime=asset==='page'?'application/json':movie?'video/mp4':'text/vtt';
   if(response.status===401||response.status===403)throw Object.assign(Error('Not authorized'),{denied:true});
   if([500,502,503,504].includes(response.status))throw Object.assign(Error('Connection interrupted'),{retryable:true});
   if(!response.ok||response.status!==200||!response.headers.get('Content-Type')?.toLowerCase().startsWith(mime))throw Error('Story unavailable');
   if(asset==='page')return await response.json();
   if(movie&&response.body?.getReader){
    const reader=response.body.getReader(),buffer=new Uint8Array(sizes.movie);
    let loaded=0;watch(55000);
    try{
     for(;;){
      const {done,value}=await reader.read();
      if(controller.signal.aborted||active!==s||s.owner!==data()||pages()<34)throw Error('Movie interrupted');
      if(done)break;
      if(!value.byteLength)continue;
      if(loaded+value.byteLength>buffer.length)throw Error('Unexpected movie size');
      buffer.set(value,loaded);loaded+=value.byteLength;
      watch(55000);
      onProgress?.(Math.floor(100*loaded/buffer.length))
     }
    }catch(error){abort();throw error}
    finally{reader.releaseLock()}
    if(loaded!==buffer.length)throw Error('Incomplete movie');
    return new Blob([buffer],{type:mime})
   }
   if(movie)watch(300000);
   const blob=await response.blob();
   if(blob.size!==sizes[asset])throw Error('Incomplete movie');
   return blob
  }finally{clearTimeout(timer);s.controller?.signal.removeEventListener('abort',abort)}
 }
 function use(key,need,fn){
  if(pages()<need)return Promise.reject(Error('Locked'));
  const s=session();
  if(!s.items.has(key)){
   const result=fn(s).then(value=>{
    if(active!==s||s.owner!==data()||pages()<need)throw Error('Farm changed');
    return value
   }).catch(error=>{if(s.items.get(key)===result)s.items.delete(key);throw error});
   s.items.set(key,result)
  }
  return s.items.get(key)
 }
 return {
  release,
  // Keep the visible spread and a single Read on prefetch. Explicit
  // revisits require a fresh authorization, including after a denial.
  retain(keys){
   const s=active;
   if(!s)return;
   for(const [key,request] of s.items){
    if(keys.includes(key))continue;
    s.items.delete(key);
    request.then(value=>{
     for(const url of [value.image,value.audio,value.video,value.captions]){
      if(!url)continue;
      URL.revokeObjectURL(url);s.urls=s.urls.filter(x=>x!==url)
     }
    },()=>{})
   }
  },
  page(n){
   if(!Number.isInteger(n)||n<5||n>35)return Promise.reject(Error('Page'));
   return use(n,Math.min(n,34),async s=>{
    const result=await read(s,'page',n);
    if(result.page!==n||typeof result.text!=='string'||!result.text||result.text.length>500)throw Error('Page mismatch');
    const im=bytes(result.image,sizes[n][0],'image/webp'),audio=bytes(result.audio,sizes[n][1],'audio/mpeg');
    return {image:object(s,im),audio:object(s,audio),text:result.text}
   })
  },
  movie(onProgress){
   return use('movie',34,async s=>{
    const [video,captions]=await Promise.all([read(s,'movie',undefined,onProgress),read(s,'captions')]);
    return {video:object(s,video),captions:object(s,captions)}
   })
  }
 }
})();

function progress(){
 const n=pages(),remaining=levels[n]-lifetime();
 return n===34?'Complete · Watch the movie':!n?'Clear a bale in practice for page one':remaining+' more coin'+(remaining===1?'':'s')+' for page '+(n+1)
}
function awardOnce(key,n){let d=data();if(!d.claims[key]){d.claims[key]=1;d.bonus+=n;return n}return 0}
let reading=false,overhead=false,focus=0,arrived=false,lastMove=0,selection=-1,walkTimer=0;
// Pre-rendered, level-matched guide; captions are independent of sound.
// Use a single guide lane. A pending fetch owns no music level and cannot
// talk over a newer scene. Keep the last tip with its run, never the save.
const lastTip37=new WeakMap(),baleAudio37=new WeakMap();
function practiceBale(c){
 // Use the same approach time as the Jump sign. Warm only after the
 // opening coins, and skip this crossing if the previous line is late.
 if(!g?.practice25||g.baleTip37||state!=='run'||g.wait||g.jumps||document.hidden||
    g.practiceClear23||data().lessons24?.includes(9)||!['hay','log'].includes(c.kind))return;
 const left=c.eta/g.pace26;
 if(left<.40)return;
 const url=window.farmVoice13?.[9]?.src;
 if(url&&unlocked&&!muted&&guideGain13()&&ac?.state==='running'&&ac.decodeAudioData&&!baleAudio37.has(g)){
  baleAudio37.set(g,fetch(url).then(r=>r.ok?r.arrayBuffer():null)
   .then(bytes=>bytes?ac.decodeAudioData(bytes):null).catch(()=>null))
 }
 if(left>.68||activeCue13?.began&&!activeCue13.done)return;
 g.baleTip37=true;
 say(64,true)
}
let cueOwner24=null,nextCue=0,activeCue13=null,captionTimer13=0;
const caption13=make('aside','guideCaption13');caption13.hidden=true;caption13.setAttribute('role','status');caption13.setAttribute('aria-live','polite');caption13.setAttribute('aria-atomic','true');
$('app').append(caption13);
const guideGain13=()=>Math.min(1,Math.max(0,(data().guide??94)/100));
function stopLine37(cue){
 if(!cue)return;
 clearTimeout(cue.wait);clearTimeout(cue.guard);cue.request?.abort();
 if(cue.source){
  cue.source.onended=null;
  try{cue.source.stop()}catch{}
  cue.source.disconnect();cue.gain.disconnect();cue.source=null
 }
 if(cue.clip){
  const clip=cue.clip;cue.clip=null;
  clip.onplaying=clip.onended=clip.onerror=clip.onpause=null;
  clip.pause();clip.removeAttribute('src');clip.load()
 }
 cue.done=true;speechMix37(false)
}
function dismissCue13(){
 clearTimeout(captionTimer13);
 const cue=activeCue13;activeCue13=null;
 caption13.hidden=true;caption13.textContent='';
 if(cue){
  clearTimeout(cue.visible);
  const wasTalking=guideSpeaking27;stopLine37(cue);
  if(wasTalking&&!document.hidden&&!reading&&['home','run'].includes(state))syncAudio()
 }
}
function captionPlace13(){
 if(!activeCue13)return;
 const welcome=document.querySelector('#welcome19 article');
 if(welcome&&root.inert===true){welcome.append(caption13);caption13.dataset.place='dialog'}
 else if(!$('modal').hidden){$('panel').append(caption13);caption13.dataset.place='dialog'}
 else{$('app').append(caption13);caption13.dataset.place=state==='home'?'home':'run'}
 caption13.toggleAttribute('data-fork-cue',activeCue13.lesson===15&&!activeCue13.replay);
 caption13.textContent=activeCue13.text;caption13.hidden=data().captions13===false;visibleLesson24()
}
function taught24(cue){
 if(!cue?.once||cue!==activeCue13||cue.farm!==data()||document.hidden)return;
 const list=cue.farm.lessons24??=[];
 if(!list.includes(cue.lesson)){list.push(cue.lesson);queue6()}
}
function visibleLesson24(){
 const cue=activeCue13;
 if(!cue?.once||caption13.hidden)return;
 clearTimeout(cue.visible);
 requestAnimationFrame(()=>{
  if(cue!==activeCue13||caption13.hidden||!caption13.isConnected||document.hidden)return;
  // A clipped live region still has a bounding box. Don't retire an unseen
  // one-time lesson when a fork sign or an urgent jump owns the same space.
  const style=getComputedStyle(caption13),r=caption13.getBoundingClientRect();
  const visible=style.visibility==='visible'&&style.clipPath==='none'&&style.opacity!=='0'&&
   r.height>0&&r.width>0&&r.bottom>0&&r.top<innerHeight;
  if(visible)taught24(cue);
  else if(!cue.replay&&cue.lesson!==15)cue.visible=setTimeout(visibleLesson24,220)
 })
}
function speakGuide37(cue,delay){
 const current=()=>cue===activeCue13&&!cue.done;
 const allowed=()=>current()&&cue.farm===data()&&!muted&&guideGain13()>0&&!reading&&
  !document.hidden&&!window.story31?.active&&(cue.replay?state==='paused':state!=='paused');
 const finish=()=>{
  if(!current())return;
  stopLine37(cue);
  if(!document.hidden&&!reading&&['home','run'].includes(state))syncAudio();
  if(!cue.began&&caption13.hidden){dismissCue13();nextCue=0;return}
  if(cue.began&&!cue.keep)captionTimer13=setTimeout(()=>{if(activeCue13===cue)dismissCue13()},350)
 };
 const start=()=>{
  if(!allowed()){finish();return false}
  clearTimeout(cue.guard);clearTimeout(captionTimer13);
  cue.began=true;speechMix37(true);
  if(!cue.replay&&!cue.preview)syncAudio();
  // Playback, not the click, starts this emergency stalled-decoder timeout.
  cue.guard=setTimeout(finish,Math.ceil((cue.duration+4)*1000));
  return true
 };
 const native=()=>{
  if(!allowed()){finish();return}
  const clip=cue.clip=new Audio(cue.src);
  clip.volume=guideGain13();
  clip.onplaying=()=>{if(!cue.began&&start())taught24(cue)};
  clip.onended=clip.onerror=clip.onpause=finish;
  try{
   if(cue.offset)clip.currentTime=cue.offset;
   clip.play()?.catch(finish)
  }catch{finish()}
 };
 // Fetch only a line that was actually requested. A full response is
 // cacheable and the decoded buffer can be ducked accurately on phones.
 const readyAt=performance.now()+delay;
 const whenReady=fn=>{
  if(!current())return;
  const left=readyAt-performance.now();
  if(left>0)cue.wait=setTimeout(fn,left);else fn()
 };
 cue.guard=setTimeout(finish,delay+(cue.quick?190:2400));
 if(ac?.state!=='running'||!ac.decodeAudioData){whenReady(native);return}
 const warmed=cue.quick&&baleAudio37.get(g);
 cue.request=new AbortController();
 const decoded=warmed||fetch(cue.src,{signal:cue.request.signal}).then(r=>{
  if(!r.ok)throw Error('Guide unavailable');
  return r.arrayBuffer()
 }).then(bytes=>current()?ac.decodeAudioData(bytes):null);
 decoded.then(buffer=>{
  if(!current())return;
  if(!buffer){finish();return}
  whenReady(()=>{
   if(!allowed()){finish();return}
   if(ac.state!=='running'){native();return}
   try{
    const src=cue.source=ac.createBufferSource(),gain=cue.gain=ac.createGain();
    src.buffer=buffer;gain.gain.value=guideGain13();
    src.connect(gain);gain.connect(ac.destination);src.onended=finish;
    if(!start())return;
    src.start(0,cue.offset);taught24(cue)
   }catch{finish()}
  })
 }).catch(()=>whenReady(native))
}
let pending20=0,waitingStart25=false,countdown25=false,cancelOrigin11=null;
const waitBox11=$('preparing20');
function cancelStart20(){
 pending20++;waitingStart25=countdown25=false;cancelOrigin11=null;
 if(waitBox11.open)waitBox11.close();
 waitBox11.hidden=true;$('retryTrail11').onclick=null
}
function stopPendingRC(interrupted){
 if(!waitingStart25)return;
 const leave=cancelOrigin11;cancelStart20();
 if(leave){leave();return}
 // Only a new tap on this same screen can resume. Navigation drops the
 // extra countdown so the next farm or course won't inherit it.
 countdown25=interrupted;
 const status=$('firstPracticeRC'),play=$('quick22');
 if(runKind6==='practice'&&status&&play&&!$('modal').hidden){
  status.textContent=interrupted?'Practice didn’t start. Try again when you’re ready.':'Practice canceled. Try again or explore the farm.';
  play.textContent='Retry practice';
  // The app can be hidden when Safari interrupts the request.
  if(!document.hidden)play.focus({preventScroll:true});
  else document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&countdown25&&!waitingStart25&&play===$('quick22'))play.focus({preventScroll:true})
  },{once:true})
 }
}
$('cancelTrail24').onclick=()=>stopPendingRC(false);
waitBox11.oncancel=e=>{e.preventDefault();stopPendingRC(false)};
const originalModal=modal;modal=function(...args){cancelStart20();$('panel').classList.remove('results20');dismissCue13();$('panel').classList.remove('settings13');originalModal(...args);$('title').inert=true};
const originalHud=showHUD;showHUD=function(){dismissCue13();originalHud();$('title').inert=false};
const priority13={70:3,71:5,72:5,73:5,74:5,75:6,7:2,9:3,13:3,14:2,64:3,15:4,16:4,18:4,19:4,28:5,29:5,31:5,36:5,40:5,55:3,49:3,52:3,62:3};
// Guide text is part of the game. Optional recordings may arrive after a lesson starts.
const guideText25=Object.freeze({
 1:{"text": "Well, look who's here! Welcome to Frog's farm.", "duration": 3.99},
 2:{"text": "There you are! Ready for another adventure?", "duration": 3.92},
 4:{"text": "Choose a friend to race with you.", "duration": 3.86},
 7:{"text": "Tap again while you're in the air.", "duration": 4.16},
 8:{"text": "Those paw coins? Run right through 'em!", "duration": 3.27},
 9:{"text": "Here comes the hay. Up and over!", "duration": 3.67},
 13:{"text": "That mud will slow you down.", "duration": 3.18},
 14:{"text": "Give it a try!", "duration": 1.36},
 15:{"text": "Look there! A secret trail up ahead.", "duration": 3.86},
 16:{"text": "Look there! A secret trail up ahead.", "duration": 3.86},
 18:{"text": "You found it! Let's see where it leads.", "duration": 3.85},
 19:{"text": "You found it! Let's see where it leads.", "duration": 3.85},
 28:{"text": "That's your best run yet! Way to go!", "duration": 3.81},
 29:{"text": "You finished! That's great, and something to be proud of.", "duration": 3.72},
 31:{"text": "Almost had it! Let's give it another go.", "duration": 3.79},
 35:{"text": "One step, then another. You've got this.", "duration": 3.5},
 36:{"text": "You've earned another page of Frog's story!", "duration": 3.74},
 40:{"text": "Look at that! Your whole storybook is ready.", "duration": 3.6},
 49:{"text": "Head toward the barn for a challenge.", "duration": 3.5},
 52:{"text": "Let's see what LeBrooster has today.", "duration": 3.5},
 55:{"text": "Well, don't you look sharp!", "duration": 3.5},
 62:{"text": "Welcome to the storybook shed.", "duration": 3.5},
 63:{"text": "Those paw coins? Run right through 'em!", "duration": 3.27},
 64:{"text": "Up and over!", "duration": 1.59},
 70:{"text": "Well, there you are, Frog. Follow those little paw prints and let’s see where they lead.", "duration": 7.32},
 71:{"text": "They say Blaze is the fastest bunny around. Think you can keep up?", "duration": 6.27},
 72:{"text": "Listen closely. Somebody’s waiting down by the lily pads.", "duration": 5.02},
 73:{"text": "Sometimes the best way forward is one little step at a time.", "duration": 5.92},
 74:{"text": "That was a tough one. Take a breath, and give it another go.", "duration": 6.32},
 75:{"text": "Look how far you’ve come. One step, then another.", "duration": 5.3},
});
function say(n,once=false,replay=false,preview=false){
 const text=guideText25[n];
 if(!text||reading||document.hidden||window.story31?.active||(replay?state!=='paused':state==='paused'))return;
 const recording=window.farmVoice13?.[n===64?9:n];
 const cue={...text,src:recording?.src,offset:n===64?2.08:recording?.start||0,quick:n===64&&!replay,replay,preview};
 const rank=priority13[n]||1,now=performance.now();
 const farm=data(),lesson=({63:8,64:9,16:15,19:18})[n]||n;
 if(n===14){
  if(!replay&&!powerAllowed24())return;
  cue.text=skills[cast.indexOf(g.runner)].split(' · ')[0]+' is ready. Give it a try!'
 }
 if(cueOwner24!==farm){dismissCue13();nextCue=0;cueOwner24=farm}
 if(once&&farm.lessons24?.includes(lesson))return;
 const audible=cue.src&&unlocked&&!muted&&guideGain13()>0;
 if(!audible&&farm.captions13===false)return;
 if(!replay&&activeCue13&&(activeCue13.lesson===lesson||rank<=activeCue13.rank))return;
 if(!replay&&!preview&&!activeCue13&&now<nextCue&&rank<3)return;
 dismissCue13();
 if(state==='run'&&g)lastTip37.set(g,n);
 const keep=state==='over'&&farm.captions13!==false;
 activeCue13=Object.assign(cue,{rank,farm,lesson,once,keep});
 if(!replay&&!preview)nextCue=now+(rank>=3?4200:7300);
 captionPlace13();
 // Let a reward sting and the animal's call land before the first word.
 const delay=state==='over'||(n>=71&&n<=73)?880:0;
 if(!keep)captionTimer13=setTimeout(()=>{
  if(cue===activeCue13&&!cue.began)dismissCue13()
 },delay+Math.max(3000,Math.ceil((cue.duration+.42)*1000)));
 if(audible)speakGuide37(cue,delay)
}
const promptFeedback=feedback6;feedback6=function(msg,...args){
 promptFeedback(msg,...args);
 const table=[['Collect paw',8],['Hay ahead',9],['Tap again',7],['Power ready',14],['Lily pad',11],['Leaf pile',12],['Mud',13],['+1 heart restored',10]];
 let line=table.find(([prefix])=>msg.startsWith(prefix));if(line)say(line[1],true)
};
const originalSign=sign;sign=function(){let was=g?.fork;originalSign();if(!was&&g?.fork)say(v.forkAssist?16:15,true)};
let runSerial24=0;
const oldStart=start,oldEnd=end,oldExit=exitSide,oldEnter=enterSide,oldAdvance=advance;
start=function(previous07){
 if(document.hidden){cancelStart20();return}
 if(!ready)return;
 const resumeCountdown=countdown25;cancelStart20();clearTimeout(walkTimer);const before=pages(),money=wallet(),bonus=data().bonus;oldStart(previous07);nextCue=0;
 // An interrupted launch requires another tap. Give that tap the full resume countdown.
 if(resumeCountdown){g.wait=2.55;g.resume21=true}
 if((mode==='run'||runKind6==='practice')&&!g.again17)say(63,true);
 else if(mode==='step')say(35,true);
 g.runId24=window.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+(++runSerial24).toString(36)+'-'+Math.random().toString(36).slice(2);
 g.line24={};g.goal20=journey19().active;
 g.isFinale20=g.goal20?.id==='finish'&&g.runner===cast[3]&&mode==='cup';
 g.pages7=before;g.cleanBest7=0;g.claimDate7=date6();g.money7=money;g.bonus7=bonus;g.leaves7=[];g.high7=0;g.clean7=0;
 window.barn30?.begin();
 if(!data().ghost)g.ghost=null;
 if(runKind6==='practice')g.assisted=true;
 syncAudio()
};
// Apply changes to the ghost setting even when made at a mid-race pause.
window.silverVisible26=()=>data().ghost!==false;
const resumeGhost23=resume;
resume=function(){
 if(mode==='cup'&&g){
  g.ghost=data().ghost?ghostFor23(g.runner):null;
  if(!g.ghost){g.split20=null;g.splits20=null;g.chasing17=false;g.finalGap17=null}
 }
 resumeGhost23()
};
enterSide=function(id){oldEnter(id);syncAudio();if(rehearsal28)return;g.route24=true;say(data().claims['trail'+id]?19:18);awardOnce('trail'+id,15);persist6()};
exitSide=function(){let d=data(),id=g.side;d.stars[id]=Math.max(d.stars[id],g.sideLoot);if(g.sideLoot===8)awardOnce('stars'+id,25);oldExit();syncAudio();persist6()};
advance=function(){
 const clean=!g.hurt;
 if(mode==='run')releasePending23(true);
 oldAdvance();
 if(mode==='run')g.aimed24=g.route24=false;
 if(mode==='cup'){
   if(g.chapter%3===0){
    g.attemptInputs23=g.inputs20+g.dashes;
    commitRace20();if(g.chapter<12)persist6();
    if(g.chapter<12)feedback6(g.frequent24?'Wait for the Jump cue to bank coins.':'Checkpoint · '+(g.banked20||0)+' coins banked',g.frequent24?'neutral':'good',1.7)
   }
   recordSplit20()
 }
 syncAudio();if(clean&&(mode==='trial'||window.activePlay23())){g.clean7++;g.cleanBest7=Math.max(g.cleanBest7,g.clean7);if(mode==='run')data().clean19=Math.max(data().clean19||0,g.clean7*100);if(!g.done&&g.m<g.limit&&!(mode==='cup'&&g.chapter%3===0))spark(g.clean7>1?g.clean7+' clean sections':'Clean trail!')}else g.clean7=0;
};
function challengeHint23(rank){
 const rule=challengeRule24(mission),skill=challengeSkill24(rule,g);
 const coins=n=>n+' more paw coin'+(n===1?'':'s');
 if(rank===3)return 'Clean finish · '+skill.label(skill.got)+' · '+g.inputs20+' of '+rule.jumps+' jumps.';
 if(rank===1)return 'For silver, pick up '+coins(rule.silver-g.coins)+'.';
 if(rank===2){
  // State all remaining requirements, then give one useful adjustment.
  const left=[],more=rule.gold-g.coins,need=skill.need-skill.got;
  if(g.hits)left.push('no hits');
  if(more>0)left.push(coins(more));
  if(need>0)left.push(skill.label(need).replace(' ',' more '));
  if(g.inputs20>rule.jumps)left.push('at most '+rule.jumps+' jumps');
  const tip=g.hits?hitTip23():need>0?skill.tip:more>0?'Trace the whole coin arc.':'Save your jumps for the obstacles.';
  return 'For gold · '+left.join(' · ')+'.'+(tip?' '+tip:'')
 }
 if(!g.done)return hitTip23()||'Reach the ribbon with a heart left.';
 if(rule.powers===false&&g.dashes)return 'Save your strength. Jump over the hay.';
 if(mission===5||mission===13)return 'You brought home '+g.babies+' of '+(mission===5?5:6)+' ducklings. Stay low beside them.';
 if(mission===3||mission===12)return 'Bales '+g.pondClears20+'/'+(mission===3?2:1)+' · Pads '+g.pads+'/'+(mission===3?10:6)+'. '+(g.pondClears20<(mission===3?2:1)?'Jump as the hay comes close.':'Let the pads do the bouncing.');
 if(mission===14&&g.rails20<2)return 'Land on two rails. Jump just before the low fence.';
 if(mission===4)return 'Caught '+g.lights+' of 3 fireflies. Tap again in the air for the last one.';
 if(mission===15)return 'Picked '+g.carrots+' of 4 carrots. Jump again for each high carrot.';
 if(mission===9)return 'Jump twice for a carrot to bring back a heart.';
 if(mission===11&&g.leafCount<3)return 'Stay low through all three leaf piles.';
 if(mission===17&&g.starCount<5)return 'Let your paws land after each bale to find the stars.';
 if(mission===18&&g.coins<18)return 'Collect '+coins(18-g.coins)+' along the curve over the hay.';
 return hitTip23()||trials[mission][1]+'.'
}
// The only settlement path. Commit before the first frame of the celebration.
// Resuming, pagehide and the result buttons can only re-present this receipt.
window.settle24=function(){
 if(!g||g.settled24)return;
 if(rehearsal28){g.settled24=true;g.goalMet23=count(g.steps23||0)>=2;return}
 const kind=runKind6,d=data(),runner=idx(),ms=v.medals.slice();
 if(d.lastRun24?.id===g.runId24&&g.runId24)return;
 g.settled24=true;
 releasePending23(true);resolveRun24();
 if(!g.played23){if(kind==='relay')persist6();return}
 if(kind==='practice'&&g.goalMet23){d.intro=true;v.seen|=1;awardOnce('practice',20)}
 if(kind==='daily'&&g.goalMet23)awardOnce('daily'+g.claimDate7,20);
 if(mode==='cup'&&g.goalMet23){
  awardOnce('finish'+runner,25);
  if(g.isFinale20)d.finale20=true
 }
 for(let i=0;i<20;i++)for(let r=ms[i]+1;r<=v.medals[i];r++)awardOnce('medal'+i+'-'+r,5*r);
 for(let i=0;i<4;i++)if((p.master>>(3*i)&7)===7)awardOnce('master'+i,50);
 if(pages()===34)awardOnce('story',100);

 const rec=d.stats[runner]??={coins:0,chain:0,clean:0};
 g.high24=g.recap24.coins>rec.coins&&rec.coins>0;
 rec.coins=Math.max(rec.coins,g.recap24.coins);rec.chain=Math.max(rec.chain,g.high7);rec.clean=Math.max(rec.clean,g.cleanBest7);
 reconcile19();
 d.lastRun24={id:g.runId24,coins:g.recap24.coins,bonus:d.bonus-g.bonus7,pages:pages(),
  won:g.goalMet23,mode,runner,medal:mode==='trial'?trialRank20(mission,g):mode==='cup'?raceRank(g.runner,g.time):0};
 g.saved24=persist6()
};
end=function(){
 if(g.presented24)return;
 window.settle24();g.presented24=true;
 const kind=runKind6,d=data(),runner=idx(),before=g.pages7??pages(),high=g.high24;
 oldEnd();
 const panel=$('panel'),choices=panel.querySelector('.choices');
 panel.classList.add('results20');panel.scrollTop=0;
 syncAudio();if(!g.played23){receipt24(panel,choices);return}
 if(!g.done&&g.record9)sample(cast.indexOf(g.runner),1.05,'record');
 const n=pages(),earned=n>before,gift=d.welcome19?.[0];
 const start=n?levels[n-1]:0,goal=levels[n]||0;
 const bar=n>0&&n<34?'<progress aria-label="Coins toward page '+(n+1)+'" max="'+(goal-start)+'" value="'+Math.max(0,lifetime()-start)+'"></progress>':'<br>';
 const headline=earned?(n===34?'Your whole book is ready!':before+1===n?'You opened page '+n+'!':'You opened pages '+(before+1)+'–'+n+'!'):high?'New coin record!':n+' of 34 pages';
 const reward=make('div','reward7','<b>'+headline+'</b>'+bar+'<span>'+progress()+'</span><div></div>');
 function extra(label,fn,id=''){
  const el=make('button',id,label);el.className='wood';el.onclick=fn;reward.lastChild.append(el);return el
 }
 if(mode==='trial'&&!g.nonRanked){
  const rank=trialRank20(mission,g);
  choices.before(make('p','recap13',challengeHint23(rank)));
 }
 if(mode!=='step'){
  const hero=panel.querySelector(mode==='cup'?'.final':'.portrait');
  if(hero){
   const look=wear15(runner);
   hero.src=look?artPathRC('wardrobe16/'+look.id+'-thumb.webp'):avatar(g.runner);hero.alt=g.runner;
   if(mode==='cup')hero.className='winner17'
  }
 }
 choices.before(reward);
 if(earned){
  const cover=make('img','unlock8');bookThumbnail(cover,before+1);cover.alt='Page '+(before+1);reward.prepend(cover);paper();
  extra('Read page '+(before+1),()=>reader(before+1),'readNow23').classList.add('prize21')
 }
 if(kind!=='relay'){
  if(n===34)extra('Watch the story',movie);
  else if(!gift&&!earned&&mode!=='cup'&&mode!=='trial'){
   const look=next15();
   if(look)extra('Try '+look.name,()=>shop(look.id))
  }
  say(n===34&&earned?40:earned&&n===before+1?36:g.record9?28:g.goalMet23?29:runner===3?35:g.hits>=2?74:31,false);
  // Keep the result caption with the heading until the player leaves this page.
  // Keep the controls still under a tapping finger.
  if(activeCue13&&!caption13.hidden){
   clearTimeout(captionTimer13);
   panel.querySelector('#heading')?.after(caption13)
  }
 }
 const more=panel.querySelector('details.extras20');if(more)choices.before(more);
 receipt24(panel,choices)
};
// A result has a dedicated scrolling page and a fixed action row.
// Keep the real control nodes, including their original handlers and focus.
// Use the same rounded values as the scorekeeper. Matching a distance needs
// one more whole metre, and tying a race needs one more hundredth of a second.
function distanceGoal26(){
 const current=Math.floor(g.m),best=g.previousDistance23||0,prior=g.rematch07||0;
 const missing=best-current+1;
 const label=!best?'First Adventure':current>best?(current-best)+' m past your best':
  current===best?'Matched your best':'Your best · '+best+' m';
 const goal=missing<=0?'Beat '+current+' m':missing<=35?missing+' m to a new best!':
  'Try for '+(Math.floor(current/25)+1)*25+' m';
 const delta=current-prior;
 const result=!prior||prior===best?'':delta===0?'You matched your last run. ':
  Math.abs(delta)+' m '+(delta>0?'farther than':'short of')+' your last run. ';
 return {label,goal,note:result+(hitTip23()||'Trace a whole coin arc for 35 extra points.')}
}
function clockGoal26(){
 if(!g.best17)return 'First finish!';
 const delta=Math.round(g.time*100)-Math.round(g.best17*100);
 if(delta===0)return 'Tied your best!';
 const difference=(Math.abs(delta)/100).toFixed(2);
 return delta<0?'New best · '+difference+' s faster':difference+' s behind your best'
}
function highlights26(practice,rank){
 // A paw streak includes carrots and other pickups. Precision already
 // includes Perfect jumps. Highlight one count, never their sum.
 const line=make('span','good24'),many=(n,unit)=>n+' '+unit+(n===1?'':'s');
 const add=text=>line.append(make('span','',text));
 if(g.done&&!g.hits)add('Clean run!');
 else if(mode==='trial'&&rank>g.medal07)add('New medal!');
 if(g.perfect9){
  const perfect=g.perfect24===g.perfect9&&mode!=='cup';
  add(many(g.perfect9,perfect?'Perfect jump':'precision jump'))
 }else if(g.arcs9)add(many(g.arcs9,'full arc'));
 if(g.high7>=5)add('Paw streak of '+g.high7);
 if(!line.childElementCount)add(g.guards24?many(g.guards24,'hit')+' blocked':
  g.catches24?g.catches24+(g.catches24===1?' tongue catch':' tongue catches'):
  g.pads?many(g.pads,'lily pad bounce'):!practice&&g.clears20?many(g.clears20,'obstacle')+' cleared':
  'Every step counts.');
 return line
}
function goalCard07(rank,practice,tip,choices){
 const box=make('div','goal07');
 let label,goal,note=tip?.textContent,value,max,unit;
 const rematch=canRematch07(g);
 if(mode==='run'){
  ({label,goal,note}=distanceGoal26());
 }else if(practice){
  value=Math.min(3,g.clears20);max=3;unit='Bales cleared';
  label=value+' of 3 bales cleared';
  goal=value<3?'Try for '+(value+1)+' next time':g.inputs20>3?'Try one jump per bale':'Ready for Adventure!';
 }else if(mode==='cup'&&g.done){
  label=clockGoal26();
  if(rank===3){
   goal='Beat '+preciseTime17(Math.min(g.time,g.best17||Infinity))
  }else{
   const {cutoff,medal,missing,gap}=window.academy31.nextMedal(mode,idx(),g,rank);
   const needs=[];
   if(gap)needs.push('cut '+(gap/100).toFixed(2)+' s');
   if(missing){
    needs.push('land '+missing+' more precision jump'+(missing===1?'':'s'));
    max=goldJumps20;value=max-missing;unit='Precision jumps'
   }
   goal='For '+medal+', '+needs.join(' and ');
   note=g.retries?'Restarts added '+g.retries*5+' s.':missing?
    'Try to peak right over the bale.':'Aim to finish under '+preciseTime17(cutoff)+'.'
  }
 }else if(mode==='trial'&&rank&&rank<3){
  const {medal,needs}=window.academy31.nextMedal(mode,mission,g,rank);
  if(!needs.length)return;
  label='Optional · Aim for '+medal;
  ({goal,value,max,unit}=needs[0]);
  note=needs.slice(1).map(n=>n.goal).join(' · ')||(rank===2&&g.hits?hitTip23():'')
 }else return;
 const part=(tag,text)=>{const el=make(tag,'');el.textContent=text;box.append(el)};
 part('small',label);part('strong',goal);
 if(max){
  const bar=make('progress','');bar.max=max;bar.value=Math.min(max,value);
  bar.setAttribute('aria-label',unit);box.append(bar)
 }
 if(note)part('span',note);
 if(rematch){
  // Retry uses the identical course seed. Keep a new trail just one tap
  // away and preserve its original handler and the focus order of the footer.
  const previous=g,fresh=choices.querySelector('#replay');
  const again=make('button','rematch07','Same trail');
  again.className='primary';again.type='button';
  again.setAttribute('aria-label','Same trail · Beat '+Math.floor(previous.m)+' m');
  again.onclick=e=>{
   if(document.hidden||reading||!ready||!canRematch07(previous))return;
   phoneTiming06?.action('replay',e);click();start(previous)
  };
  fresh.className='wood';fresh.textContent='New trail';
  fresh.replaceWith(again);box.append(fresh)
 }
 return box
}
// The Challenge Barn has two independent goals: medals on different
// trails, then upgrading them. Prefer a visible chapter goal if the
// selected runner can attempt it. A rematch stays in the fixed footer.
function nextChallengeTrial(from,active){
 const suggested=active?.trial;
 if(!data().hide19&&active?.site===2&&suggested!==from&&trials[suggested]&&
   (active.runner<0||active.runner===idx())&&!v.medals[suggested])return suggested;
 for(let rank=0;rank<3;rank++)for(let step=1;step<trials.length;step++){
  const i=(from+step)%trials.length;
  if(v.medals[i]===rank)return i
 }
 return -1
}
function challengePathTrial(){
 const previous=g,from=mission,farm=slot6,n=trials.length;
 const next=nextChallengeTrial(from,journey19().active);
 const total=won(),gold=v.medals.filter(m=>m===3).length;
 const summary=total<n?total+' of '+n+' trails with medals':gold+' of '+n+' gold medals';
 if(next<0)return make('div','barnSummary','<strong>'+summary+'</strong><small>'+
  (gold===n?'Every trail is gold!':'One trail left. Replay this one to improve your medal.')+'</small>');
 const button=make('button','nextTrial21');
 button.type='button';
 const target=v.medals[next],title=trials[next][0];
 const action=target?'Try for '+medals[target+1]:'Bonus trail';
 button.innerHTML='<small>'+summary+'</small><strong>'+title+'</strong><span>'+action+'</span>';
 button.setAttribute('aria-label',action+' · Preview '+title+' · '+summary);
 button.onclick=()=>{
  if(document.hidden||state!=='over'||g!==previous||reading||slot6!==farm||mission!==from||
    mode!=='trial'||runKind6||profile.runner!==previous.runner)return;
  button.focus({preventScroll:true});click();detail(next)
 };
 return button
}
function receipt24(panel,choices){
 if(panel.nodeType!==1||!choices)return;
 const body=make('div','recapScroll24');
 body.tabIndex=0;body.setAttribute('aria-label','Run results');
 const summary=panel.querySelector('.v6Summary');
 if(!g.played23||runKind6==='relay'){
  for(const node of [...panel.children])if(node!==choices)body.append(node)
 }else{
  const runner=idx(),rank=mode==='trial'?trialRank20(mission,g):mode==='cup'?raceRank(g.runner,g.time):0;
  const practice=runKind6==='practice',trial=mode==='trial'&&!practice;
  const page=make('header','podium24'),look=wear15(runner);
  const portrait=make('img','smile24');portrait.alt='';
  portrait.src=look?artPathRC('wardrobe16/'+look.id+'-thumb.webp'):avatar(g.runner);
  portrait.onerror=()=>{portrait.onerror=null;portrait.src=avatar(g.runner)};
  const title=$('heading'),name=runnerName19(runner);
  const course=practice?'Practice':trial?(runKind6==='daily'?'Today · ':'')+trials[mission][0]:mode==='cup'?'Barnyard Race':mode==='step'?'One Step':'Adventure';
  const performance=mode==='cup'?preciseTime17(g.time):Math.floor(g.m)+' m';
  const lead=practice?['Over the hay, Frog!','Quick feet, Blaze!','What a hop!','One step. Then another.'][runner]:
    trial?rank?medals[rank]+' for '+name+'!':'So close, '+name+'!':
    mode==='cup'?medals[rank]+' · '+performance:mode==='step'?'One step. Then another.':g.record9&&g.previousDistance23?'New best · '+performance:performance+' with '+name;
  title.textContent=lead;
  const copy=make('div','verdict24','<small>'+course+'</small>');copy.append(title);
  copy.append(highlights26(practice,rank));page.append(portrait,copy);
  if((g.record9&&(mode==='cup'?g.best17:g.previousDistance23))||trial&&rank>g.medal07||g.done&&!g.hits){
   page.classList.add('celebrate26')
  }
  if(rank){page.dataset.tier=String(rank);const badge=make('span','medallion24',svg('cup'));badge.setAttribute('aria-hidden','true');page.append(badge)}
  body.append(page);
  const tip=panel.querySelector('#recap13')||panel.querySelector('.finish17 p')||panel.querySelector('.v6Summary + p');
  const goal=goalCard07(rank,practice,tip,choices);
  if(goal){body.append(goal);tip?.remove()}
  else if(tip&&!(trial&&rank===3)){tip.id='nextTip24';body.append(tip)}
  const result=data().lastRun24;
  const earnings=make('div','purse24');
  earnings.innerHTML=[['Trail coins',result.coins],['Bonus','+'+result.bonus],['Purse',wallet()]].map(([label,val],i)=>
    '<div><strong>'+(i===2?'<img alt="" src="coin.webp">':'')+val+'</strong><small>'+label+'</small></div>').join('');
  body.append(earnings);
  if(g.coins>result.coins)body.append(make('small','partial24','You kept '+result.coins+' of '+g.coins+' coins from the stretches you cleared.'));
  // The story footer promotes a new page after all awards are present.
  const reward=$('reward7');
  if($('readNow23'))body.append(reward);
  if(caption13.parentNode===panel&&!caption13.hidden)body.append(caption13);
  if(trial&&rank&&!runKind6&&!data().welcome19?.length)body.append(challengePathTrial());
  if(reward&&!body.contains(reward))body.append(reward);
  const stats=make('details','stats24','<summary>'+g.score+' points · '+g.hits+(g.hits===1?' hit':' hits')+' · Run details</summary>');
  if(trial&&rank===3&&tip)stats.append(tip);
  if(trial)stats.append(make('p','',g.pads?g.pads+' pad bounces · '+g.pondClears20+' bales cleared':trials[mission][1]));
  if(mode==='cup'){
   const finish=panel.querySelector('.finish17');
   if(finish){summary?.remove();finish.querySelector('.splits17')?.remove();stats.append(finish)}
  }
  if(runKind6==='daily'&&summary?.nextElementSibling)stats.append(summary.nextElementSibling);
  const detail=(n,label)=>n+' '+label+(n===1?'':'s');
  const precision=detail(g.perfect9||0,'precision jump')+(g.perfect24?' ('+g.perfect24+' Perfect)':'');
  stats.append(make('p','',detail(g.arcs9||0,'full arc')+' · '+precision+' · Best paw streak '+g.high7));
  for(const prize of panel.querySelectorAll('details.extras20'))if(prize.querySelector('.earned,.prize'))body.append(prize);
  body.append(stats);
  if(!reduced)portrait.animate?.([{transform:'translateY(6px) rotate(-5deg)'},{transform:'translateY(-5px) rotate(3deg)',offset:.5},{transform:'none'}],{duration:430,easing:'ease-out'})
 }
 if(phoneTiming06)body.append(make('details','phoneTiming06',phoneTiming06.report()));
 panel.replaceChildren(body,choices);body.scrollTop=0;
 const primary=$('podium24')?null:choices.querySelector('.primary');
 if(primary){
  if($('verdict24'))primary.setAttribute('aria-describedby','verdict24');
  primary.focus({preventScroll:true})
 }
}

// The trail uses a single looping source, separate from the score and effects.
// Render only the current habitat on entry. Its local noise generator never
// consumes a race, particle, or footstep random value.
function trailBuffer27(id,event){
 const bed=event==='bed',rate=16000;
 const audio=ac.createBuffer(1,rate*(bed?12:event==='perfect'?1:.5),rate);
 const wave=audio.getChannelData(0),len=wave.length,parts=[];
 // Limit individual render jobs so building the first soundscape cannot
 // monopolize a frame on a phone. All work is canceled on interruption.
 function part(n,fill){
  let cursor=0;
  parts.push(()=>{
   const at=cursor;cursor=Math.min(cursor+1024,n);
   fill(at,cursor);return cursor===n
  })
 }
 let seed=7411+id*903;
 function noise(){seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648}
 // Overlap swells across the loop boundary. Two one-pole filters separate
 // rustling leaves and water from the lower, sheltered rushing air.
 function brush(t,dur,level,cut,attack=.33){
  const at=Math.round(t*rate),n=Math.round(dur*rate);
  let hi=0,lo=0;
  part(n,(begin,end)=>{for(let j=begin;j<end;j++){
   const u=j/n,q=u<attack?u/attack:(1-u)/(1-attack);
   hi+=cut*(noise()-hi);lo+=.025*(hi-lo);
   wave[(at+j)%len]+=level*(hi-lo)*q*(2-q)
  }})
 }
 // Short gliding calls and impacts with a soft edge. Pulse controls the
 // throat trill of the frogs and the wing beat of the insects.
 function call(t,dur,level,from,to,attack=.008,pulse=0){
  const at=Math.round(t*rate),n=Math.round(dur*rate),rad=2*Math.PI/rate;
  let angle=0;
  part(n,(begin,end)=>{for(let j=begin;j<end;j++){
   const u=j/n,env=Math.min(1,j/(rate*attack))*(1-u);
   const beat=pulse ? .68+.32*Math.sin(rad*j*pulse) : 1;
   angle+=rad*(from+(to-from)*u);
   wave[(at+j)%len]+=level*env*env*beat*Math.sin(angle)
  }})
 }
 function drop(t,f,a){call(t,.095,a,f,f*1.85);call(t+.046,.15,a*.45,f*1.45,f*2.1)}
 function knock(t,f,a){brush(t,.057,a*.6,.64,.08);call(t,.14,a,f,f*.71,.002);call(t,.081,a*.52,f*2.3,f*1.8,.001)}
 function flash(t,f,a){call(t,.28,a,f,f*1.03);call(t+.022,.38,a*.38,f*2.17,f*2.11)}
 if(bed){
  const cut=[.42,.11,.19,.58,.24,.115][id];
  const level=[.094,.18,.13,.089,.086,.2][id];
  for(let j=0;j<4;j++)brush(j*3,5.6,level*(.98+.24*noise()),cut);
  if(id===0){
   // Lapping water, irregular air bubbles and an answering pair of frogs.
   for(let j=0;j<39;j++)drop(j*.3+.2*noise()+.23,715+400*noise(),.08+.034*noise());
   for(const t of [1.3,1.68,7.1,7.64,8.05]){
    const f=t<2?293:213;call(t,.36,.2,f*1.32,f,.052,31);call(t,.21,.09,f*2.5,f*2,.027,31)
   }
  }else if(id===1){
   // Tortoise's sheltered hollow. Each drip gets a short wall reflection.
   for(const t of [.46,2.11,2.39,5.2,8.25,9.31,9.97]){
    const f=545+135*noise();for(let j=0;j<4;j++)drop(t+j*.137,f,.17*(.47**j))
   }
   for(const t of [1.2,6.84]){brush(t,2.7,.16,.079);call(t+.3,1.35,.078,176,119,.46)}
  }else if(id===2){
   // Rafter strain, dry straw slipping, and a distant pair of pigeon coos.
   for(const t of [.42,3.6,8.48]){
    brush(t,.77,.14,.86,.12);knock(t+.15,224,.135);
    call(t+.17,.53,.123,465,319,.1,59);knock(t+.57,142,.12)
   }
   for(const t of [1.5,6.17,10.1]){call(t,.48,.145,481,362,.105);call(t+.39,.69,.13,361,325,.15)}
  }else if(id===3){
   // Bursts of crisp leaf litter and acorns skipping across the path.
   for(const t of [.5,2.3,5.4,6.5,9.12]){
    brush(t,1.66,.17,.21,.59);
    for(let j=0;j<16;j++)brush(t+j*.095+.09*noise()+.1,.038+.022*noise(),.135,.92,.24)
   }
   for(const t of [1.5,4.5,8.32]){knock(t,684,.12);knock(t+.13,553,.082);knock(t+.21,498,.052)}
  }else if(id===4){
   // Crickets trade short chirps across the clearing, with occasional glints.
   for(let j=0;j<17;j++){
    const t=.17+j*.67+.12*noise(),f=2670+370*noise();
    for(let k=0;k<(j%3?3:5);k++)call(t+k*.064,.059,.078,f,f*1.085,.018,72)
   }
   for(const t of [1.24,4.7,8.34,10.2])flash(t,1510+364*noise(),.058)
  }else{
   // Soft wind across open meadow. A distant owl and its fading echo.
   for(const t of [1.04,7.27])for(let j=0;j<2;j++){
    const a=j ? .054 : .2,f=t<2?421:364,start=t+.34*j;
    call(start,.64,a,f,f*.83,.12);call(start+.71,.86,a*.78,f*.78,f*.73,.11)
   }
   for(const t of [3.1,5.93,10.17])brush(t,2.12,.105,.41,.62)
  }
 }else if(event==='miss'){
  brush(0,.22,.082,.32,.08);call(0,.19,.074,288,144)
 }else{
  const ready=event==='ready',a=ready ? .112 : .154;
  if(id===0){brush(0,.2,a*.9,.65,.13);drop(.015,ready?450:806,a)}
  if(id===1){knock(0,ready?370:610,a);knock(.104,ready?326:549,a*.42)}
  if(id===2){knock(0,ready?202:415,a);brush(.014,.23,a,.82,.08)}
  if(id===3){brush(0,.27,a*1.35,.92,.17);brush(.07,.23,a,.32,.48);call(.04,.21,a*.5,317,802)}
  if(id===4){call(0,.18,a,ready?823:1421,ready?1540:2276,.013,38);call(.095,.17,a*.6,1246,1802)}
  if(id===5)flash(0,ready?829:1237,a);
  if(!ready)call(.039,.206,.102,758,1620);
  if(event==='perfect'){
   brush(.08,.61,.076,.48);
   for(let j=0;j<9;j++)call(.14+j*.051,.225,.044,1422+noise()*576,1680+noise()*600)
  }
 }
 let cursor=0;
 return deadline=>{
  while(cursor<parts.length){
   if(parts[cursor]())cursor++;
   if(performance.now()>=deadline)return null
  }
  return audio
 }
}
let bed27=null,bank27=null;
const accents27=new Set();
let job27=0;
function cancelRender27(){
 if(job27)cancelAnimationFrame(job27);
 job27=0
}
function prepareTrail27(id){
 if(job27)return;
 if(bank27?.id!==id)bank27={id};
 const bank=bank27;
 // Prepare action feedback first, even on phones with a slow first render.
 const queue=['ready','star','miss','perfect','bed'].filter(k=>!bank[k]&&(k==='bed'?data().amb:p.fx));
 if(!queue.length)return;
 let render;
 function frame(){
  job27=0;
  if(bank!==bank27||g?.side!==id||state!=='run'||document.hidden||muted||reading||window.pauseMenu23)return;
  const deadline=performance.now()+(g.transition?2.6:1.1);
  try{
   while(queue.length){
    const key=queue[0];
    if(key==='bed'?!data().amb:!p.fx){queue.shift();render=null;continue}
    render??=trailBuffer27(id,key);
    const result=render(deadline);if(!result)break;
    bank[key]=result;queue.shift();render=null;
    if(key==='bed')startBed27(id);
    if(performance.now()>=deadline)break
   }
   if(queue.length)job27=requestAnimationFrame(frame);
   else prepareTrail27(id) // Include any slider enabled while rendering.
  }catch{cancelRender27()}
 }
 job27=requestAnimationFrame(frame)
}
function stopTrail27(node,ended=false){
 if(!node)return;
 const {src,gain}=node;
 if(node===bed27)bed27=null;
 accents27.delete(node);src.onended=null;
 if(!ended)try{src.stop()}catch{}
 src.disconnect();gain.disconnect()
}
window.silenceTrail27=()=>{cancelRender27();stopTrail27(bed27);for(const node of accents27)stopTrail27(node)};
function playTrail27(id,event,level,index=0){
 const sample=bank27[event];
 const src=ac.createBufferSource(),gain=ac.createGain(),t=ac.currentTime;
 const node={src,gain,id};src.buffer=sample;
 if(event==='bed'){
  src.loop=true;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.24)
 }else{
  src.playbackRate.value=1+.013*((index%5)-2);gain.gain.value=level;
  src.onended=()=>stopTrail27(node,true)
 }
 src.connect(gain).connect(event==='bed'?ac.destination:effectsOut37());
 src.start(t);return node
}
window.trailSound27=(event,id,index)=>{
 if(!unlocked||!canSound11()||reading||state!=='run'||g?.side!==id||ac?.state!=='running')return;
 if(accents27.size>=5||!['ready','star','perfect','miss'].includes(event))return;
 if(bank27?.id!==id||!bank27[event]){
  if(event==='star'||event==='perfect')effect(820,1680,.19);
  return
 }
 try{accents27.add(playTrail27(id,event,p.fx/100,index))}catch{}
};
function startBed27(id){
 const level=data().amb*[.008,.011,.008,.0056,.0095,.008][id]*(guideSpeaking27 ? .16 : 1);
 if(!bed27)bed27=playTrail27(id,'bed',level);
 else bed27.gain.gain.setTargetAtTime(level,ac.currentTime,.045)
}
function syncTrail27(id,enabled){
 if(!enabled||id==null){window.silenceTrail27();return false}
 if((bed27&&bed27.id!==id)||bank27?.id!==id)window.silenceTrail27();
 if(!p.fx)for(const node of accents27)stopTrail27(node);
 if(!data().amb)stopTrail27(bed27);
 if(!p.fx&&!data().amb){cancelRender27();return true}
 if(!ac)unlock();
 if(!ac?.createBuffer||!ac.createBufferSource||ac.state==='closed')return false;
 try{
  prepareTrail27(id);
  if(data().amb&&bank27.bed)startBed27(id);
  return true
 }catch{stopTrail27(bed27);return false}
}
const ambient=new Audio();ambient.loop=true;
let ambientKey='',unlocked=false;
// Shared media and lesson dialogs own the soundscape only while visible.
// Do not toggle a preference, resume a paused run or replay a victory sting.
window.storyAudio31=opening=>{
 if(opening){dismissCue13();quietBarks20();silenceGame11();ambient.pause();return}
 if(document.hidden||reading||window.pauseMenu23||state==='paused')return;
 syncAudio();
 if(titleActive())titleMusic();
 else if(state==='run')scoreMusic()
};
let proximity8=1;function syncAudio(){
 if(window.story31?.active){ambient.pause();return}
 let zone=state==='home'?zones[focus]?.[2]:g?.zone;
 // Follow the actual scene, including shortcuts. Keep the final hill quiet
 // for the ribbon, cheers and guide instead of playing the duck crossing.
 let key=zone===6?'ducks':zone===7?'pig':[2,9].includes(zone)?'water':[1,4,5,8,10,11].includes(zone)?'leaves':'yard';
 if(document.hidden||reading||((state==='paused'||window.pauseMenu23)&&!activeCue13?.replay&&!activeCue13?.preview))dismissCue13();
 else if(activeCue13){
  if(muted||!guideGain13()){
   const cue=activeCue13;
   if(!cue.done){
    stopLine37(cue);
    if(!cue.keep&&cue.began){
     if(caption13.hidden)dismissCue13();
     else captionTimer13=setTimeout(()=>{if(activeCue13===cue)dismissCue13()},1600)
    }
   }
  }
  else if(activeCue13.source)ramp37(activeCue13.gain.gain,guideGain13(),.02);
  else if(activeCue13.clip)activeCue13.clip.volume=guideGain13()
 }
 const enabled=unlocked&&!document.hidden&&!muted&&!reading&&!window.pauseMenu23&&['home','run'].includes(state);
 if(syncTrail27(state==='run'?g?.side:null,enabled)||!enabled||!data().amb){ambient.pause();return}
 if(state==='home')key=window.weather30?.ambience?.(key)||key;
 if(key!==ambientKey){ambientKey=key;ambient.src='sounds/'+key+'.mp3'}
 const level=state==='home' ? proximity8 : zone===5 ? .42 : zone===10 ? .6 : 1;
 mediaLevel37(ambient,data().amb*.0025*level*(guideSpeaking27?.16:1),guideSpeaking27?.014:.13);if(ambient.paused)ambient.play().catch(()=>{})
}
for(const ev of ['pointerdown','keydown'])addEventListener(ev,()=>{unlocked=true;syncAudio();if(state==='home'&&!window.cover21?.started)say(extra6.runs?2:70,true)},{once:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(window.farmRestoring11)return;if(document.hidden){interruptBook11();persist6()}syncAudio()});
// Never leave a bark running under page narration or an interrupted session.
function quietBarks20(){window.cover21?.silenceBark?.();stopCall36()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)quietBarks20()});
const originalPause17=pause,originalSound17=soundState;
pause=function(){originalPause17();silenceGame11();quietBarks20();syncAudio()};
soundState=function(){
 originalSound17();if(muted||!p.fx)quietBarks20();
 if(reading){
  if(muted)interruptBook11();
  if($('movie7'))$('movie7').muted=muted||!data().narr;
  if($('play7'))status7()
 }
 syncAudio()
};
$('hold').onclick=pause;
let nextAmbient11=0;
const oldTitle=titleMusic;titleMusic=function(){if(!reading)oldTitle()};
let noise;
function prepareNoise06(){
 if(!canSound11()||ac?.state!=='running')return false;
 if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let ch=noise.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}
 return true
}
function rustle(duration,level,frequency,offset,wind=false){
 if(!prepareNoise06())return;
 const a=ac.createBufferSource(),f=ac.createBiquadFilter(),gain=ac.createGain(),t=ac.currentTime;
 const peak=level*p.fx/100;
 a.buffer=noise;f.type='bandpass';
 if(wind){
  // Shape the existing power cue rather than stacking another sample.
  f.Q.value=.64;f.frequency.setValueAtTime(430,t);
  f.frequency.exponentialRampToValueAtTime(2300,t+.126);
  f.frequency.exponentialRampToValueAtTime(550,t+duration);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(peak,t+.065);
  gain.gain.linearRampToValueAtTime(peak*.36,t+.25)
 }else{
  f.frequency.value=frequency;gain.gain.setValueAtTime(peak,t)
 }
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 a.connect(f).connect(gain).connect(effectsOut37());scheduleFX11(a);
 a.start(t,offset??Math.random()*.3,duration)
}
function paper(){rustle(.38,.13,2000);effect(470,620,.1,.02)}
const voice6=voice;voice=function(e,i=cast.indexOf(g?.runner||profile.runner),sample06){
 if(e==='coin'&&g){
   if(g.time-(g.lastCoin20??-1)<.085&&![4,9,19,29,49].includes(g.chain))return;
   g.lastCoin20=g.time
 }
 voice6(e,i,sample06?.pitch);if(e==='foot'||e==='land'){let z=state==='home'?zones[focus][2]:g?.zone??0,v=e==='land'?.08:.026;
  if(!sample06||sample06.offset!=null)rustle(z===4?.18:.07,v,[2,6,7].includes(z)?700:z===4?4000:1450,sample06?.offset);
  if(z===6||z===8)effect(210,113,.07,v);if(i===1)effect(330,180,.06,v*.6,'sine',.06)}
 if(e==='land'&&i===3)effect(118,55,.14,.049,'triangle');
 if(e==='land'&&i===2)effect(185,410,.085,.036);
 if(e==='hit'&&g)rustle(.19,.14,({hay:3400,log:2700,pool:760,crate:1150})[g.obstacle9]||1450);
 if(e==='power')rustle(.55,.1,650,undefined,i<2&&g?.boost>0);
 // Short upper attacks remain audible on small phone speakers.
 if(e==='foot'&&i===3)effect(580,310,.047,.021,'triangle');
 if(e==='foot'&&i===2)effect(490,710,.043,.017,'sine')
};
const streak6=streak;streak=function(o){streak6(o);if(g.chain===10)sample(cast.indexOf(g.runner),1,'streak');
 if(g.chain%50===0)sample(cast.indexOf(g.runner),1.05,'frenzy');
 if(!reduced&&$('paws').animate&&performance.now()-(g.coinPulse13||0)>140){g.coinPulse13=performance.now();$('paws').animate([{transform:'scale(1)'},{transform:'scale(1.075)'},{transform:'scale(1)'}],{duration:190,easing:'ease-out'})}g.high7=Math.max(g.chain,g.high7||0);};
const events6=events;events=function(o,x){let live=!o.dead;let stop=events6(o,x);
 if(live&&o.dead){if(o.kind==='pile'){if(g.side==null)rustle(.55,.34,3500);if(!reduced)for(let i=0;i<[15,20,11,7][idx()];i++)g.leaves7.push([g.time,rand(-130,210),rand(130,420),i])}
 else if(g.side==null&&(o.kind==='puddle'||o.kind==='pad')){rustle(.26,.22,930);effect(240,620,.11,.06)}
 else if(o.kind==='baby')effect(780,1370,.12,.046)}
 return stop
};
// Page audio and the film share the same timeline, including the dedications.
const narr=new Audio();narr.preload='none';let sourcePage=-1;
const shelf=make('section','read7');
shelf.hidden=true;document.body.append(shelf);
let current=0,flow=false,frame7=0,textMode=true,spread=false;
// Browser bars and ordinary resizes should neither refetch a denied page
// nor interrupt narration. Only a change in the displayed spread needs work.
let landscape11=innerWidth>innerHeight;
addEventListener('resize',()=>{
 const wide=innerWidth>innerHeight;
 if(wide===landscape11)return;
 landscape11=wide;
 if(reading&&spread&&$('paper7')&&loadState7!=='error')showPage(current)
});
// Watching the film never writes the page cursor or counts pages as read.
function saveBookmark23(){
 if(!reading||!$('paper7')||sourcePage!==current)return;
 const d=data(),t=narr.currentTime;
 d.pageSeconds23=Number.isFinite(t)&&t>0&&!narr.ended&&t<narr.duration-.25?Math.floor(t*10)/10:0;
 queue6()
}
// Millisecond offsets into Joshua's recording, shared with the film captions.
const dedication23=[
 [
  0,
  "A Dog Named Frog, by Joshua Allen Lanham."
 ],
 [
  4990,
  "To my niece Livia,"
 ],
 [
  6670,
  "Always remember, you can do anything you put your mind to,"
 ],
 [
  10120,
  "no matter what life throws your way."
 ],
 [
  12520,
  "We cannot wait to finally meet you."
 ],
 [
  15190,
  "To my fiancée Brooke,"
 ],
 [
  17470,
  "Thank you for standing by my side in all life’s endeavors."
 ],
 [
  21160,
  "Without your love, encouragement, and input,"
 ],
 [
  24240,
  "this story would still only be a draft in the notes section of my phone."
 ],
 [
  29110,
  "To our baby dog in real life, Sirius."
 ],
 [
  32180,
  "Sirius wanted to make sure I use this opportunity"
 ],
 [
  34910,
  "to acknowledge that his likeness served as the inspiration"
 ],
 [
  37800,
  "for this book’s protagonist, Frog."
 ],
 [
  41250,
  "Your mom and I love you, buddy."
 ]
];
function pageText23(){
 const el=$('caption7');if(!el||!reading)return;
 const ms=sourcePage===0?narr.currentTime*1000:0;
 const words=current>4?(activePage7?.text||''):current?cues7[current][2]:dedication23.findLast(line=>line[0]<=ms)?.[1]||dedication23[0][1];
 if(el.textContent!==words){el.textContent=words;el.scrollTop=0}
}
narr.addEventListener('timeupdate',pageText23);
narr.addEventListener('seeked',pageText23);

function lastPage(){const n=pages();return n===34?35:n}
let readerTurn7=0,activePage7=null,waiting7=null,loadState7='';
let bookInterruption11=0;
function interruptBook11(){
 ++bookInterruption11;waiting7=null;saveBookmark23();narr.pause();
 if($('play7'))status7();
 $('movie7')?.pause()
}
function stopBookLoads7(){
 ++readerTurn7;waiting7=null;activePage7=null;loadState7='';flow=false;
 sourcePage=-1;narr.onloadedmetadata=null;narr.onended=null;
 narr.pause();narr.removeAttribute('src');narr.load();
 const film=$('movie7');
 if(film){film.pause();film.removeAttribute('src');film.load()}
 window.FrogReader.release()
}
function earnedPage7(n){
 // Check both sides of the asynchronous request. A farm can change in the meantime.
 const owner=data(),ticket=readerTurn7;
 return Promise.resolve().then(()=>{
  if(ticket!==readerTurn7||n<5||n>lastPage()||owner!==data())throw Error('Page not available');
  return window.FrogReader.page(n)
 }).then(value=>{
  if(owner!==data()||n>lastPage()||!value?.image||!value.audio||!value.text)throw Error('Page not ready');
  return value
 })
}
function bookThumbnail(img,n){
 if(!img)return;
 img.src=pic(n);
 if(n<=4||n>lastPage())return;
 window.FrogReader.retain([n]);
 earnedPage7(n).then(page=>{if(img.isConnected!==false)img.src=page.image}).catch(()=>{})
}
function readerImages7(a,b,records,ticket){
 const host=$('paper7');
 const pg=i=>'<img class="'+(current===i?'current':'')+'" alt="'+(i===0?'Front cover':i===35?'Back cover':'Page '+i)+'"'+
   (i<=4?' src="'+pic(i)+'"':'')+'>';
 host.innerHTML=pg(a)+(b?pg(b):'');
 const imgs=host.querySelectorAll('img');
 for(let j=0;j<imgs.length;j++){
  const img=imgs[j],i=j?b:a;
  img.onerror=()=>{
   if(ticket!==readerTurn7||!reading)return;
   const retry=make('button','','Reload illustration');
   retry.onclick=e=>{e.stopPropagation();reloadPage11()};img.replaceWith(retry)
  };
  if(i===current)img.onload=()=>{if(ticket===readerTurn7&&reading)markRead7()};
  if(i>4)img.src=records.get(i).image
 }
}
function remotePages7(a,b,ticket){
 const owner=data(),which=current,host=$('paper7');
 const valid=()=>ticket===readerTurn7&&reading&&owner===data()&&current===which&&$('paper7')===host;
 loadState7='loading';
 host.innerHTML='<span role="status" style="align-self:center">Opening page '+which+'…</span>';
 host.setAttribute('aria-busy','true');status7();
 const ids=b?[a,b]:[a];
 Promise.all(ids.map(i=>earnedPage7(i))).then(values=>{
  if(!valid())return;
  const records=new Map(ids.map((n,i)=>[n,values[i]]));
  activePage7=records.get(which);loadState7='';
  readerImages7(a,b,records,ticket);host.setAttribute('aria-busy','false');
  pageText23();status7();
  const pending=waiting7;waiting7=null;
  if(pending&&document.hidden!==true)speak(pending.restart)
 }).catch(error=>{
  if(!valid())return;
  narr.pause();sourcePage=-1;activePage7=null;pageText23();
  loadState7='error';waiting7=null;flow=false;window.FrogReader.release();
  $('flow7').textContent='Read on';status7();host.setAttribute('aria-busy','false');
  host.innerHTML='<div style="align-self:center;text-align:center;padding:8px"><div role="status" style="margin-bottom:10px">'+
   (error.denied?'This page is unavailable for this farm here.':'Check your connection to open this page.')+'</div><button id="retryPage7">Try again</button></div>';
  $('retryPage7').onclick=e=>{e.stopPropagation();reloadPage11()}
 })
}
function reloadPage11(listen=false){
 interruptBook11();sourcePage=-1;activePage7=null;window.FrogReader.release();
 showPage(current);if(listen)speak(false)
}
function markRead7(){
 const d=data(),read=Math.max(d.read,Math.min(current,34));
 if(read!==d.read){d.read=read;queue6()}
}

function closeBook(){stopBookLoads7();$('app').inert=false;narr.pause();cancelAnimationFrame(frame7);$('movie7')?.pause();shelf.replaceChildren();shelf.hidden=true;reading=false;home()}
function showPage(n){

 const old=current,ticket=++readerTurn7;
 current=clamp(Number.isInteger(n)?n:0,0,lastPage());
 const d=data(),changed=d.page!==current;
 if(changed){d.pageSeconds23=0;d.page=current;queue6()}
 if(old!==current){activePage7=null;waiting7=null}
 const a=current>0&&current<35&&spread&&innerWidth>innerHeight?current-(current%2===0?1:0):current;
 const b=a>0&&a<34&&spread&&innerWidth>innerHeight&&a<lastPage()?a+1:0;
 window.FrogReader.retain([a,b,...(flow&&old===current?[current+1]:[])]);
 $('paper7').setAttribute('aria-busy','false');
 loadState7='';
 if(current>4)remotePages7(a,b,ticket);
 else{
  readerImages7(a,b,null,ticket);status7()
 }
 if(!reduced&&changed)$('paper7').animate?.([{opacity:.35,transform:'translateX(8px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});
 pageText23();
 $('caption7').hidden=!textMode;
 $('num7').textContent=current===35?'Back cover':current?'Page '+current+' / 34':'Front cover';
 $('prev7').disabled=!current;$('next7').disabled=current>=lastPage();$('goto7').value=current;
}
function status7(){
 const off=muted||data().narr===0;
 const locked=!!loadState7&&!activePage7;
 $('play7').disabled=locked;
 if(locked){
  const label=loadState7==='loading'?'Wait…':'Listen';
  $('play7').textContent=label;$('play7').setAttribute('aria-label',label);
  $('repeat7').disabled=$('flow7').disabled=true;return
 }
 $('play7').textContent=off?'Unmute':narr.paused?'Listen':'Pause';
 $('play7').setAttribute('aria-label',off?'Unmute and listen to this page':narr.paused?'Listen to this page':'Pause narration');
 $('repeat7').disabled=$('flow7').disabled=off
}
function speak(restart){
 if(document.hidden||!reading)return;
 if(!muted&&data().narr)unlock();
 if(current>4&&!activePage7){if(loadState7==='loading')waiting7={restart};return}
 if(muted||!data().narr){status7();return}
 if(sourcePage!==current||narr.error){
  sourcePage=current;narr.onloadedmetadata=null;
  narr.src=current>4?activePage7.audio:'story/'+current+'.mp3';
  const offset=data().pageSeconds23;
  if(!restart&&Number.isFinite(offset)&&offset>0){
   const wanted=current;
   const seek=()=>{if(sourcePage===wanted&&current===wanted&&offset<narr.duration)narr.currentTime=offset};
   if(current<=4&&offset<cues7[current][1]-cues7[current][0])narr.currentTime=offset;
   else if(current>4){if(narr.readyState>=1)seek();else narr.onloadedmetadata=()=>{narr.onloadedmetadata=null;seek()}}
  }
 }
 if(restart||narr.ended){narr.onloadedmetadata=null;narr.currentTime=0}
 narr.muted=muted;mediaLevel37(narr,data().narr/100);
 const started=current,voice=narr.src;
 narr.play().then(()=>{if($('play7'))status7()}).catch(e=>{
  if(!reading||!$('play7')||current!==started||voice!==narr.src||e.name==='AbortError')return;
  flow=false;waiting7=null;$('flow7').textContent='Read on';status7();
  if(e.name!=='NotAllowedError'){
   $('play7').textContent='Retry audio';$('play7').setAttribute('aria-label','Retry narration')
  }
 });
 // Stay one page ahead for continuous narration without fetching a locked page.
 if(flow&&started>=4&&started<lastPage())earnedPage7(started+1).catch(()=>{})
}
function enterBook23(){
 stopBookLoads7();silenceGame11();
 dismissCue13();reading=true;quietBarks20();$('app').inert=true;state='reading';music.pause();ambient.pause();$('author').pause();$('modal').hidden=true;$('title').hidden=true;shelf.hidden=false
}
function reader(n=data().page){
 enterBook23();
 shelf.innerHTML='<header><button id="leave7">‹ Farm</button><b id="num7"></b><select aria-label="Go to page" id="goto7">'+Array.from({length:lastPage()+1},(_,i)=>'<option value="'+i+'">'+(i===35?'Back cover':i?'Page '+i:'Cover')+'</option>').join('')+'</select><button id="big7" aria-label="Toggle page captions">CC</button><button id="spread7">Spread</button></header><div id="paper7"></div><p id="caption7"></p><footer><button id="prev7" aria-label="Previous page">‹</button><button id="play7">Listen</button><button id="repeat7">Replay</button><button id="flow7">Read on</button><button id="next7" aria-label="Next page">›</button></footer>';
 flow=false;sourcePage=-1;textMode=data().captions13!==false;showPage(n);status7();$('leave7').onclick=closeBook;
 function turn(i){narr.pause();sourcePage=-1;waiting7=null;paper();showPage(i);status7();if(flow)speak(true)}
 $('prev7').onclick=()=>turn(current-1);$('next7').onclick=()=>turn(current+1);$('goto7').onchange=e=>turn(+e.target.value);
 $('big7').setAttribute('aria-pressed',textMode);$('big7').onclick=()=>{textMode=!textMode;$('big7').setAttribute('aria-pressed',textMode);$('caption7').hidden=!textMode};
 $('spread7').onclick=()=>{spread=!spread;showPage(current);$('spread7').setAttribute('aria-pressed',spread)};
 $('play7').onclick=()=>{
  if(muted)mute();
  if(!data().narr){data().narr=95;queue6()}
  if(sourcePage===current&&narr.error&&current>4){reloadPage11(true);return}
  if(narr.paused)speak(false);else{narr.pause();saveBookmark23();status7()}
 };
 $('repeat7').onclick=()=>speak(true);$('flow7').onclick=()=>{flow=!flow;$('flow7').textContent=flow?'Auto ✓':'Read on';if(flow)speak(false)};
 narr.onended=()=>{if(document.hidden===true||!reading||!$('play7')||sourcePage!==current||!narr.ended)return;data().pageSeconds23=0;queue6();if((flow||current===34)&&current<lastPage()){sourcePage=-1;showPage(current+1);speak(true)}else{flow=false;$('flow7').textContent='Read on';status7()}};$('play7').focus()
}

function movie(){
 if(pages()<34)return;
 setBookOrigin23();enterBook23();shelf.classList.remove('quiet21');shelf.onpointerdown=shelf.onkeydown=null;
 const owner=data();
 function open(){
  const ticket=++readerTurn7,interruption=bookInterruption11;
  shelf.innerHTML='<header><button id="leave7">‹ Back</button>Storytime with Joshua A. Lanham</header><div id="filmStatus7" style="text-align:center;margin:auto"><div role="status">Opening your movie…</div><div id="filmProgress7" role="progressbar" aria-label="Movie download" hidden></div></div><video hidden id="movie7" controls playsinline preload="metadata"><track kind="captions" label="English" srclang="en"></video>';
  const video=$('movie7'),status=$('filmStatus7'),progress=$('filmProgress7');
  const valid=()=>reading&&ticket===readerTurn7&&owner===data()&&pages()===34&&$('movie7')===video;
  function showProgress(percent){
   if(!valid()||progress.getAttribute('aria-valuenow')===String(percent))return;
   progress.hidden=false;progress.setAttribute('aria-valuenow',percent);progress.textContent=percent+'%'
  }
  $('leave7').onclick=closeBook;$('leave7').focus();
  const failed=(error={})=>{
   if(!valid())return;
   ++readerTurn7;video.pause();window.FrogReader.release();
   video.hidden=true;status.hidden=false;status.innerHTML='<p role="alert">'+
    (error.denied?'The movie is unavailable for this farm here.':'Check your connection to watch the movie.')+'</p><button id="retryMovie7">Try again</button>';
   $('retryMovie7').onclick=open
  };
  Promise.resolve().then(()=>window.FrogReader.movie(showProgress)).then(film=>{
   if(!valid())return;
   if(!film?.video||!film.captions)return failed();
   const captions=data().readCaptions14??data().captions13??true;
   video.onerror=failed;
   video.muted=muted||!data().narr;video.volume=data().narr/100;
   const track=video.querySelector('track');
   track.onerror=failed;track.default=captions;track.src=film.captions;
   video.src=film.video;
   if(video.textTracks?.length)video.textTracks[0].mode=captions?'showing':'disabled';
   status.hidden=true;video.hidden=false;
   if(!document.hidden&&bookInterruption11===interruption)video.play().catch(()=>{})
  }).catch(failed)
 }
 open()
}

async function download24(button,label,files,open,bytes){
 if(button.disabled)return;
 button.disabled=true;button.textContent='Checking files…';
 try{
  const cache=await open(),missing=[];
  const valid=(r,f)=>{
   if(!r||r.status!==200||r.redirected||/no-store|no-cache|must-revalidate/i.test(r.headers.get('cache-control')||''))return false;
   const type=(r.headers.get('content-type')||'').toLowerCase();
   return type.startsWith(f.endsWith('.webp')?'image/':f.endsWith('.mp3')?'audio/':f.endsWith('.mp4')?'video/':'text/vtt')
  };
  // Read the cache first. A fully downloaded collection needs no free space.
  for(const [i,f] of files.entries())if(!valid(await cache.match(f),f))missing.push(i);
  if(bytes&&missing.length&&navigator.storage?.estimate){
   const need=missing.reduce((sum,i)=>sum+bytes[i],0);
   let available;
   try{const {quota,usage}=await navigator.storage.estimate();available=quota-usage}catch{}
   if(Number.isFinite(available)&&available<need){
    button.disabled=false;button.textContent='Free '+Math.ceil((need-available)/1048576)+' MB and retry';return
   }
  }
  for(const [n,i] of missing.entries()){
   const f=files[i];button.textContent='Saving '+(n+1)+' / '+missing.length;
   const r=await fetch(artPathRC(f),{credentials:'same-origin',redirect:'error',signal:globalThis.AbortSignal?.timeout?.(45000)});
   if(!valid(r,f))throw Error('Invalid download');
   // The active worker may already have cached the response.
   if(!valid(await cache.match(f),f))await cache.put(f,r);
   if(!valid(await cache.match(f),f))throw Error('Download not retained')
  }
  button.textContent=label+' saved on this device'
 }catch{
  button.textContent='Retry download';button.disabled=false;
  button.title='Check your connection and device storage. Saved files can be reused.'
 }
}
function mediaWorkerRC(){
 // Some embedded browsers expose these properties but throw on access.
 try{return !window.onlineOnlyRC&&window.caches&&navigator.serviceWorker?.controller}catch{return null}
}
function showDownloads24(){
 const el=$('downloads24'),worker=mediaWorkerRC();
 if(!el)return;
 if(!worker){el.textContent='Pages and outfits load online. You can still save a farm backup.';return}
 if(typeof MessageChannel==='undefined')return;
 const channel=new MessageChannel(),port=channel.port1;
 const timeout=setTimeout(()=>port.close(),2500);
 port.onmessage=e=>{
  clearTimeout(timeout);port.close();
  const {core,book,looks}=e.data;
  el.textContent='Files on this device · Game '+core+' · Opening pages '+book+' · Wardrobe '+looks
 };
 try{worker.postMessage('farm-files-24',[channel.port2])}catch{port.close()}
}
function library(){
 const n=pages(),d=data(),pos=clamp(d.page,0,lastPage());
 page('Storybook Shed','<div class="volume7" style="--stack19:'+Math.ceil(n/4)+'px"><img id="bookmark7" src="'+pic(pos)+'" alt="Bookmark"><div><b>'+(n===34?'Your storybook is complete!':'A Dog Named Frog')+'</b><p>Read by Joshua A. Lanham</p><p>'+n+' of 34 pages · '+lifetime()+' lifetime coins</p><progress aria-label="Pages earned" max="34" value="'+n+'"></progress><p>'+progress()+'</p></div></div><p class="note">Swipe to turn pages. Use Read on for continuous narration. Keep an internet connection for later pages and the movie.</p>',[homeB,['gallery7','Art collection','wood',()=>book()],button('readBtn',pos===35?'Back cover':pos?'Resume · p. '+pos:'Open book',()=>reader(pos)),...(n>d.read?[button('new7','Read page '+(d.read+1),()=>reader(d.read+1))]:[]),...(n===34?[button('watch7','Watch movie',movie)]:[])]);
 if(pos>4)bookThumbnail($('bookmark7'),pos)
}
// Articulated cutouts from the book. Coordinates are local pivots on each original plate.
const pieceNames11=['frog','blaze'].map((name,i)=>Array.from({length:i?5:8},(_,k)=>'parts/'+name+(k||'-clean')+'.webp'));
const pieces=pieceNames11.map(set=>set.map(src=>imageEntry11(src).im));
// The current rigs move each look with its body. The extra Green Frog
// wardrobe plates belonged to the retired three-image animation.
const outfitPath11=item=>'wardrobe16/'+item.id+'-0.webp';
function runnerFiles11(k,item){
 return [artSource11(runnerPlatesRC[k]),...(pieceNames11[k]||[]),...(item?[outfitPath11(item)]:[])]
}
function loadRunner11(k,item){
 return Promise.all(runnerFiles11(k,item).map(src=>loadImage11(src,3)))
}
const dogPivots=[[56,104],[141,71],[245,103]];
// The same fitted overlay is used in the store, runner selection and on the trail.
function outfit(c,k,w,h,item,t=0){
 if(!item||item.character!==k)return;
 const im=image(outfitPath11(item));
 if(!im.complete||!im.naturalWidth)return;
 const shellY=k===3?[0,-3,-6,-3,0,-2,-4,-2][t&7]*h/240:0;
 c.drawImage(im,-w/2,-h+shellY,w,h)
}
// Frog's running rig. World units, +x forward, +y down. Each track is
// relative to its OWN footfall. Stance runs from 0 to 0.18 of a stride.
// The game keeps its original simulation clock, recovery and input model.
const stride27=190,stance27=.18,TAU27=2*Math.PI,landings=new WeakMap();
const gaitKeys=[
 // phase, ribcage lift, pitch around the spine
 [0,0,-.07],[.085,-4.6,-.099],[.15,-5.5,-.109],[.225,-2.8,-.087],
 [.32,3.2,-.049],[.395,5.1,-.004],[.47,2,.049],[.55,-3,.08],
 [.626,-4.75,.087],[.72,-1.5,.052],[.825,3,.01],[.90,3.5,-.028]
];
function gaitKey(a,p,col){
 p-=Math.floor(p);
 const n=a.length,i=a.findIndex((r,i)=>i+1===n||a[i+1][0]>p);
 const l=a[(i+n-1)%n],q=a[i],r=a[(i+1)%n],s=a[(i+2)%n];
 const x=q[0],y=r[0]+(i===n-1?1:0),u=(p-x)/(y-x);
 const m=(r[col]-l[col])*(y-x)/(y-l[0]+(i===0?1:0));
 const v=(s[col]-q[col])*(y-x)/(s[0]+(i>=n-2?1:0)-x);
 return q[col]+u*(m+u*(3*(r[col]-q[col])-2*m-v+u*(2*(q[col]-r[col])+m+v)))
}
function boundLift04(t){return gaitKey(gaitKeys,t/TAU27,1)}
function gaitPitch(t){return gaitKey(gaitKeys,t/TAU27,2)}
function gaitEase(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
// A stopped paw travels with the soil. Body weight passes over it before
// the metatarsal rolls away. Swing keys describe reach, clearance, ankle
// angle from vertical, and roll of the painted toe pad, in radians.
const hind27=[
 [0,17.1,0,.59,0],[.05,7.6,0,.53,0],[.13,-7.6,0,.36,0],[.18,-17.1,0,.23,0],
 [.235,-27,4,-.08,.19],[.335,-40,17,-.59,.48],[.43,-47,31,-.89,.72],
 [.506,-44,35,-.68,.74],[.61,-31,32,.14,.67],[.695,-12,28,.66,.41],
 [.78,8,23,.86,.15],[.87,21,14,.94,-.09],[.94,24,4,.78,-.12],[.975,21.85,.74,.65,-.04]
];
const fore27=[
 [0,17.1,0,.38,0],[.05,7.6,0,.21,0],[.13,-7.6,0,-.10,0],[.18,-17.1,0,-.22,0],
 [.24,-24,3,-.21,.35],[.32,-24,9,-.03,.76],[.405,-15,14,.08,.8],
 [.525,4,16,.51,.67],[.61,22,19,.78,.31],[.718,36,22,1.04,-.05],
 [.80,39,21,.90,-.16],[.88,34,13,.73,-.12],[.953,25.7,2.7,.51,-.06],[.98,20.9,.52,.42,0]
];
// Fore near, fore far, hind near, hind far. Projected depth keeps both
// tracks readable in the original three-quarter view. No translating roots.
const limbs27=[
 // x,y at socket, contact centre, plane, phase, proximal, distal, ankle, sole
 [-14,-54, 0,0,.47,24.5,24,13,10.8],
 [ 14,-58,28,-10,.54,23.5,22.5,13.8,9.5],
 [-42,-73,-48,-6,0,25.5,24.5,16.8,8.15],
 [-23,-74,-23,-15,.073,23,22,15.6,7.4]
];
function dogPose27(t,air=0,airPitch=0){
 const p=t/TAU27,fly=gaitEase(air/82),up=clamp(airPitch,-1,1),float=1-gaitEase(Math.abs(up));
 const lift=boundLift04(t)*(1-fly);
 const pitch=gaitPitch(t)*(1-fly)-clamp(airPitch*740*.000155,-.27,.28)*fly;
 const co=Math.cos(pitch),si=Math.sin(pitch);
 const joints=[];
 for(let j=0;j<4;j++){
  const [hx,hy,middle,floor,phase,l1,l2,pad,sole]=limbs27[j];
  const rear=j>=2,far=j%2===1,keys=rear?hind27:fore27;
  const u=p-phase-Math.floor(p-phase),stance=u<=stance27;
  const x=hx*co-(hy+68)*si,y=-68+hx*si+(hy+68)*co-lift;
  const shift=stance?stride27*(.09-u):gaitKey(keys,u,1);
  const h=stance?0:Math.max(0,gaitKey(keys,u,2));
  let roll=stance?0:gaitKey(keys,u,4),ankle=gaitKey(keys,u,3);
  const swing=gaitEase((u-.18)/.20)*gaitEase((1-u)/.20);
  let tx=middle+shift*(1-(far&&rear?.15:far?.025:0)*swing);
  let ty=floor-h*(rear?(far?.52:.84):far?1.02:.76);
  if(!far&&!rear)ty-=2.5*gaitEase((u-.29)/.17)*gaitEase((.66-u)/.17);
  if(j===0)tx+=8.5*gaitEase((u-.30)/.17)*gaitEase((.695-u)/.162);
  if(j===1)tx+=6*gaitEase((u-.27)/.16)*gaitEase((.685-u)/.16);
  if(far&&rear){
   tx+=5*swing+6*gaitEase((u-.49)/.135)*gaitEase((.82-u)/.18)-7*gaitEase((u-.72)/.155)*gaitEase((.99-u)/.105);
   ty+=6*gaitEase((u-.49)/.16)*gaitEase((.90-u)/.18)
  }
  if(fly){
   const ax=rear?(far?-46:-76)+float*20-up*12:(far?63:28)-float*20+up*8;
   const ay=floor-(rear?21-6*up:14+up*10)-float*(rear?5:1);
   tx+=(ax-tx)*fly;ty+=(ay-ty)*fly;
   roll+=((rear?.46:.02)+float*.27-roll)*fly;
   ankle+=((rear?-.36:.54)+float*(rear?.81:-.35)-ankle)*fly
  }
  // Solve in the limb's plane. Preserve both bone lengths even at the
  // limit of extension. Turn the hock into line as the leg straightens.
  let wx=tx-Math.sin(ankle)*pad,wy=ty-sole-Math.cos(ankle)*pad;
  const reach=l1+l2-.24;
  let dx=wx-x,dy=wy-y,r=Math.hypot(dx,dy);
  if(r>reach){
   const vx=tx-x,vy=ty-sole-y,mag=Math.hypot(vx,vy);
   const angle=Math.atan2(vx,vy);
   const max=Math.acos(clamp((mag*mag+pad*pad-reach*reach)/(2*pad*mag),-1,1));
   ankle=clamp(ankle,angle-max,angle+max);
   wx=tx-Math.sin(ankle)*pad;wy=ty-sole-Math.cos(ankle)*pad;
   dx=wx-x;dy=wy-y;r=Math.hypot(dx,dy);
   if(r>reach){wx=x+dx*reach/r;wy=y+dy*reach/r;tx+=wx-x-dx;ty+=wy-y-dy;dx=wx-x;dy=wy-y;r=reach}
  }
  const along=(r*r+l1*l1-l2*l2)/(2*r);
  // Turn the folded limb toward the viewer. The lateral depth
  // component foreshortens its outline without shortening the bones.
  const bend=Math.sqrt(Math.max(0,l1*l1-along*along));
  const swivel=rear?.52+.26*gaitEase((r-12)/23):.19+.39*gaitEase((r-14)/27);
  const normal=(rear?1:-1)*swivel*bend;
  const depth=Math.sqrt(Math.max(0,bend*bend-normal*normal));
  const kx=x+(dx*along+dy*normal)/r,ky=y+(dy*along-dx*normal)/r;
  joints.push({x,y,depth,kx,ky,wx,wy,tx,ty,sole,roll,ankle,stance:stance&&!fly,u})
 }
 return {lift,pitch,joints}
}
function toeShade(c,t){
 for(const [,,middle,floor,phase] of limbs27){
  const d=t/TAU27-phase-.09,delta=d-Math.round(d);
  const shade=.52*gaitEase((.135-Math.abs(delta))/.055);
  if(!shade)continue;
  c.save();c.translate(middle-stride27*delta,floor+.7);c.scale(phase<.3?14:18,3.15);
  const grad=c.createRadialGradient(0,0,.08,0,0,1);
  grad.addColorStop(0,'rgba(67,29,7,'+shade+')');grad.addColorStop(1,'rgba(67,29,7,0)');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
 }
}
// The fur is sampled from the original black coat. Each bone has a
// tapered volume; overlapping rounded ends pivot inside the same joint.
// Light falls across the limb; the distant pair stays in shadow.
function bone27(c,ax,ay,bx,by,r,s,far,fade=false){
 const x=bx-ax,y=by-ay,len=Math.hypot(x,y);
 if(len<.01)return;
 c.save();c.transform(y/len,-x/len,x/len,y/len,ax,ay);
 const tone=c.createLinearGradient(-r,0,r,0);
 tone.addColorStop(0,far?'#21150f':'#291c15');
 tone.addColorStop(.35,far?'#2c1d16':'#372923');
 tone.addColorStop(.74,far?'#33241c':'#42332a');
 tone.addColorStop(1,far?'#21150e':'#33251f');
 c.beginPath();c.arc(0,0,r,Math.PI,TAU27);
 c.bezierCurveTo(r,len*.38,s,len*.75,s,len);
 c.arc(0,len,s,0,Math.PI);
 c.bezierCurveTo(-s,len*.68,-r,len*.36,-r,0);c.closePath();
 c.fillStyle=tone;c.fill();c.clip();
 c.globalAlpha=far?.17:.40;
 c.drawImage(pieces[0][0],112,232,84,95,-r,-r,2*r,len+s+r);
 if(fade){
  c.globalAlpha=1;const mix=c.createLinearGradient(0,-r,0,len);
  mix.addColorStop(0,'#473a31');mix.addColorStop(.76,'#3e302800');
  c.fillStyle=mix;c.fillRect(-r,-r,2*r,len+s+r)
 }
 c.restore()
}
// The four toe paintings remain separate. Use their original light,
// linework and pads, with the block of leg above each wrist masked away.
const pads27=[
 // source centre, lowest sole, width, visible height, destination width
 [152.8,322.1,71,49,27.5],[252.2,280.5,68,42,25.5],
 [27.7,220.9,41,33,21.1],[73.3,257.7,37,34,18.7]
];
function paw27(c,j,a){
 const [mid,bottom,w,h,width]=pads27[j],rear=j>1,far=j%2===1;
 const ox=a.tx,oy=a.ty-a.sole,im=pieces[0][4+j];
 // Paw rolls around its centre after leaving support, not about the hip.
 c.save();c.translate(ox,oy);c.rotate(a.roll);
 const ht=a.sole*2;
 c.beginPath();c.moveTo(-width*.5,-ht*.12);
 c.bezierCurveTo(-width*.48,-ht*.67,width*.23,-ht*.7,width*.36,-ht*.24);
 c.lineTo(width*.51,-ht*.14);c.lineTo(width*.51,ht*.51);
 c.lineTo(-width*.51,ht*.51);c.closePath();c.clip();
 c.drawImage(im,(mid-w/2)*595/298,(bottom-h)*2,w*595/298,h*2,-width*.5,-a.sole,width,ht);
 c.restore()
}
function leg27(c,a,j){
 const rear=j>=2,far=j%2===1,sz=far?.91:1,base=rear?8.1:9.5;
 const heel=a.tx-(rear?1.6:2.3)*sz,arch=a.ty-a.sole-1.2;
 // Underpainting rounds the narrow wrist before the toe artwork overlaps.
 bone27(c,a.wx,a.wy,heel,arch,sz*base*.82,sz*base,far);
 c.save();c.translate(a.tx,a.ty-a.sole);c.rotate(a.roll);
 c.fillStyle=far?j===3?'#b45b08':'#c46604':'#d97204';
 c.beginPath();c.ellipse(-1,-.4,(rear?8.4:10.8)*sz,a.sole*.88,0,0,TAU27);c.fill();c.restore();
 paw27(c,j,a);
 bone27(c,a.kx,a.ky,a.wx,a.wy,sz*10,sz*base*(rear?.77:.84),far);
 bone27(c,a.x,a.y,a.kx,a.ky,sz*(rear?17:12.8),sz*(rear?11.5:10.3),far,rear&&!far)
}
function dog27(c,w,h,t,air,item,airPitch){
 const a=dogPose27(t,air,airPitch),p=a.joints;
 c.save();c.scale(w/(137*.969),h/137);c.translate(0,a.lift);
 function trunk(){
  c.save();c.translate(0,-68-a.lift);c.rotate(a.pitch);c.translate(0,68)
 }
 const fly=gaitEase(air/82);
 function accessory(j,turn){
  const [x,y]=dogPivots[j-1],im=pieces[0][j];
  c.save();c.translate(x,y);c.rotate(turn);
  c.drawImage(im,-x,-y,298,323);c.restore()
 }
 // Separate the rump from the old illustration's immobile upper thigh.
 // The tail root, both ears, head markings, collar and clothes remain
 // in one coordinate system, pivoting about the spine.
 leg27(c,p[3],3);leg27(c,p[1],1);leg27(c,p[2],2);leg27(c,p[0],0);
 trunk();c.translate(-.969*137/2,-137);c.scale(.969*137/298,137/323);
 const wave=Math.cos(t+.12)*(1-fly)+clamp(airPitch,-.8,.8)*fly;
 accessory(1,.23*wave);
 accessory(2,.089*wave+.021*Math.sin(2*t)*(1-fly));
 accessory(3,-.107*(Math.sin(t-.24)*(1-fly)+airPitch*fly));
 c.save();c.beginPath();c.moveTo(70,0);c.lineTo(298,0);c.lineTo(298,176);
 c.lineTo(227,203);c.quadraticCurveTo(211,226,183,230);
 c.lineTo(167,230);c.quadraticCurveTo(146,239,116,225);
 c.lineTo(79,216);c.lineTo(50,177);c.quadraticCurveTo(14,135,47,101);
 c.lineTo(70,0);c.closePath();c.clip();c.drawImage(pieces[0][0],0,0,298,323);c.restore();c.restore();
 trunk();outfit(c,0,137*.969,137,item);c.restore();c.restore()
}
// Blaze runs in short pairs of contacts. A single weight transfer goes
// from the forefeet to both hind feet. There is no second upstroke.
// Positions are in track units, with the near paw's tread at y=0.
const blazeStride=212,blazeState=new WeakMap();
const blazeSpine=[
 // phase, shoulder girdle height, body angle, ear lag, horizontal scale
 [0,50,-.145,-.25,.91],[.057,55,-.225,-.14,.95],
 [.135,66,-.29,.08,1.02],[.222,76,-.25,.19,1.047],
 [.335,82,-.147,.18,1.067],[.445,80,-.054,.115,1.06],
 [.54,71,.042,.015,1.04],[.615,60,.106,-.14,1.01],
 [.714,51,.131,-.26,.975],[.815,48,.067,-.31,.931],
 [.912,47,-.023,-.32,.90]
];
// Paw tracks start at contact. The last swing key and first clearance
// key approach the same velocity as the dirt to avoid a skid at the seam.
// Columns: contact-relative phase, toe x, clearance, angle of the foot.
const blazeBack=[
 [0,6,0,0],[.12,-19.44,0,0],[.21,-38.52,0,0],
 [.253,-49,3,.57],[.313,-65,12,1.34],[.382,-81,27,2.25],
 [.465,-87,43,2.85],[.55,-83,48,2.88],[.655,-73,34,2.59],
 [.74,-58,22,1.94],[.815,-30,12,.85],[.90,3,8,.21],
 [.948,11,3,.025],[.98,10.2,.58,0]
];
const blazeFront=[
 [0,35,0,0],[.106,12.53,0,0],[.198,-6.976,0,0],
 [.245,-15,4,.60],[.302,-9,10,1.19],[.379,6,13,1.36],
 [.457,17,18,1.20],[.538,25,26,.89],[.622,36,36,.52],
 [.723,49,41,.26],[.793,56,40,.175],[.877,53,24,.25],
 [.95,45,8,.17],[.981,39,1.5,.04]
];
function blazeClock(s){
 let a=blazeState.get(s);
 if(!a){a={p:0,sprint:0,sample:{pitch:1,offset:null}};blazeState.set(s,a)}
 return a
}
function blazePlant(s){blazeClock(s).p=.615}
function blazeReady(s){blazeState.delete(s)}
function blazeAdvance(s,dx,dt,crossed,coast=false){
 const a=blazeClock(s),old=a.p;
 // Only the airborne stretch lengthens when sprinting. Keep all support
 // windows at exactly one world unit per unit of track displacement.
 a.sprint=clamp(a.sprint+(s.boost&&!coast?1:-1)*dt*7,0,1);
 const gain=gaitEase((old-.16)/.12)*gaitEase((.574-old)/.12);
 a.p=(old+dx/(blazeStride+125*gain*a.sprint))%1;
 if(coast&&s.fall<=.32&&!s.y){
  // Choose the final rest pose once. Never wrap into a new bound as
  // the finishing speed reaches zero.
  a.last??={start:old,span:s.fall,target:old<=.12?.10:1};
  const last=a.last;
  a.p=last.start+(last.target-last.start)*gaitEase(1-(s.fall-dt)/last.span)
 }
 if(coast||s.y)return;
 // Consume the same audio random draws as the original 153-unit clock.
 // The stored timbre plays at paw contact, independent of render rate.
 if(crossed){
  a.sample.pitch=rand(.985,1.015);
  a.sample.offset=prepareNoise06()?Math.random()*.3:null
 }
 // A jump landing already supplies the impact for this forefoot catch.
 if(old<.63&&a.p>=.63&&s.time-(s.land8??-1)>.05)voice('foot',1,a.sample)
}
function blazePose(p,sprint=0,air=0,rise=0,recoil=0){
 const fly=gaitEase(air/58),up=clamp(rise,-1,1);
 const arc=gaitEase((p-.125)/.20)*gaitEase((.615-p)/.195),fast=sprint*arc;
 const mix=(a,b)=>a+(b-a)*fly;
 const y=-mix(gaitKey(blazeSpine,p,1)-fast*8,62);
 const pitch=mix(gaitKey(blazeSpine,p,2)+fast*.035,-.11-up*.215)+.12*recoil;
 const ears=mix(gaitKey(blazeSpine,p,3)+fast*.14,.09+up*.19);
 const wide=mix(gaitKey(blazeSpine,p,4)+fast*.042,1.01+.02*Math.abs(up));
 const tall=1+(1-wide)*.32,co=Math.cos(pitch),si=Math.sin(pitch);
 const legs=[];
 for(let j=0;j<4;j++){
  const rear=j>1,far=j%2===1;
  const hx=(rear?(far?-23:-35):(far?19:-1))*wide;
  const hy=(rear?(far?1:5):(far?16:20))*tall;
  const x=co*hx-si*hy,top=y+si*hx+co*hy;
  const track=rear?blazeBack:blazeFront,contact=rear?.91:far?.648:.615;
  const u=(p-contact+1)%1,support=u<=(rear?.21:.198);
  const plane=far?-9:0,sole=rear?6.6:7.1;
  let toe=support?track[0][1]-blazeStride*u:gaitKey(track,u,1);
  let clear=support?0:Math.max(0,gaitKey(track,u,2));
  let roll=support?0:gaitKey(track,u,3);
  const tuck=1-up*up;
  toe=mix(toe+fast*(rear?-7:4),rear?-67-12*up+12*tuck:33-13*up-9*tuck);
  clear=mix(clear-fast*5,rear?21+5*tuck-6*up:21+4*tuck+2*up);
  roll=mix(roll,rear?2.11+.43*up-.4*tuck:.53+.3*up+.41*tuck);
  // Separate the silhouettes during flight. Both hind feet still strike
  // and push on the same tick, with no lateral motion while supported.
  const split=rear&&far?gaitEase(clear/30):0;
  const tx=toe+(far?(rear?16-10*split:11):0),ty=plane-Math.max(0,clear)-8*split;
  const pad=rear?21:9;
  // The long hind soles turn back as the legs finish pushing. Heels sweep
  // forward under the belly while the forefeet still bear the load.
  const wx=tx-pad*Math.cos(roll),wy=ty-sole-pad*Math.sin(roll);
  const dx=wx-x,dy=wy-top,len=Math.max(.001,Math.hypot(dx,dy));
  // Project the folding knee and elbow in opposite directions. At full
  // extension ease into the line of thrust instead of snapping the joint.
  const reach=rear?57:44,flex=1-gaitEase((len-12)/(reach-12));
  const bend=(rear?17:-10)*flex*len/Math.hypot(13,len),along=rear?.51:.47;
  const kx=x+dx*along+dy*bend/len,ky=top+dy*along-dx*bend/len;
  legs.push({x,top,kx,ky,wx,wy,tx,ty,roll,sole,support:support&&!fly,plane})
 }
 return {p,y,pitch,ears,wide,tall,legs,air,fly}
}
function blazeFrame(s){
 if(reduced)return blazePose(.018);
 const a=blazeClock(s),air=window.run7.air(s);
 // A running surface may be a rail, not the bottom of the viewport.
 const landing=s.y>0&&s.jumps&&s.v<=0;
 const p=landing?.615:a.p;
 const impact=gaitEase(1-(s.time-(s.impact19??-2))/.31);
 const pose=blazePose(p,a.sprint,air,s.v/740,impact);
 if(s.wait&&!s.resume21){
  const ready=Math.sin(s.wait*6.3)**2;
  pose.ears+=ready*.17;pose.y-=ready*1.7;
  for(const l of pose.legs){l.top-=ready*1.7;l.ky-=ready*.8}
 }
 return pose
}
// Round tapered volumes, with the original cream coat sampled inside the
// silhouette. The near and far legs have different lighting and depth.
function blazeSegment(c,ax,ay,bx,by,r,s,far,fur=true){
 const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);
 if(d<.01)return;
 c.save();c.transform(dx/d,dy/d,-dy/d,dx/d,ax,ay);
 c.beginPath();c.arc(0,0,r,Math.PI/2,1.5*Math.PI);
 c.bezierCurveTo(.36*d,-r,.77*d,-s,d,-s);c.arc(d,0,s,-Math.PI/2,Math.PI/2);
 c.bezierCurveTo(.65*d,s,.31*d,r,0,r);c.closePath();
 const grad=c.createLinearGradient(0,-r,0,r);
 grad.addColorStop(0,far?'#c6ad8c':'#f2dfc5');
 grad.addColorStop(.28,far?'#ead8bd':'#fff7eb');
 grad.addColorStop(.65,far?'#d4b99b':'#f6e8d2');
 grad.addColorStop(1,far?'#a8815d':'#cfad83');
 c.fillStyle=grad;c.fill();
 if(fur){
  c.clip();c.globalAlpha*=far?.18:.47;
  c.drawImage(pieces[1][0],126,266,80,79,-r,-r,r+d+s,2*r)
 }
 c.restore()
}
function blazeLeg(c,a,j){
 const far=j%2===1,rear=j>1,sz=far?.935:1;
 const {x,top,kx,ky,wx,wy,tx,ty,sole,roll}=a;
 if(rear){
  blazeSegment(c,kx,ky,wx,wy,10*sz,6*sz,far);
  blazeSegment(c,wx,wy,tx,ty-sole,6*sz,sole,far);
  blazeSegment(c,x,top,kx,ky,16.8*sz,12.6*sz,far);
 }else{
  blazeSegment(c,x,top,kx,ky,10.8*sz,8.1*sz,far);
  blazeSegment(c,kx,ky,wx,wy,8.1*sz,6.7*sz,far);
  blazeSegment(c,wx,wy,tx,ty-sole,6.6*sz,sole,far,false)
 }
 // Original painted toe creases and wristbands. The wristband follows
 // the forearm so it cannot roll off the sleeve when the paw folds.
 c.save();c.translate(tx,ty-sole);c.rotate(roll);
 c.beginPath();c.ellipse(0,0,rear?7:8.9,sole,0,0,TAU27);c.clip();
 c.rotate(-.76);c.scale(.208,.208);c.globalAlpha*=far?.59:.97;
 c.drawImage(pieces[1][3],413,504,104,91,-60,-55,104,91);c.restore();
 if(!rear){
  const forearm=Math.atan2(wy-ky,wx-kx);
  const delta=Math.atan2(Math.sin(forearm-roll),Math.cos(forearm-roll));
  const angle=roll+clamp(delta,-.9,.9)*gaitEase(Math.hypot(wx-kx,wy-ky)/15);
  c.save();c.translate(wx,wy);c.rotate(angle);c.scale(sz,sz);
  c.beginPath();c.moveTo(-9,-7.35);c.quadraticCurveTo(-12,0,-9,7.35);
  c.lineTo(-2,7.02);c.quadraticCurveTo(-5.1,0,-2,-7.02);c.closePath();
  const band=c.createLinearGradient(0,-7,0,7);
  band.addColorStop(0,'#ae2414');band.addColorStop(.29,'#ed4630');band.addColorStop(1,'#a5250e');
  c.fillStyle=band;c.fill();c.restore()
 }
}
function blazePaint(c,a,item){
 const parts=pieces[1],legs=a.legs;
 blazeLeg(c,legs[3],3);blazeLeg(c,legs[1],1);
 c.save();c.translate(0,a.y);c.rotate(a.pitch);c.scale(a.wide,a.tall);
 // Keep the original eyes, headband, expression, cotton tail and jersey.
 c.save();c.scale(138.624/646,128/595);c.translate(-323,-298);
 c.save();c.translate(427,176);c.rotate(a.ears);c.translate(-427,-163);
 c.drawImage(parts[1],0,0);c.restore();
 // Restore the vest under the arm before cropping the old fixed pose.
 c.fillStyle='#076fa9';c.beginPath();c.ellipse(326,404,74,47,.08,0,TAU27);c.fill();
 c.save();c.beginPath();c.moveTo(108,0);c.lineTo(646,0);c.lineTo(646,390);
 c.lineTo(475,390);c.lineTo(451,428);c.lineTo(401,453);
 c.bezierCurveTo(361,352,344,347,319,347);c.bezierCurveTo(272,347,253,412,302,448);
 c.lineTo(196,430);c.lineTo(133,378);c.quadraticCurveTo(80,350,108,292);
 c.closePath();c.clip();c.drawImage(parts[0],0,0);c.restore();c.restore();
 c.save();c.translate(0,64.1);outfit(c,1,138.624,128,item);c.restore();
 c.restore();
 blazeLeg(c,legs[2],2);blazeLeg(c,legs[0],0)
}
function blazeShadow(c,s,a,x,y){
 const flight=clamp((-a.y-51)/32,0,1);
 shadow(x,y+4,76-s.y*.09-11*flight,(.395-s.y*.00065)*(1-.42*flight));
 if(a.air>0||reduced)return;
 for(const l of a.legs){
  const alpha=.41*gaitEase(1-(l.plane-l.ty)/8);
  if(!alpha)continue;
  shadow(x+(l.tx+l.wx)*.5,y-s.y+l.plane+.5,18,alpha)
 }
}

// Green Frog. A 228-unit leap begins at first finger contact. Front hands
// catch, haunches fold past them, then the paired back feet drive the leap.
// Body keys are independent of obstacle height and never affect a hit box.
const pondBody=[
 // phase, chest height, pitch, fore-aft weight transfer
 [0,46,.39,-1],[.085,34,.30,1],[.164,29,.21,1],[.224,31,.122,0],
 [.31,48,-.02,-1],[.405,66,-.076,-2],[.545,79,.008,-1],
 [.64,81,.105,0],[.748,77,.22,1],[.86,67,.333,1],[.96,53,.4,0]
];
// Each foot has its own local phase. Columns are palm x, clearance and
// roll. The toes articulate separately from the bent knee and long shin.
const pondFront=[
 [0,56,0,0],[.093,34.796,0,0],[.192,12.224,0,0],
 [.242,4,6,.51],[.32,8,22,.93],[.443,22,41,.7],[.59,41,54,.34],
 [.71,56,52,.06],[.83,67,37,.1],[.934,67,12,.13],[.981,60,1,0]
];
const pondRear=[
 [0,1,0,0],[.106,-23.168,0,0],[.22,-49.16,0,0],
 [.264,-60,6,.67],[.318,-74,20,1.87],[.403,-87,37,2.82],
 [.49,-86,52,3.09],[.594,-71,61,3.04],[.686,-46,53,2.40],
 [.77,-18,36,1.58],[.858,3,22,.61],[.94,9,7,.08],[.98,5,1,0]
];
function pondPose(p,air=0,rise=.5){
 p-=Math.floor(p);
 const mix=(a,b)=>a+(b-a)*air;
 const y=-mix(gaitKey(pondBody,p,1),46+10*rise);
 const pitch=mix(gaitKey(pondBody,p,2),.397-.48*rise);
 const x=mix(gaitKey(pondBody,p,3),0);
 const cs=Math.cos(pitch),sn=Math.sin(pitch);
 const point=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs];
 const legs=[];
 for(let i=0;i<4;i++){
  const rear=i%2===0,far=i<2,plane=far?-4:0;
  const begin=(rear?.106:0)+(far?.016:0),span=rear?.22:.192;
  const d=p-begin,t=d-Math.floor(d),track=rear?pondRear:pondFront;
  const down=t<=span;
  const travel=down?track[0][1]-228*t:gaitKey(track,t,1);
  const clearance=down?0:Math.max(0,gaitKey(track,t,2));
  const roll=mix(down?0:gaitKey(track,t,3),rear?1.58+1.42*rise:.06+.6*rise);
  const tx=mix(travel,rear?-12-67*rise:57-27*rise)+(far?(rear?12:10):0);
  const ty=plane-mix(clearance,rear?10+11*rise:4+28*rise);
  const [ax,ay]=point(rear?(far?-18:-29):(far?18:5),rear?6:-4);
  const pad=rear?19:18,flat=gaitEase(1-(plane-ty)/17);
  const wx=tx-pad*Math.cos(roll),wy=ty-pad*Math.sin(roll)-(rear?9:6.6)+flat*(rear?3.9:1.9);
  const dx=wx-ax,dy=wy-ay,len=Math.hypot(dx,dy);
  const fold=1-gaitEase((len-12)/(rear?55:34));
  const bend=rear?22*fold:-10*fold;
  // The knees face forward even when the heel folds behind the hip.
  const kx=ax+.46*dx+bend,ky=ay+.46*dy-(rear?6:0)*fold;
  legs.push({ax,ay,kx,ky,wx,wy,tx,ty,roll,flat,plane,rear,far,support:down&&!air})
 }
 const [lipX,lipY]=point(43,-19);
 return {p,air,x,y,pitch,legs,lipX,lipY}
}
function pondBone(c,x,y,u,v,r,s,far,thigh){
 const dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
 if(d<.01)return;
 c.save();c.transform(dx/d,dy/d,-dy/d,dx/d,x,y);
 const g=c.createLinearGradient(0,-r,0,r);
 g.addColorStop(0,far?'#92ae09':'#cde81b');
 g.addColorStop(.44,far?'#739707':thigh?'#adcf03':'#94c000');
 g.addColorStop(1,far?'#53750b':'#699600');
 c.fillStyle=g;c.beginPath();c.arc(0,0,r,Math.PI/2,Math.PI*1.5);
 c.arc(d,0,s,-Math.PI/2,Math.PI/2);c.closePath();c.fill();
 if(thigh&&!far){
  c.fillStyle='#719909';c.beginPath();c.ellipse(.24*d,-.24*r,2.6,4.4,-.41,0,TAU27);c.fill()
 }
 c.restore()
}
function pondLimb(c,l){
 const {ax,ay,kx,ky,wx,wy,roll,flat,far,rear}=l;
 pondBone(c,ax,ay,kx,ky,rear?15.5:5.3,rear?10.5:4.1,far,rear);
 pondBone(c,kx,ky,wx,wy,rear?8.7:4.1,rear?4.6:3.2,far,false);
 c.save();c.translate(wx,wy);c.rotate(roll);
 if(rear){
  c.scale(.325,.325*(1-.52*flat));c.rotate(-1.83);
  c.translate(-89,-293);c.beginPath();c.moveTo(31,388);c.lineTo(33,334);c.lineTo(75,286);c.lineTo(102,286);c.lineTo(104,388);c.closePath();c.clip();
  c.drawImage(art.spring,32,286,72,100,32,286,72,100)
 }else{
  c.scale(.32,.32*(1-.38*flat));c.rotate(.225);
  c.drawImage(art.spring,304,133,96,60,-7,-40,96,60)
 }
 c.restore()
}
// Crop the spring painting along the belly and cheek. Replace only the
// area under the painted forearm so the new elbow can swing freely.
function pondPaint(c,a,item){
 const {legs,x,y,pitch}=a;
 pondLimb(c,legs[0]);pondLimb(c,legs[1]);
 c.save();c.translate(x,y);c.rotate(pitch);c.scale(.385,.385);c.translate(-220,-135);
 c.save();c.beginPath();c.moveTo(112,163);c.lineTo(122,88);c.lineTo(184,26);c.lineTo(238,-5);
 c.lineTo(366,-5);c.lineTo(366,129);c.lineTo(281,136);c.lineTo(268,158);
 c.quadraticCurveTo(248,202,181,207);c.quadraticCurveTo(113,209,112,163);
 c.closePath();c.clip();c.drawImage(art.spring,0,0,400,386);
 const belly=c.createLinearGradient(171,111,185,199);
 belly.addColorStop(0,'#e1b16b');belly.addColorStop(.24,'#f0c67d');belly.addColorStop(1,'#fff2a9');
 c.fillStyle=belly;c.beginPath();c.moveTo(133,130);c.bezierCurveTo(166,96,200,116,233,118);
 c.lineTo(223,175);c.quadraticCurveTo(194,207,170,207);c.lineTo(137,199);c.closePath();c.fill();c.restore();
 c.translate(200,386);outfit(c,2,400,386,item);c.restore();
 pondLimb(c,legs[2]);pondLimb(c,legs[3])
}

// Tortoise's gait. Feet advance in a lateral sequence with a small overlap
// between supports. One revolution of the race clock covers 194 road units.
// Each row is hip, hip height, footprint centre, depth plane, contact phase.
const shellTracks34=[
 [-35,-27,-34,-3,.27], [26,-32,28,-3,.5],
 [-45,-25,-44,0,.77], [13,-31,15,0,0]
];
const shellStep34=[
 // Phase, footprint, clearance and roll. Ease off the heel and reach
 // forwards with the toes lifted before setting the sole flat.
 [0,26.19,0,0],[.27,-26.19,0,0],[.285,-29,.38,.03],[.33,-31.3,3.5,.23],
 [.40,-26,6.4,.35],[.57,-8.5,10,.19],[.72,11,9,-.08],
 [.88,29,6.5,-.3],[.95,31.4,2.7,-.18],[.985,29,.42,-.032]
];
function tortoisePose(phase,air=0,rise=.5,boost=0){
 const p=phase-Math.floor(phase),t=p*TAU27;
 const walk=(1-air)*(1-.5*boost);
 const y=walk*(1.7*Math.cos(2*t-.64)+.5*Math.cos(t))+boost*3.1;
 const pitch=walk*(.038*Math.cos(2*t-.96)-.014*Math.sin(t))+
    air*(.123-.275*rise)-.021*boost;
 const nod=walk*.079*Math.cos(2*t-1.56)+air*(.107-.185*rise)+.105*boost;
 const u=Math.cos(pitch),v=Math.sin(pitch),legs=[];
 for(let i=0;i<4;i++){
  const [hip,h,mid,plane,start]=shellTracks34[i];
  const delta=p-start,q=delta-Math.floor(delta+1e-10);
  const rear=!(i&1),down=q<=.27+1e-10;
  const x=hip*u-(h+42)*v,top=-42+y+hip*v+(h+42)*u;
  const reach=down?26.19-q*194:gaitKey(shellStep34,q,1);
  const lift=down?0:Math.max(0,gaitKey(shellStep34,q,2));
  const angle=down?0:gaitKey(shellStep34,q,3);
  const tx=mid+reach*(1-air)+air*(rear?6-23*rise:16-23*rise);
  const ty=plane-lift*(1-air)*(1-.16*boost)-air*(rear?7+5*rise:3+12*rise);
  const roll=angle*(1-air)+air*(rear?.08+.29*rise:-.16+.52*rise);
  legs.push({x:x+(tx-mid)*(rear?.20:.22),top,tx,ty,plane,roll,support:down&&!air})
 }
 return {p,y,pitch,nod,boost,legs}
}
// Paint from the original, left-facing plate. A rigid foot carries the
// painted toes. The upper leg extends from the shell to the ankle, never
// rescaling either the shell or the planted foot.
function tortoiseLeg34(c,l,rear,far){
 const {x,top,tx,ty,roll}=l,im=art.tortoise;
 const w=(rear?23:24)*(far?.91:1),h=(rear?13.5:15)*(far?.92:1);
 const ankle=rear?-.4:-1.4;
 const ax=tx+ankle*Math.cos(roll)+h*.5*Math.sin(roll),
       ay=ty+ankle*Math.sin(roll)-h*.5*Math.cos(roll);
 // The elbow folds outward as the foot recovers. Follow the sole
 // through the final part of the curve so the ankle stays rounded.
 const dx=ax-x,dy=ay-top;
 const kx=x+.61*dx+(rear?-1:1)*4.5,ky=top+dy*.4;
 const flare=(rear?-1:1)*3,b=w*(.51+Math.abs(dx)*.013);
 c.save();c.beginPath();
 c.moveTo(x-.52*w,top-4);
 c.bezierCurveTo(x-.52*w+flare,top,kx-b,ky,ax-.40*w,ay-1);
 c.bezierCurveTo(ax-.39*w,ay+4.6,ax+.31*w,ay+4.6,ax+.39*w,ay-1);
 c.bezierCurveTo(kx+b,ky,x+.48*w+flare,top,x+.48*w,top-4);
 c.quadraticCurveTo(x,top-14,x-.52*w,top-4);c.clip();
 const left=Math.min(x,ax)-w,width=Math.abs(dx)+2*w;
 c.drawImage(im,230,322,93,57,left,top-10,width,dy+16);
 const shade=c.createLinearGradient(x,top-4,ax,Math.max(top+7,ay));
 shade.addColorStop(0,'#2a1d00ad');shade.addColorStop(.44,'#3b290532');shade.addColorStop(1,'#ffde5900');
 c.fillStyle=shade;c.fillRect(left,top-10,width,dy+16);
 if(far){c.fillStyle='#21190774';c.fillRect(left,top-10,width,dy+16)}
 c.restore();
 c.save();c.translate(tx,ty);c.rotate(roll);c.scale(-1,1);
 const sx=rear?474:206,sy=rear?349:355,sw=rear?114:121,sh=rear?66:75;
 c.scale(w/sw,h/sh);c.translate(-sw/2-sx,-sy-sh);
 c.beginPath();
 if(rear){
  c.moveTo(476,391);c.bezierCurveTo(478,353,583,345,586,375);
  c.bezierCurveTo(594,406,540,418,494,414);
  c.quadraticCurveTo(474,414,476,391)
 }else{
  c.moveTo(208,409);c.lineTo(224,378);c.bezierCurveTo(232,348,323,352,325,382);
  c.lineTo(324,409);c.quadraticCurveTo(319,438,225,427);
  c.quadraticCurveTo(205,424,208,409)
 }
 c.closePath();c.clip();c.drawImage(im,sx,sy,sw,sh,sx,sy,sw,sh);
 if(far){c.fillStyle='#21190774';c.fillRect(sx,sy,sw,sh)}
 c.restore()
}
function tortoiseBody34(c,a){
 c.translate(0,-42+a.y);c.rotate(a.pitch);c.translate(0,42);
 c.transform(-.222,0,0,.222,72,-96)
}
function tortoisePaint(c,a,item){
 const im=art.tortoise;
 for(let i=0;i<2;i++)tortoiseLeg34(c,a.legs[i],i===0,true);
 c.save();tortoiseBody34(c,a);
 // Tail, underside and the near side of the neck.
 c.beginPath();c.moveTo(595,270);c.lineTo(646,320);c.lineTo(646,356);
 c.lineTo(587,351);c.quadraticCurveTo(567,306,595,270);c.closePath();c.save();c.clip();c.drawImage(im,0,0);c.restore();
 c.save();c.beginPath();c.ellipse(383,300,173,65,0,0,TAU27);c.clip();
 c.drawImage(im,352,328,119,34,204,275,354,93);c.restore();
 c.save();c.translate(246+32*a.boost,251);c.rotate(-a.nod);c.translate(-246,-251);
 c.beginPath();c.moveTo(0,63);c.lineTo(192,63);c.lineTo(269,241);
 c.lineTo(248,299);c.lineTo(222,329);c.quadraticCurveTo(171,310,127,270);
 c.lineTo(0,276);c.closePath();c.clip();c.drawImage(im,0,0);c.restore();c.restore();
 for(let i=2;i<4;i++)tortoiseLeg34(c,a.legs[i],i===2,false);
 c.save();tortoiseBody34(c,a);
 c.beginPath();c.moveTo(203,172);c.lineTo(230,0);c.lineTo(641,0);
 c.lineTo(641,288);c.bezierCurveTo(625,319,463,345,367,324);
 c.bezierCurveTo(273,305,199,252,203,172);c.closePath();c.clip();
 c.drawImage(im,0,0);c.restore();
 if(item){
  c.save();c.translate(0,-42+a.y);c.rotate(a.pitch);c.translate(0,42);
  outfit(c,3,160,106,item);c.restore()
 }
}

// Keep the race clock, course RNG and saved replays independent of the
// presentation clock. Only a landing, a restart or the finish changes phase.
const friendClocks=new WeakMap();
function friendClock(s){
 let a=friendClocks.get(s);
 if(!a){a={offset:0,sample:{pitch:1,offset:null}};friendClocks.set(s,a)}
 return a
}
function friendPhase(s){
 const a=friendClock(s);
 return a.stop?.p??(s.runCycle+a.offset)
}
function friendPlant(s){
 const a=friendClock(s);
 a.offset=-s.runCycle;a.stop=null;a.rise=null
}
function friendStep(s,k,old,crossed){
 const a=friendClock(s);
 if(crossed){
  a.sample.pitch=rand(.985,1.015);
  a.sample.offset=prepareNoise06()?Math.random()*.3:null
 }
 if(Math.floor(old+a.offset)!==Math.floor(s.runCycle+a.offset))voice('foot',k,a.sample)
}
// Ease over the simultaneous velocity reversal of a second jump, and
// anticipate the hard altitude cap above a pad. Sample on physics ticks,
// never on draws, so low frame rates and paused previews cannot change it.
function friendFlight(s,dt){
 const a=friendClock(s);
 if(!s.y||!s.jumps){a.rise=null;return}
 const ceiling=s.super?353:325;
 const speed=s.v>0?s.v*gaitEase((ceiling-s.y)/60):s.v;
 const target=gaitEase((speed+450)/900);
 a.rise=a.rise==null?target:a.rise+clamp(target-a.rise,-dt*9,dt*9)
}
function friendRest(k,p){
 // Stop on a supported foot, finishing any bound already in progress.
 if(k===0)return p<=.17?Math.max(.125,p):p<=.62?Math.max(.59,p):1.125;
 if(k===1)return p<=.11?Math.max(.018,p):p<=.80?Math.max(.72,p):1.018;
 if(k===2)return p>.30?1.145:Math.max(.145,p);
 return .125+Math.ceil((p-.125)*2)/2
}
function friendCoast(s,k,dt){
 if(s.fall>.32||s.y)return;
 const a=friendClock(s);
 if(!a.stop){
  const start=friendPhase(s)%1;
  const target=friendRest(k,start);
  a.stop={start,target,span:s.fall,p:start}
 }
 const end=a.stop;
 end.p=end.start+(end.target-end.start)*gaitEase(1-(s.fall-dt)/end.span)
}
function friendPose(k,p,air,rise,boost){
 return k===2?pondPose(p,air,rise):tortoisePose(p,air,rise,boost)
}
function friendStill(k){return friendPose(k,k===2?.14:.125,0,.5,0)}
function friendFrame(s,k){
 if(reduced)return friendStill(k);
 const height=window.run7.air(s),descending=s.y>0&&s.jumps&&s.v<=0;
 const phase=descending?0:friendPhase(s);
 const boost=s.boost?gaitEase(Math.min(s.duration-s.boost,s.boost)/.14):0;
 // Short recoils have a lower apex. Fully enter the airborne pose before
 // switching to the landing phase, even after hitting an obstacle.
 const recovering=s.time-(s.impact19??-5)<.52;
 const air=gaitEase(height/(recovering?28:61));
 const rise=friendClock(s).rise??gaitEase((s.v+450)/900);
 const a=friendPose(k,phase,air,rise,boost);
 a.air=air;
 return a
}
function friendPaint(c,k,a,item=wear15(k)){
 const paint=k===2?pondPaint:tortoisePaint;
 if((c.globalAlpha<1||c.shadowBlur>0)&&c.canvas?.width){
  const layer=actorLayer(c);
  paint(layer,a,item);layer.restore();
  c.drawImage(actorBufferRC,-120,-192,240,240)
 }else paint(c,a,item)
}
function friendShadow(c,s,k,a,x,y){
 const lift=k===2?gaitEase((-a.y-34)/50):0;
 shadow(x,y+4,74-s.y*.09-11*lift,(.4-s.y*.00065)*(1-.48*lift));
 if(a.air||reduced)return;
 for(const l of a.legs){
  const alpha=.38*gaitEase(1-(l.plane-l.ty)/8);
  if(alpha)shadow(x+l.tx,y-s.y+l.plane+.5,k===2?16:20,alpha)
 }
}
function pondTongue(c,a,x,y,reach){
 const {lipX,lipY}=a;
 const endX=lipX+(x-lipX)*reach,endY=lipY+(y-lipY)*reach;
 const lip=lipX+19*reach;
 c.save();c.lineWidth=6;c.lineCap='round';c.strokeStyle='#bd465b';
 c.beginPath();c.moveTo(lipX,lipY);c.lineTo(lip,lipY);
 c.quadraticCurveTo(Math.max(lip+reach*16,(lip+endX)*.5),lipY+10*reach,endX,endY);
 c.stroke();c.restore()
}
// A replay only stores time, distance and height. Use its own last
// touchdown and neighboring samples to recover phase and vertical speed.
function replayMotion(m,h,trace,index,f){
 const b=trace[index],d=trace[index+1],n=trace.length-1;
 const speed=i=>{
  const a=trace[Math.max(0,i-1)],z=trace[Math.min(n,i+1)];
  return (z[2]-a[2])/(z[0]-a[0]||.2)
 };
 const v=(1-f)*speed(index)+f*speed(index+1);
 const supported=i=>{
  const h=trace[i][2];
  // Only the two Fence Line levels can be elevated ground in Cup mode.
  return !h||((h===116||h===205)&&(trace[i-1]?.[2]===h||trace[i+1]?.[2]===h))
 };
 let j=index;
 if(d[2]<b[2]&&supported(index+1))j++;
 while(j>0&&!supported(j))j--;
 while(j>0&&trace[j-1][2]===trace[j][2])j--;
 return {air:h-Math.min(h,trace[j][2]),distance:(m-trace[j][1])*32,v,landed:j>0}
}
function friendReplayPose(k,m,h,trace,index,f){
 if(reduced)return friendStill(k);
 const {air,distance,v}=replayMotion(m,h,trace,index,f);
 const p=air&&v<0?0:distance/(k===2?228:194);
 return friendPose(k,p,gaitEase(air/61),gaitEase((v+550)/1100),0)
}
function friendGhost(c,k,x,y,m,h,trace,index,f){
 if(!runnerReady23(k))return false;
 const a=friendReplayPose(k,m,h,trace,index,f);
 c.save();c.translate(x,y);friendPaint(c,k,a,null);c.restore();return true
}
// A stopped map avatar completes the current leap before coming to rest.
// Keep its visual clock separate from hubWalk, which drives footstep audio.
const mapClocks=new WeakMap();
function friendWalk(canvas,k,moving,dt){
 let a=mapClocks.get(canvas);
 if(!a||a.k!==k||a.reduced!==reduced){
  a={k,p:friendRest(k,0),reduced};mapClocks.set(canvas,a)
 }
 if(reduced)return a.p;
 if(moving){
  a.stop=null;a.p=(a.p+dt/.52)%1
 }else{
  if(!a.stop){
   const target=friendRest(k,a.p);
   a.stop={start:a.p,target,elapsed:0,duration:Math.max(.08,(target-a.p)*.42)}
  }
  const t=a.stop;
  t.elapsed+=dt;
  a.p=t.start+(t.target-t.start)*gaitEase(t.elapsed/t.duration)
 }
 return a.p
}
// These views have their own playback clocks. Draw at the supplied ground
// or jump position without using the current race's velocity or equipment.
function dogView(c,phase,air,rise,item,still){
 const t=phase*TAU27,w=137*.969;
 if(still){
  c.drawImage(art['frog-run'],-w/2,-137,w,137);outfit(c,0,w,137,item);return
 }
 c.save();c.translate(0,-boundLift04(t)*(1-gaitEase(air/82)));
 dog27(c,w,137,t,air,item,clamp(rise,-1,1));c.restore()
}
function prepareHub(k){
 // Changing the runner while already on the map skips the 3D farm load.
 // Queue just the chosen animal once. The portrait remains an offline fallback.
 loadRunner11(k,wear15(k)).catch(()=>{})
}
function friendHub(canvas,k,phase){
 if(!runnerReady23(k))return false;
 if(k<2&&!pieces[k].every(im=>im.complete&&im.naturalWidth))return false;
 const look=wear15(k),overlay=look&&image(outfitPath11(look));
 const item=overlay?.complete&&overlay.naturalWidth?look:null;
 const clock=mapClocks.get(canvas);
 if(clock?.k===k&&clock.rendered===phase&&clock.item===item)return true;
 const c=canvas.getContext('2d');
 if(!c)return false;
 // Centre the full reach of the trailing paw or extended hind feet.
 c.clearRect(0,0,400,320);c.save();c.translate(k===0?216:k===2?208:200,317);c.scale(2,2);
 if(k===0)dogView(c,phase,0,0,item,reduced);
 else if(k===1)blazePaint(c,blazePose(phase%1),item);
 else friendPaint(c,k,friendPose(k,phase,0,.5,0),item);
 c.restore();
 if(clock?.k===k){clock.rendered=phase;clock.item=item}
 return true
}

function stride(c,k,w,h,t,air,item,airPitch=(g?.v||0)/740,bound){
 const layers=pieces[k],b=k===1;
 if(!layers.every(i=>i.naturalWidth)||(!b&&reduced)){
  c.drawImage(art[b?'blaze-run':'frog-run'],-w/2,-h,w,h)
 }else if(!b){dog27(c,w,h,t,air,item,airPitch);return}
 else{
  const pose=bound||blazePose(t/TAU27%1,0,air,airPitch);
  c.save();c.scale(w/138.624,h/128);blazePaint(c,pose,item);c.restore();return
 }
 outfit(c,k,w,h,item)
}
// Apply hit opacity and power glow to the completed animal, once. Otherwise
// the same pixel is dimmed or lit multiple times at overlapping joints.
let actorBufferRC;
function actorLayer(c){
 const size=480;
 if(!actorBufferRC){
  actorBufferRC=c.canvas.ownerDocument?.createElement('canvas')||new c.canvas.constructor(size,size);
  actorBufferRC.width=actorBufferRC.height=size
 }
 const layer=actorBufferRC.getContext('2d');
 layer.clearRect(0,0,size,size);layer.save();layer.translate(240,384);layer.scale(2,2);
 return layer
}
window.run7=(w,h,t,air=g.y,bound)=>{
 const k=Math.max(0,cast.indexOf(g?.runner||profile.runner)),look=wear15(k);
 ctx.save();
 if((ctx.globalAlpha<1||ctx.shadowBlur>0)&&ctx.canvas?.width){
  const c=actorLayer(ctx);
  stride(c,k,w,h,t,air,look,undefined,bound);c.restore();
  ctx.drawImage(actorBufferRC,-120,-192,240,240)
 }else stride(ctx,k,w,h,t,air,look,undefined,bound);
 ctx.restore()
};
window.run7.blaze={advance:blazeAdvance,plant:blazePlant,ready:blazeReady,frame:blazeFrame,shadow:blazeShadow,
 phase:s=>blazeClock(s).p,
 ghost(c,x,y,m,h,trace,index,f){
  if(reduced||!pieces[1].every(im=>im.naturalWidth))return false;
  // Existing replays store distance and altitude, never live skeleton state.
  const {air,distance,v,landed}=replayMotion(m,h,trace,index,f);
  const phase=air&&v<0?.615:(distance/blazeStride+(landed?.615:0))%1;
  const pose=blazePose(phase,0,air,v/740);
  const layer=actorLayer(c);
  blazePaint(layer,pose,null);layer.restore();
  c.drawImage(actorBufferRC,x-120,y-192,240,240);return true
 }
};
window.run7.dogGhost=(c,x,y,m,h,trace,index,f)=>{
 if(reduced||!pieces[0].every(im=>im.naturalWidth))return false;
 const {air,distance,v,landed}=replayMotion(m,h,trace,index,f);
 const phase=air&&v<0?.47:(distance/stride27+(landed?.47:0))%1;
 const layer=actorLayer(c);
 dogView(layer,phase,air,v/740,null,false);
 layer.restore();c.drawImage(actorBufferRC,x-120,y-192,240,240);return true
};
window.run7.friends={phase:friendPhase,plant:friendPlant,coast:friendCoast,foot:friendStep,flight:friendFlight,walk:friendWalk,prepareHub,
 frame:friendFrame,paint:friendPaint,shadow:friendShadow,tongue:pondTongue,ghost:friendGhost,hub:friendHub};
window.run7.shade=toeShade;
// The power lessons use the classic racing poses without touching a live
// runner's clock, wardrobe or saved ghost.
window.run7.lesson=async k=>{
 await loadRunner11(k,null);
 const scale=k===1?.56:k===2?.55:.53;
 const stride=k===0?stride27:k===1?blazeStride:k===2?228:194;
 return (c,distance,powered,still,target,height=0,rise=0)=>{
  c.save();c.scale(scale,scale);
  const phase=distance/(stride*scale)%1;
  if(k===0){
   dogView(c,height&&rise<0?.47:phase,height/scale,rise,null,still)
  }else if(k===1){
   blazePaint(c,blazePose(still?.75:phase,powered?1:0),null)
  }else{
   const a=still?friendStill(k):friendPose(k,phase,0,.5,powered?1:0);
   if(k===2&&target)pondTongue(c,a,target.x/scale,target.y/scale,target.reach);
   friendPaint(c,k,a,null)
  }
  c.restore()
 }
};
// A short-lived pair of flecks peels from the toe during rear propulsion.
// Distance drives their age, so a dash never outruns the trail. No RNG.
window.run7.dust=(c,s,x,y)=>{
 const d=window.run7.phase(s)-.18,u=(d-Math.floor(d))/.27;
 if(u>=1)return;
 c.save();c.fillStyle=s.zone===2||s.zone===6?'#c2f1ff':s.zone===7?'#b47843':s.zone===4?'#ffcf79':'#ffedbd';
 for(let n=0;n<2;n++){
  c.globalAlpha=(.75-.13*n)*(1-u)*(1-u);
  c.beginPath();c.arc(x-65-6*n-(42+n*11)*u,y-6-(20+8*n)*u*(1-.52*u),3.8-1.4*n+3*u,0,7);c.fill()
 }
 c.restore()
};
window.run7.lift=boundLift04;
window.run7.pitch=gaitPitch;
// Preserve the race random stream even with Web Audio running. Choose
// pitch and texture on the original distance beat, then play the prepared
// step at the leading hind contact. A landing has its own forefoot sound.
const footSamples06=new WeakMap();
window.run7.foot=(s,old,crossed)=>{
 let sample=footSamples06.get(s);
 if(!sample){sample={pitch:1,offset:null};footSamples06.set(s,sample)}
 if(crossed){
  sample.pitch=rand(.985,1.015);
  sample.offset=prepareNoise06()?Math.random()*.3:null
 }
 const beat=window.run7.phase(s)-.036;
 if(Math.floor(beat)!==Math.floor(beat-(s.runCycle-old)*153/stride27))voice('foot',0,sample)
};
// Course ticks count 153 units. Rephase the animation only, so seeded
// pickups, the race clock and the other three runners remain unchanged.
window.run7.plant=s=>landings.set(s,.47-s.runCycle*153/stride27);
window.run7.phase=s=>{
 const running=s.runCycle*153/stride27+(landings.get(s)||0);
 return s.y>0&&s.jumps&&s.v<=0?.47:running
};
window.run7.air=s=>{
 if(s.y<=0)return 0;
 if(!s.jumps)return Math.min(s.y,Math.max(0,-s.v*.14));
 if(s.v>0)return s.jumps===1&&!s.padFlight20?Math.max(0,s.y-(s.launchY20||0)):s.y;
 // Catch the forefeet on the surface they are about to touch. A rafter
 // is a running surface even though its height above the track is nonzero.
 const gravity=(s.side===5?1020:1420)*(s.jumps===1&&s.manualJump23?s.descent25||1:1);
 let height=s.y;
 for(const o of s.items){
  if(o.kind!=='rail'||o.dead||s.y<o.h||s.y-o.h>=Math.min(82,height))continue;
  const dt=(s.v+Math.sqrt(s.v*s.v+2*gravity*(s.y-o.h)))/(gravity*s.pace26);
  if(Math.abs(o.x-s.scroll-s.velocity*dt)<=o.w*.5)height=s.y-o.h
 }
 return height
};
window.wear7=(w,h)=>{const k=Math.max(0,cast.indexOf(g?.runner||profile.runner));const frame=k===3&&!reduced?(g.y?1:Math.floor(g.runCycle*8)%8):0;outfit(ctx,k,w,h,wear15(k),frame)};
const leafFiles11=['parts/leaf1.webp','maple.webp','parts/leaf2.webp'];
const leaves=leafFiles11.map(src=>imageEntry11(src).im);
window.leaf7=(i,t)=>{let im=leaves[i%3],s=13+(i%5)*3;if(im.naturalWidth){ctx.translate(Math.sin(t*1.6+i)*22,0);ctx.scale(.37+.63*Math.abs(Math.cos(i+t*2)),1);ctx.drawImage(im,-s*.5,-s*.43,s,s*.86)}};
// A little V of distant swallows, shared by the farm sky and open courses.
// The two wings beat around a tiny body, followed by a longer glide.
window.flockRC=(pen,cx,cy,span,t)=>{
 pen.save();pen.fillStyle='#2e445c';pen.globalAlpha*=.66;
 for(let i=0;i<3;i++){
  const s=span*(1-.14*i),phase=t*2.2-i*.56;
  const x=cx+i*span*2.65,y=cy+span*(i===1?1.2:i===2?-1.36:0)+s*.62*Math.sin(phase);
  const lift=.3+.62*Math.sin(phase*5)*Math.max(0,Math.cos(phase*.63));
  pen.beginPath();pen.moveTo(x-s,y-s*lift);
  pen.quadraticCurveTo(x-s*.37,y-s*.49,x,y);
  pen.quadraticCurveTo(x+s*.43,y-s*.49,x+s,y-s*lift);
  pen.quadraticCurveTo(x+s*.36,y-s*.22,x,y+s*.32);
  pen.quadraticCurveTo(x-s*.36,y-s*.22,x-s,y-s*lift);pen.fill()
 }
 pen.restore()
};
// Locations are measured on the original illustrations. Reusing the camera's
// source crop keeps water rings in the pond, including in short landscape.
const waterRC={
 2:[[.23,.952],[.40,.957]],6:[[.176,.807],[.34,.865],[.23,.93]],9:[[.226,.936],[.426,.944]]
};
window.paintAirRC=(zone,bg,cut,pan,w,h)=>{
 if(reduced)return;
 const t=g.time,depth=h*bg.naturalHeight/cut,anchors=waterRC[zone];
 if(anchors){
  ctx.save();const alpha=ctx.globalAlpha;
  ctx.strokeStyle='#eeffff';ctx.lineWidth=1.7;
  for(let i=0;i<anchors.length;i++){
   const point=anchors[i],x=w*point[0]-pan,y=h-depth*(1-point[1]);
   if(x< -36||x>W+36||y<8)continue;
   const p=(t*.45+i*.39)%1,r=Math.min(36,w*.034)*(.25+.75*p);
   ctx.globalAlpha=alpha*.8*Math.sin(p*Math.PI);
   ctx.beginPath();ctx.ellipse(x,y,r,r*.17,0,.2,2.97);ctx.stroke();
   ctx.beginPath();ctx.ellipse(x,y,r*.77,r*.126,0,3.38,6.1);ctx.stroke()
  }
  ctx.restore()
 }
 if(zone===0||zone===11||zone===2||zone===7){
  const phase=(t*.073+zone*.22+.21)%1;
  const x=w*(1.19-phase*1.53)-pan,span=Math.min(16,Math.max(9,w*.014));
  const y=h-depth*(.61+.032*Math.sin(phase*5));
  if(x> -7*span&&x<W+span&&y>0&&y+3*span<ground*.52)window.flockRC(ctx,x,y,span,t)
 }
};
// Two depths of drifting leaves. Dim the nearest ones before they enter
// the hazard corridor. Keep decorative motes small and well above pickups.
window.weather7=(z,t)=>{
 if(reduced)return;
 const orchard=z===4||z===5,night=z===1||z===10,leafy=orchard||z===3||z===8||z===9||z===11;
 if(!leafy&&!night)return;
 const n=Math.min(20,Math.ceil(W/(orchard||night?58:156))),width=W+120;
 const breeze=Math.sin(t*1.24)*26,alpha=ctx.globalAlpha;
 ctx.save();
 for(let i=0;i<n;i++){
  const near=i%3===1;
  const drift=z===10 ? 0 : g.scroll*(near ? .23 : .09);
  const x=((i*337-drift)%width+width)%width-60;
  if(night){
   const y=ground*(.14+.35*((i*.618)%1))+(z===1?Math.sin(i+1.64*t)*17:0);
   const intensity=.5+.5*Math.cos(t*(1.45+i%4*.16)+i*2.12);
   ctx.fillStyle=z===1?'#fff9bc':'#f1fbff';
   ctx.globalAlpha=alpha*(.28+.58*intensity);
   ctx.beginPath();ctx.arc(x,y,near?2.5:1.6,0,7);ctx.fill();
   if(z===1&&near){ctx.globalAlpha=alpha*.13*intensity;ctx.beginPath();ctx.arc(x,y,6.8,0,7);ctx.fill()}
  }else{
   const y=(i*113+t*(near?65:34))%(ground*.81)-40;
   if(y< -22)continue;
   const s=(near ? 1.14 : .66)*(orchard ? 1 : .8);
   ctx.save();ctx.translate(x+breeze*s,y+9*Math.sin(i+t*1.5));ctx.scale(s,s);
   ctx.globalAlpha=alpha*(near ? .78 : .51)*clamp((ground*.69-y)/78,0,1);
   ctx.rotate(i+t*(near?2.14:1.42));window.leaf7(i,t);
   ctx.restore()
  }
 }
 ctx.restore()
};
window.spray7=()=>{if(reduced)return;g.leaves7=(g.leaves7||[]).filter(([time,dx,dy,i])=>{let t=g.time-time;if(t>.86)return false;ctx.save();ctx.translate(px+(dx-g.speed*.32)*t,Math.min(ground,ground-dy*t+420*t*t));ctx.rotate(i+9*t);ctx.globalAlpha=1-t/.86;window.leaf7(i,t);ctx.restore();return true})};
const poses20=['Stand','Run','Jump','Land','Power','Recover','Celebrate'];
// Keep the wardrobe and on-course joints in runner space. Only the complete
// silhouette receives a landing, recoil or take-off transform.
function model(c,k,item,t,action,stage=false){
 c.clearRect(0,0,320,258);
 const still=reduced||action===0;
 const phase=still?0:t,beat=(1+Math.cos(phase))*.5,power=action===4;
 const jump=action===2,land=action===3,recover=action===5,win=action===6;
 const motion=action===1||power,cycle=phase*(power&&k===1?1.20:1);
 const hop=(jump||power&&k===0)?.58+.42*beat:win?.3+.7*beat:0;
 const stepPhase=phase/(2*Math.PI)%1;
 if(item){
  const overlay=image(outfitPath11(item));
  if(!overlay.complete||!overlay.naturalWidth){
   const sheet=image('wardrobe16/sheet-'+k+'.webp'),n=item.index;
   if(sheet.complete&&sheet.naturalWidth)c.drawImage(sheet,n%6*240,Math.floor(n/6)*200,240,200,20,8,280,233);
   return false
  }
 }
 const lift=hop*(k===3?12:23)+(motion&&!still?(k===0?boundLift04(cycle)*(1-gaitEase(hop*1.22))*205/137:0):0);
 const press=(land?[.11,.13,.18,.075][k]:recover?.08:0)*(.36+.64*beat);
 if(stage){
  c.save();c.translate(160,235);c.scale(1-lift*.009,1-lift*.015);
  c.fillStyle='#73502c30';c.beginPath();c.ellipse(0,0,[84,91,94,116][k],9,0,0,2*Math.PI);c.fill();
  c.fillStyle='#54391c25';c.beginPath();c.ellipse(0,0,67,5,0,0,2*Math.PI);c.fill();
  c.restore()
 }
 c.save();c.translate(160,235-lift);
 c.scale(1+press*.33,1-press);
 if(recover)c.rotate(-.09*beat);
 else if(win)c.rotate(k===3?-.025:-.052*beat);
 else if(jump&&k)c.rotate(.044*Math.sin(phase));
 else if(power&&k===1)c.transform(1,0,-.048,1,0,0);
 if(stage&&power){
  c.save();c.strokeStyle='#ab6523';c.lineCap='round';c.lineWidth=3;
  if(k===3){c.beginPath();c.ellipse(0,-98,151,112,0,0,Math.PI*2);c.stroke()}
  if(k===1)for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(-144,-74-i*18);c.lineTo(-115+(i%2)*11,-74-i*18);c.stroke()
  }
  c.restore()
 }
 if(k<2){
  const w=k?218:199,h=k?200:205;
  if(!action){c.drawImage(art[k?'blaze-run':'frog-run'],-w/2,-h,w,h);outfit(c,k,w,h,item)}
  else if(k===1){
   const p=motion&&!still?cycle/TAU27%1:land?.72:0;
   stride(c,k,201,185,cycle,0,item,0,blazePose(p,power?1:0,hop*78,.8*Math.cos(phase)))
  }else stride(c,k,w,h,cycle,hop*100,item,.8*Math.cos(phase))
 }else{
  const rest=k===2?.145:.125;
  const p=motion&&!still?stepPhase:jump?0:rest;
  const a=friendPose(k,p,still?0:gaitEase(hop*1.45),.5+.5*Math.cos(phase),power?1:0);
  const scale=k===3?1.8:1.48;
  c.scale(scale,scale);
  if(k===2&&power&&stage)pondTongue(c,a,97,-75-8*beat,1);
  friendPaint(c,k,a,item)
 }
 c.restore();return true
}
const oldRunners=runners;runners=function(i=idx()){
 oldRunners(i);
 const item=wear15(i),hero=make('div','runnerLook15','<img src="'+(item?artPathRC('wardrobe16/'+item.id+'-thumb.webp'):avatar(cast[i]))+'" alt=""><div><small>'+cast[i]+'</small><b>'+(item?item.name:'Classic look')+'</b></div>');
 $('panel').querySelector('.stable')?.before(hero);
 const b=make('button','dress7','Wardrobe');b.className='wood';b.onclick=()=>{click();shop(wear15(i)?.id||wardrobe15.forCharacter(i)[0].id)};
 $('panel').querySelector('.choices').append(b);
};
const wardrobe15=window.FarmWardrobe15;
function earned15(item,pp=p,vv=v,dd=data()){
 if(item.level!==4)return false;
 const k=item.character,master=(pp.master>>(3*k)&7)===7;
 if(item.earn==='mastery')return master;
 if(item.earn==='medals')return vv.medals.filter(Boolean).length===20;
 if(item.earn==='story')return dd.old>=34||((dd.intro||pp.coins+dd.bonus>=15)&&pp.coins+dd.bonus>=levels.at(-1));
 return item.earn==='trails'&&master&&count(vv.secrets)===6
}
function wear15(k){return wardrobe15.byId[data().ward15.wear[k]]||null}
window.barnAlbumSource30=()=>({d:data(),pages:pages(),owns:owned15,wear:wear15,name:runnerName19,portrait:(ctx,i,item)=>runnerReady23(i)&&model(ctx,i,item,0,6)});
function owned15(item){return item.level===4?earned15(item):data().ward15.owned.includes(item.id)}
function next15(){
 const list=wardrobe15.forCharacter(idx()),balance=wallet(),d=data().ward15;
 return list.find(o=>o.level<4&&!d.owned.includes(o.id)&&o.price<=balance)||null
}
let shopChar15=0,shopFilter15='All',shopTier15='All',shopAction15=1,shopSelected15='',shopUndo15=null,shopConfirm15='',preview15=0,view20=null;
function earnLabel15(item){
 return ({mastery:'Earn all 3 mastery ribbons with this runner.',
  medals:'Earn a medal in all 20 challenges.',story:'Unlock all 34 pages in the Storybook Shed.',
  trails:'Find all 6 secret trails and earn this runner’s 3 mastery ribbons.'})[item.earn]||''
}
function sheetStyle15(item){
 const n=Number(item.id.slice(-2))-1;
 return 'background-image:url('+artPathRC('wardrobe16/sheet-'+item.character+'.webp')+');background-position:'+(n%6*20)+'% '+(Math.floor(n/6)*20)+'%'
}
async function cacheWardrobe15(k,button){
 if(!mediaWorkerRC()){button.disabled=true;button.textContent='Online play only';return}
 const files=wardrobe15.forCharacter(k).map(outfitPath11);
 await download24(button,'Wardrobe',files,()=>caches.open(document.querySelector('meta[name=farm-cache]').content))
}
function shop(itemId=null,filter=null,note='',classic=false){
 const cat=wardrobe15,wasOpen=!!$('shop15')&&!$('modal').hidden;
 if(!wasOpen){
  shopChar15=idx();shopFilter15='All';shopTier15='All';shopAction15=1;shopUndo15=null;shopConfirm15='';
  shopSelected15=wear15(shopChar15)?.id||cat.forCharacter(shopChar15)[0].id
 }
 if(itemId&&cat.byId[itemId]){shopChar15=cat.byId[itemId].character;shopSelected15=itemId}
 if(filter)shopFilter15=filter;
 data().lastShop19=shopChar15;queue6();const d=data().ward15,k=shopChar15,open=available(k),balance=wallet(),all=cat.forCharacter(k);
 const matches=o=>{
  if(shopTier15!=='All'&&o.tier!==shopTier15)return false;
  if(shopFilter15==='Owned')return owned15(o);
  if(shopFilter15==='Affordable')return o.level<4&&!owned15(o)&&o.price<=balance;
  if(shopFilter15==='Saved')return d.wish.includes(o.id);
  if(shopFilter15==='Rewards')return o.level===4;
  return true
 };
 const visible=all.filter(matches);
 if(visible.length&&!visible.some(o=>o.id===shopSelected15))shopSelected15=visible[0].id;
 const item=cat.byId[shopSelected15]||all[0],has=owned15(item),on=d.wear[k]===item.id,wished=d.wish.includes(item.id);
 const noMatch=!visible.length;
 const status=on?'Wearing':has?(item.level===4?'Earned':'Owned'):item.level===4?'Locked':item.price+' coins';
 const action=noMatch?'Show all looks':!open?'View runner goals':on?'Remove look':has?'Wear look':item.level===4?'Earn to unlock':balance<item.price?'Need '+(item.price-balance)+' more coins':'Buy & wear · '+item.price;
 const disabled=!noMatch&&open&&!on&&!has&&(item.level===4||balance<item.price);
 const filters=['All','Owned','Affordable','Saved','Rewards'];
 const titles=cast.map((name,i)=>'<button class="char15" id="char15-'+i+'" aria-pressed="'+(i===k)+'"><img src="'+avatar(name)+'" alt=""><span>'+name+'</span>'+(!available(i)?'<small>Locked</small>':'')+'</button>').join('');
 const cards=visible.map(o=>{
  const have=owned15(o),wear=d.wear[k]===o.id;
  const s=wear?'✓ Wearing':have?(o.level===4?'Earned':'Owned'):o.level===4?'Locked reward':o.price+' coins';
  return '<button class="look15" id="look15-'+o.id+'" aria-pressed="'+(item.id===o.id)+'"><span class="lookArt15" aria-hidden="true" style="'+sheetStyle15(o)+'"></span><b>'+o.name+'</b><small>'+s+'</small></button>'
 }).join('');
 page('LeBrooster’s General Store',
 '<div id="shop15"><div class="characters15" role="group" aria-label="Preview a character">'+titles+'</div>'+
 '<div class="wardLayout15"><section class="stage15" aria-label="Fitting room"><div class="stageArt15"><canvas id="fit15" width="640" height="516" role="img" aria-label="'+item.name+' on '+cast[k]+'"></canvas></div>'+
 '<div class="switch20">'+(visible.length>1?'<button class="cycle16" id="prev16" aria-label="Previous look">‹</button>':'')+
 '<div class="lookInfo15" aria-live="polite"><small>'+cast[k]+' · '+(noMatch?'No matches':(visible.indexOf(item)+1)+' of '+visible.length)+' · '+item.tier+' · '+status+'</small><h3>'+item.name+'</h3></div>'+
 (visible.length>1?'<button class="cycle16" id="next16" aria-label="Next look">›</button>':'')+'</div>'+
 '<div class="pose15"><select id="pose20" aria-label="Preview pose">'+poses20.map((n,i)=>'<option value="'+i+'" '+(i===shopAction15?'selected':'')+'>'+n+'</option>').join('')+'</select>'+
 '<button id="compare20" class="quiet15" aria-pressed="'+classic+'">'+(classic?'Show outfit':'Show classic')+'</button></div>'+
 (noMatch?'<p class="unlock20">No matching looks. Try another filter.</p>':item.level===4&&!has?'<p class="unlock20">'+earnLabel15(item)+'</p>':'')+
 '<div class="stageActions15"><button id="act15" class="primary" '+(disabled?'disabled':'')+'>'+action+'</button>'+
 '<button id="wish15" class="quiet15" aria-label="Save this look for later" aria-pressed="'+wished+'">'+(wished?'♥ Saved':'♡ Save')+'</button></div>'+
 '<div id="confirm15" class="confirm15" role="alertdialog" aria-modal="true" aria-label="Confirm purchase" hidden><p><b>'+item.name+'</b><br>You have '+balance+' coins. Spend '+item.price+'?<br>You’ll have '+(balance-item.price)+' coins left.</p><button id="yes15" class="primary">Buy & wear</button><button id="no15" class="quiet15">Cancel</button></div>'+
 '<div id="undoArea15"></div><div id="receipt20" role="status">'+note+'</div></section>'+
 '<section class="catalog15"><div class="catalogHeader15"><strong>'+coin+balance+'</strong><span>'+all.filter(owned15).length+' / 12 owned</span></div>'+
 '<div class="filters15" role="group" aria-label="Filter looks">'+filters.map((n,i)=>'<button id="filter15-'+i+'" aria-pressed="'+(n===shopFilter15)+'">'+n+'</button>').join('')+'</div>'+
 '<label class="tier15">Collection <select id="tier15">'+['All',...cat.tiers].map(n=>'<option '+(n===shopTier15?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
 '<div id="grid15" class="grid15" aria-label="Character looks">'+(cards||'<p class="empty15">No looks match these filters. <button id="reset15" class="quiet15">Show all</button></p>')+'</div>'+(mediaWorkerRC()?'<button id="offlineWard15" class="quiet15">Download this wardrobe</button>':'')+'</section></div>'+
 '<p class="note">Spend coins and keep your pages.</p></div>',
 [button('done15','Back to farm',home)]);
 titleMusic();
 if(!wasOpen)$('panel').scrollTop=0;
 if(window.cover21){
  const catalog=$('grid15').closest('.catalog15'),collapse=make('button','browse21','');
  collapse.className='quiet15';catalog.before(collapse);
  const paint=()=>{collapse.setAttribute('aria-expanded',String(!catalog.hidden));collapse.textContent=(catalog.hidden?'Browse '+cast[k]+' · '+visible.length+' looks':'Hide catalog')+' · '+balance+' coins'};
  catalog.hidden=matchMedia('(max-width: 600px)').matches&&!window.catalog21;
  collapse.onclick=()=>{catalog.hidden=!catalog.hidden;window.catalog21=!catalog.hidden;paint();if(!catalog.hidden)collapse.scrollIntoView({block:'start'})};paint()
 }
 const rerender=(message='',focusId='',reset=false,plain=false)=>{
  const lastY=$('grid15')?.scrollTop||0,top=$('panel').scrollTop;
  shop(null,null,message,plain);
  const grid=$('grid15'),chosen=$('look15-'+shopSelected15);
  if(grid)grid.scrollTop=reset?0:lastY;
  if(chosen&&grid&&grid.scrollHeight>grid.clientHeight){
   const pos=chosen.getBoundingClientRect(),view=grid.getBoundingClientRect();
   if(pos.bottom>view.bottom)grid.scrollTop+=pos.bottom-view.bottom+4;
   else if(pos.top<view.top)grid.scrollTop-=view.top-pos.top+4
  }
  $('panel').scrollTop=reset&&focusId.startsWith('char15-')?0:top;
  if(focusId&&$(focusId))$(focusId).focus({preventScroll:true})
 };
 for(let i=0;i<4;i++)bind('char15-'+i,()=>{
  shopChar15=i;shopSelected15=wear15(i)?.id||cat.forCharacter(i)[0].id;
  shopFilter15='All';shopTier15='All';shopConfirm15='';rerender('','char15-'+i,true)
 });
 for(let i=0;i<filters.length;i++)bind('filter15-'+i,()=>{shopFilter15=filters[i];shopConfirm15='';rerender('','filter15-'+i,true)});
 const download=$('offlineWard15');if(download)download.onclick=()=>cacheWardrobe15(k,download);
 $('tier15').onchange=e=>{shopTier15=e.target.value;shopConfirm15='';rerender('','tier15',true)};
 if($('reset15'))bind('reset15',()=>{shopFilter15=shopTier15='All';rerender('','filter15-0',true)});
 if(visible.length>1)for(const [id,step] of [['prev16',-1],['next16',1]])bind(id,()=>{
  shopSelected15=visible[(visible.indexOf(item)+step+visible.length)%visible.length].id;
  shopConfirm15='';rerender('',id)
 });
 for(const o of visible)bind('look15-'+o.id,()=>{
  shopSelected15=o.id;shopConfirm15='';
  rerender('',innerWidth<=760?'pose20':'look15-'+o.id);
  if(innerWidth<=760||innerHeight<=520)$('panel').scrollTop=0
 });
 $('pose20').onchange=e=>{shopAction15=Number(e.target.value);refreshPreview()};
 bind('compare20',()=>{
  classic=!classic;
  $('compare20').textContent=classic?'Show outfit':'Show classic';
  $('compare20').setAttribute('aria-pressed',String(classic));
  refreshPreview()
 });
 // Keep receipts, clothing and the refundable purchase in one transaction.
 // Snapshot before touching any arrays since a write can fail even after a
 // successful preview, for example when another tab saves during confirmation.
 function commitLook24(change){
  const before=clone6(d),undo=shopUndo15;
  if(farmStore23.current()){
   change();
   if(persist6())return true;
   Object.assign(d,before);shopUndo15=undo;slots6[slot6]=snapshot6()
  }
  shopConfirm15='';
  rerender('Nothing changed. Your coins and look are safe. '+farmStore23.message,'act15');
  return false
 }
 bind('wish15',()=>{
  if(!commitLook24(()=>{d.wish=d.wish.includes(item.id)?d.wish.filter(id=>id!==item.id):d.wish.concat(item.id)}))return;
  rerender(d.wish.includes(item.id)?'Saved for later.':'Removed from saved looks.','wish15')
 });
 const equip=()=>{
  if(!available(k))return;
  const previous=d.wear[k],bought=!owned15(item);
  if(bought&&(item.level===4||wallet()<item.price))return;
  shopConfirm15='';
  if(!commitLook24(()=>{
   if(bought){
    d.owned.push(item.id);shopUndo15={slot:slot6,id:item.id,character:k,previous}
   }
   d.wear[k]=previous===item.id?null:item.id
  }))return;
  if(d.wear[k]){
   image(outfitPath11(item));
   if(bought){effect(720,930,.09,.045);effect(1120,1560,.15,.028,'sine',.08);pulse(12)}
   else paper()
  }
  if(bought&&shopFilter15==='Affordable')shopFilter15='All';
  rerender(bought?'Purchased and equipped · '+wallet()+' coins left':d.wear[k]?'Look equipped.':'Classic look restored.','act15',false,!d.wear[k])
 };
 bind('act15',()=>{
  if(noMatch){shopFilter15=shopTier15='All';rerender('','act15',true);return}
  if(!open){runners(k);return}
  if(!has&&item.level<4&&wallet()>=item.price){
   if(classic){classic=false;$('compare20').textContent='Show classic';$('compare20').setAttribute('aria-pressed','false');refreshPreview()}
   shopConfirm15=item.id;$('confirm15').hidden=false;$('act15').disabled=true;
   $('shop15').querySelectorAll('.characters15,.catalog15,.switch20,.pose15,.stageActions15,#undoArea15').forEach(el=>el.inert=true);
   $('yes15').focus();$('confirm15').scrollIntoView({block:'nearest'});return
  }
  if(has)equip()
 });
 const cancel=()=>{
  shopConfirm15='';$('confirm15').hidden=true;$('act15').disabled=false;
  $('shop15').querySelectorAll('[inert]').forEach(el=>el.inert=false);
  $('act15').focus()
 };
 bind('no15',cancel);bind('yes15',()=>{if(shopConfirm15===item.id)equip()});
 $('confirm15').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();cancel()}else if(e.key==='Tab'){
  if(e.shiftKey&&document.activeElement===$('yes15')){e.preventDefault();$('no15').focus()}
  else if(!e.shiftKey&&document.activeElement===$('no15')){e.preventDefault();$('yes15').focus()}
 }};
 if(shopUndo15&&shopUndo15.slot===slot6&&d.owned.includes(shopUndo15.id)){
  const u=shopUndo15,b=make('button','undo15','Undo '+cat.byId[shopUndo15.id].name+' · +'+cat.byId[shopUndo15.id].price+' coins');b.className='quiet15';$('undoArea15').append(b);
  b.onclick=()=>{
   if(shopUndo15!==u||!d.owned.includes(u.id))return;
   if(!commitLook24(()=>{
    d.owned=d.owned.filter(id=>id!==u.id);
    if(d.wear[u.character]===u.id)d.wear[u.character]=u.previous;
    shopUndo15=null
   }))return;
   rerender('Purchase undone.','act15')
  }
 }
 cancelAnimationFrame(preview15);view20?.disconnect();view20=null;
 const cv=$('fit15'),c=cv.getContext('2d');
 cv.dataset.waiting='true';
 function snapshot23(){
  const uri=classic?avatar(cast[k]):artPathRC('wardrobe16/'+item.id+'-thumb.webp');
  cv.style.background='url("'+uri+'") center/contain no-repeat'
 }
 snapshot23();
 // A 2x plate is enough at phone size. Keep a third pixel only on large, dense screens.
 if(innerWidth>840&&devicePixelRatio>1.5){cv.width=960;cv.height=774}
 c.scale(cv.width/320,cv.height/258);c.imageSmoothingQuality='high';
 let lastDraw=-Infinity,assetsReady=false,inView=true;
 function animate(t){
  if(!cv.isConnected||$('modal').hidden||!inView)return;
  if(runnerReady23(k)&&t-lastDraw>=32){
   lastDraw=t;
   const drew=model(c,k,classic?null:item,reduced?0:t*.006,shopAction15,true);
   if(drew&&cv.dataset.waiting==='true'){cv.style.background='none';cv.dataset.waiting='false'}
   if(!drew){c.clearRect(0,0,320,258);cv.dataset.waiting='true';snapshot23()}
  }
  if(!reduced&&shopAction15!==0&&assetsReady&&cv.dataset.waiting!=='true')preview15=requestAnimationFrame(animate)
 }
 function refreshPreview(){
  cancelAnimationFrame(preview15);lastDraw=-Infinity;
  if(cv.dataset.waiting==='true')snapshot23();
  cv.setAttribute('aria-label',cast[k]+' · '+(classic?'Classic look':item.name)+' · '+poses20[shopAction15]);
  preview15=requestAnimationFrame(animate)
 }
 if(typeof IntersectionObserver==='function'){
  view20=new IntersectionObserver(([entry],self)=>{
   if(!cv.isConnected||$('modal').hidden){self.disconnect();return}
   if(entry.isIntersecting===inView)return;
   inView=entry.isIntersecting;
   if(inView)refreshPreview();else cancelAnimationFrame(preview15)
  },{root:$('panel')});
  view20.observe(cv)
 }
 refreshPreview();
 // The catalog sheet loads independently. A failed thumbnail must not
 // consume the redraw before the runner and its outfit are ready.
 loadRunner11(k,classic?null:item)
 .catch(()=>{if(cv.isConnected&&$('fit15')===cv)assetNotice11()}).then(()=>{
  if(!cv.isConnected||$('modal').hidden||$('fit15')!==cv)return;
  assetsReady=true;refreshPreview()
 })
}

function board(){
 if(window.barn30)return window.barn30.gazette(practice6);
 let rec=data().stats[idx()]||{};
 page('Community Board',tile('daily7','meadow.webp','Today’s challenge',trials[dayId6()][0])+tile('relay7','ribbon.webp','Family Relay','Two players · One device')+'<p>'+profile.runner+'’s best run · '+(rec.coins||0)+' coins · '+(rec.chain||0)+' streak · '+(rec.clean||0)+' clean in a row</p>',[homeB,button('pract7','Practice',practice6)]);bind('daily7',daily6);bind('relay7',relayPage6)
}
function fence(){
 page('Trophy Fence','<p>'+won()+' medals · '+count(p.master)+' mastery ribbons'+(pages()===34?' · Storybook champion':'')+'</p><div class="trail7">'+sideNames.map((s,i)=>'<div><img src="'+trinkets[i]+'.webp" alt="">'+(v.secrets&1<<i?s:'Hidden trail')+'<b>'+data().stars[i]+' / 8 ★</b></div>').join('')+'</div>',[homeB,['cab7','Ribbons','wood',cabinet6],['art7','Gallery','wood',()=>book()],button('records7','Records',recordsPage)])
 const album=make('button','fenceAlbum30','Open the scrapbook');album.className='primary';
 album.onclick=()=>{click();window.album30.open()};panelInsert30(album)
}
function panelInsert30(el){
 $('panel').querySelector('.trail7').before(el)
}
// Each stop has a distinct eye-level painting and foreground. Walking moves the perspective through it.
// One source of truth. Persist evidence only, derive tasks per active save.
const chapterNames19=['The Fastest Bunny Around','A Friend Among the Lilies','Slow and Steady','One Step, Then Another'];
const runnerName19=k=>k===3?'Old Tortoise':cast[k];
// A chapter choice belongs only to the current live farm. Hydrating another
// farm, restoring a backup or leaving a guest session retires its selection.
// Existing mastery selections keep their own validated save field.
const pinnedGoal07=new WeakMap();
const masteryTips07=[
 ['Tap again in the air to double jump.','Clear the Barnyard stretch without a hit.','Reach the ribbon without a hit.'],
 ['Fill the meter with paw coins and tap Sprint.', 'Earn a medal in Against the Wind.', 'Finish the Barnyard Race in under '+blazeGoal26+' seconds.'],
 ['Use Tongue Snatch beside a row of treats.','Land on lily pads in Pond Friends.', 'Take the Hidden Pond trail and collect all eight stars before the exit.'],
 ['Use Shell Guard to block hay or crates.', 'Take a secret trail and reach its exit. You can repeat a favorite.', 'Reach the ribbon without a hit. Use Shell Guard for protection.']
];
function journey19(){
 const d=data(),q=(id,name,x,n,site,hint,runner=-1,trial=-1)=>({id,name,x:Math.min(n,Number(x)||0),n,site,hint,runner,trial,done:x>=n});
 const medal=(i)=>q('medal'+i,trials[i][0],!!v.medals[i],1,2,trials[i][1],-1,i);
 const medals=n=>q('medals'+n,'Win medals in '+n+' challenges',won(),n,2,'Try a challenge without a medal.',-1,v.medals.findIndex(x=>!x));
 const missing=[3,4,0,2,1,5].find(i=>!(v.secrets&(1<<i)))??-1;
 const secretHint=missing<0?'Explore a favorite trail.':'Tap the '+sideNames[missing]+' sign in '+names[gateZones[missing]]+'.';

 const chapters=[
 [q('practice','Clear a bale in practice',d.intro,1,4,'Tap or press Space as the hay comes close. Jump over one bale and reach the ribbon.'),
 q('coins','Collect 30 paw coins',p.coins,30,0,'Run through the gold paw coins. Spending never takes progress away.'),
 medal(0),q('race','Finish the Barnyard Race',v.wins,1,1,'Race 1,200 m. During this race, restart at the last checkpoint. If you leave, you keep banked coins and start again at 0 m.'),medals(2)],
 [q('dash','Use Lightning Dash',p.dashes,3,0,'Fill the power meter with coins, then tap Sprint.',1),
 q('fireflies','Catch eight fireflies',p.flies,8,0,'Look for the glowing lights in Firefly Woods. Every run counts.'),
 q('hidden','Find Hidden Pond',v.secrets&1,1,0,'Tap the Hidden Pond sign in Lily Pond to take the upper trail.'),
 q('trio','Bounce on all three pads',p.sets,1,2,'Bounce on three lily pads in one stretch. Follow the coins and jump over hay.',-1,12),medal(12)],
 [q('tongue','Catch treats with your tongue',p.snags,10,0,'Fill your power meter and use Tongue Snatch near a row of treats.',2),
 q('pads','Bounce on twelve lily pads',p.pads,12,2,'Land on the pads in Pond Friends. Bounces add up across runs.',2,12),
 q('secrets','Find three secret trails',count(v.secrets),3,0,secretHint),medal(2),
 q('clean','Run 300 m without a hit',Math.max(d.clean19||0,100*Math.max(0,...Object.values(d.stats).map(r=>r.clean||0))),300,0,'Clear three consecutive sections. A hit resets this attempt only.')],
 [q('step','Finish One Step',p.step,1,3,'Jump or use Shell Guard in two different 100 m stretches, then finish all 400 m.',3),
 q('shell','Block five obstacles',p.blocks,5,0,'Use Shell Guard and run straight through hay or crates. Save your jump!',3),
 medal(1),medals(6),q('finish','Race as Old Tortoise',!!(d.finished19||d.finale20),1,1,'One last race. Bring Old Tortoise across the finish ribbon.',3)]];
 let chapter=[1,2,3].findIndex(i=>!available(i));if(chapter<0)chapter=3;
 let list=chapters[chapter],active=list.find(o=>!o.done),complete=chapter===3&&!active;
 const pin=pinnedGoal07.get(d);
 if(pin){
   const chosen=list.find(o=>o.id===pin&&!o.done);
   if(chosen&&active?.id!=='practice'&&chosen.id!=='finish')active=chosen;
   else pinnedGoal07.delete(d)
 }
 if(complete){
   list=[];
   for(let k=0;k<4;k++)mastery(k).forEach(([a,x,n],j)=>{
     if(!(p.master&1<<(3*k+j)))list.push(q('master'+k+'-'+j,a,x,n,j===2&&k!==2?1:(k===1||k===2)&&j===1?2:0,masteryTips07[k][j],k,k===1&&j===1?8:k===2&&j===1?12:-1))
   });
   if(pages()<34)list.push(q('pages','Complete your storybook',pages(),34,0,progress()));
   if(missing>=0)list.push(q('explore','Find every secret trail',count(v.secrets),6,0,secretHint));
   if(won()<20)list.push(medals(20));
   list.push(q('record','Beat your best race time',0,1,1,runnerTime23(profile.runner)?profile.runner+'’s best · '+preciseTime17(runnerTime23(profile.runner))+'.':'Race the clock with '+profile.runner+'.'),q('today','Today’s challenge',0,1,9,trials[dayId6()][0]));
   if(next15())list.push(q('looks','Try a new look',0,1,6,next15().name+' is within reach.'));
   active=list.find(o=>o.id===d.pick19)||list[0];
 }
 return {chapters,chapter,list,active,complete,title:complete?'Farm mastery':chapterNames19[chapter],friend:complete?(active.runner<0?idx():active.runner):Math.min(chapter+1,3)}
}
window.goals19=i=>{
 const list=journey19().chapters[i-1]||[];
 return [...(i>1&&!available(i-1)?[['Meet '+runnerName19(i-1)+' first',0,1]]:[]),...list.map(o=>[o.name,o.x,o.n])]
};
function reconcile19(){
 const d=data();
 for(let i=1;i<4;i++){
  if(available(i))continue;
  if(!available(i-1)||!journey19().chapters[i-1].every(o=>o.done))break;
  p.open|=1<<i;(d.welcome19??=[]).push(i)
 }
 if(journey19().complete&&!d.finished19){d.finished19=true;(d.welcome19??=[]).push(4)}
}
let destination19=-1;
// Derive the next step from this farm's settled chapter. A medal upgrade,
// daily award or new personal best is never proof of a story milestone.
function storyStep32(j,gift){
 const {active:a,chapter,list,friend,complete}=j;
 const step=gift?gift:chapter+1;
 const met=gift?5:list.filter(o=>o.done).length;
 const who=runnerName19(gift&&gift<4?gift:friend);
 if(gift)return {tag:'Chapter '+step+' complete',met,
  title:gift===4?'The Finish Ribbon':'Meet '+who,
  tip:gift===4?'Your last scene is ready.':'A new scene and a new runner!',
  action:gift===4?'See the finale':'Meet '+who,art:gift===4?'finish':'meadow',actor:gift===4?3:gift};
 if(complete)return {tag:'All four chapters complete',met:5,title:'More to explore',tip:'Pick a new goal in your journal.',action:'Explore farm mastery',art:'meadow',actor:idx()};
 const trail=a.site===2?trials[a.trial]:null;
 const name=trail?trail[0]:zones[a.site][1];
 const left=a.n-a.x;
 const medal=a.id.startsWith('medal');
 const title=medal?'Win a medal in '+name:a.name;
 const hint=medal?trail[1]+'. Any medal counts.':
  a.id==='race'?'Cross the ribbon at 1,200 m. Any finish counts.':
  a.id==='coins'?'Follow the paw coins. Clear a stretch to keep the coins you collect.':a.hint;
 const target=chapter===3?'The final race':'Meet '+who;
 const tag='Chapter '+step+' · '+target;
 const actor=a.runner>=0?a.runner:idx();
 const art=trail?backgrounds[trail[2][0]]:({fireflies:'woods',hidden:'pond',race:'finish',finish:'finish',step:'pond',practice:'track'})[a.id]||'meadow';
 const tip=({
  coins:left+' paw coin'+(left===1?'':'s')+' to go in Adventure.',
  race:'Cross the ribbon at 1,200 m.',
  finish:'Bring Old Tortoise across the ribbon.',
  practice:'Jump over one bale and finish.',
  trio:'Pond Friends · All in one stretch.',
  step:'Walk 400 m with Old Tortoise.',
  hidden:'Take the upper trail in Lily Pond.',
  clean:'Clear three stretches in a row.',
  secrets:'Adventure · '+a.x+' of 3 trails found.'
 })[a.id]||(medal?(a.n>1?a.x+' of '+a.n+' challenges won.':hint):
  runnerName19(actor)+' · '+a.x+' of '+a.n+' so far');
 return {tag,met,title,tip,action:'Continue story',art,actor,hint,name,medal}
}
function storyCard32(id,step,brief=false){
 const box=make('div',id);
 box.className='storyCard32';
 const art=make('div','');art.className='storyArt32';
 art.style.backgroundImage='url("'+step.art+'.webp")';
 const friend=make('img','');friend.alt='';friend.src=avatar(cast[step.actor]);art.append(friend);
 const tag=make('small','',step.tag);
 if(!brief&&step.name)tag.insertAdjacentHTML('afterbegin','<b>Next</b> ');
 const title=make('strong','',step.title);
 const dots=make('span','');dots.className='storyDots32';
 dots.setAttribute('role','img');dots.setAttribute('aria-label',step.met+' of 5 chapter goals done');
 for(let i=0;i<5;i++)dots.append(make('i','',i<step.met?'✓':''));
 box.append(art,tag,title,make('span','',brief?step.hint:step.tip),dots);
 return box
}
// Enter through a briefing so the child can read the goal, choose a lesson
// or leave. Never invoke the quick-rematch countdown for a new task.
function continueStory32(){
 if(document.hidden||reading||waitingStart25||window.story31?.active||!['home','over','menu'].includes(state))return;
 const d=data(),j=journey19(),a=j.active;
 if(d.welcome19?.length){overhead=false;home();return}
 if(j.complete){overhead=false;home();$('worldMap7').click();return}
 const step=storyStep32(j),swap=step.actor!==idx();
 if(swap&&!available(step.actor))return;
 if(!swap&&(a.site===1||a.site===2)){
  if(a.site===2)detail(a.trial);else race6();
  const body=$('panel').querySelector('.pageScroll25');
  const brief=storyCard32('storyBrief32',step,true);
  body.prepend(brief);body.scrollTop=0;
  const play=$(a.site===2?'accept':'raceStart');
  play.setAttribute('aria-describedby',brief.id);
  const target=body.querySelector('.target30');
  if(target)target.prepend('Optional · ');
  if(a.site===2){
   const goal=body.querySelector(':scope > p');
   if(goal?.textContent===trials[a.trial][1]+'.'){
    if(step.medal)goal.remove();
    else goal.prepend('For a medal · ')
   }
  }
  return
 }
 const label=runnerName19(step.actor);
 const startLabel=swap?'Play as '+label:a.site===4?'Start practice':a.site===3?'Start walk':'Start run';
 const lesson=({practice:'jump',coins:'coins',dash:'runner-1',fireflies:'lights',hidden:'fork',tongue:'runner-2',secrets:'fork',clean:'damage',step:'runner-3',shell:'runner-3'})[a.id];
 let brief;
 page(swap?'Run with '+label:step.name,'<div id="briefBody32"></div>',[homeB,button('beginStory32',startLabel,()=>{
  if(!brief.isConnected||state!=='menu'||document.hidden||waitingStart25||reading||window.story31?.active||
     data()!==d||journey19().active.id!==a.id)return;
  if(swap){
   if(!available(step.actor))return;
   profile.runner=cast[step.actor];mode=v.mode='run';save();
   if(a.site===1||a.site===2){continueStory32();return}
  }
  zones[a.site][3]()
 })]);
 const body=$('briefBody32');
 brief=storyCard32('storyBrief32',step,true);
 body.append(brief);
 $('beginStory32').setAttribute('aria-describedby',brief.id);
 const scope=goalScope07(a);
 body.append(make('p','',label+' · '+(a.n>1?a.x+' of '+a.n+' · ':'')+scope));
 if(lesson&&window.academy31){
  const teach=make('button','storyLesson32','Try the move');
  teach.className='wood';teach.onclick=()=>window.academy31.lesson(lesson);body.append(teach)
 }
}
function storyResult32(){
 const podium=$('podium24'),choices=$('panel').querySelector('.choices');
 if(!podium||!choices||$('followResult23'))return;
 const previous=g,slot=slot6,d=data(),gift=d.welcome19?.[0],j=journey19();
 const step=storyStep32(j,gift);
 const next=storyCard32('next19',step),recap=$('recapScroll24');
 // Keep the spoken line in view. Move the original reader action, preserving
 // page, bookmark and focus. A new chapter still gets first billing.
 const lead=[];
 if(!caption13.hidden&&recap.contains(caption13))lead.push(caption13);
 const reward=$('readNow23')?.closest('#reward7');
 if(reward){
  reward.classList.add('earnedPage31');
  if(gift)lead.push(next,reward);else lead.push(reward,next)
 }else lead.push(next);
 podium.after(...lead);
 const farm=$('menu'),retry=choices.querySelector('#rematch07,#practiceAgain,#dailyAgain,#replay');
 const more=make('div','moreRoutes32');
 for(const el of choices.querySelectorAll('#practiceGo,#browse,#swapRunner')){
  el.className='wood';
  if(el.id!=='practiceGo'||gift||j.complete||j.active.site!==0||j.active.runner>=0)more.append(el)
 }
 more.append($('recapModes28'));recap.append(more);
 const go=make('button','followResult23',step.action+' <span aria-hidden="true">›</span>');
 go.className='primary';
 go.setAttribute('aria-describedby','verdict24 next19');
 go.onclick=()=>{
  if(!go.isConnected||state!=='over'||document.hidden||reading||waitingStart25||window.story31?.active||
     slot6!==slot||data()!==d||g!==previous)return;
  go.focus({preventScroll:true});click();continueStory32()
 };
 farm.className='wood';farm.innerHTML=svg('home')+' Farm';
 retry.className='wood';retry.setAttribute('aria-describedby','verdict24');
 choices.classList.add('storyActions32');choices.replaceChildren(go,farm,retry);
 recap.scrollTop=0;go.focus({preventScroll:true})
}
function follow19(){
 if(data().welcome19?.length){overhead=false;home();return}
 const d=data(),a=journey19().active;if(!a)return;
 if(a.runner>=0&&a.runner!==idx()){
  page('Run with '+runnerName19(a.runner),'<img class="portrait" src="'+avatar(cast[a.runner])+'" alt=""><p>'+a.name+'</p><p>'+a.hint+'</p>',[homeB,button('switch19','Switch & follow',()=>{profile.runner=cast[a.runner];mode=v.mode='run';save();follow19()})]);return
 }
 d.hide19=false;overhead=false;home();farmWorld.go(a.site,false);
}
function goalScope07(a){
 if(['looks','today','record'].includes(a.id))return '';
 if(a.id==='clean'||a.id==='trio'||a.n===1)return 'In one run';
 return 'Adds up across runs'
}
function chooseGoal07(id){
 const d=data(),{list,active,complete}=journey19();
 const item=list.find(o=>o.id===id&&!o.done);
 if(!item||active?.id==='practice'||id==='finish')return;
 if(complete){
  if(d.pick19===id)delete d.pick19;else d.pick19=id
 }else if(pinnedGoal07.get(d)===id)pinnedGoal07.delete(d);
 else pinnedGoal07.set(d,id);
 d.hide19=false;queue6();paint19();farmWorld.refresh();
 // Rebuilding the list removes the original focused button. Restore focus
 // in the same dialog and bring the selected hint into view, even on phones.
 $('take19').focus({preventScroll:true});$('plan19').scrollIntoView?.({block:'start'})
}
function paint19(){
 const d=data(),{active:a,chapter,list,title,friend,complete}=journey19();
 destination19=!a||d.hide19?-1:a.site;
 if(!a){$('quest19').innerHTML=$('plan19').innerHTML='';return}
 const img='<img alt="" src="'+avatar(cast[friend])+'">';
 const progressText=a.n>1?' · '+a.x+'/'+a.n:'';
 const place=zones[a.site][0],who=a.runner>=0?runnerName19(a.runner)+' · ':'';
 const pin=complete?d.pick19:pinnedGoal07.get(d),picked=pin===a.id;
 const theme=complete?'Farm mastery':chapter===3?'The final race':'Meet '+runnerName19(friend);
 $('quest19').innerHTML='<button id="journal19" aria-label="Open adventure journal">'+img+(d.hide19?'':'<span><strong>'+theme+'</strong><small>'+a.name+progressText+'</small><em>'+place+'</em></span>')+'</button>'+(d.hide19?'':'<button id="walk19">'+(complete?'Follow':'Play')+'</button>');
 bind('journal19',()=>$('worldMap7').click());if(!d.hide19){
  bind('walk19',complete?follow19:continueStory32);
  if(!complete)$('walk19').setAttribute('aria-label','Play story task · '+a.name)
 }
 const finished=list.filter(o=>o.done).length,scope=goalScope07(a);
 const milestones=complete?'':'<div class="marks07" aria-hidden="true">'+list.map(o=>'<i class="'+(o.done?'met07':o===a?'active07':'')+'"></i>').join('')+'</div>';
 const subtitle=complete?'Adventure complete':'Chapter '+(chapter+1)+' of 4 · '+finished+' of '+list.length+' done';
 const rows=list.map(o=>{
   const locked=!o.done&&o!==a&&(o.id==='finish'||a.id==='practice');
   const label=o.name+(o.n>1?' · '+o.x+'/'+o.n:'');
   if(o===a&&(o.id==='practice'||o.id==='finish'))return '<div class="now19">'+label+'</div>';
   if(o.done||locked)return '<div class="'+(o.done?'earned07':'later07')+'">'+(o.done?'✓ ':'')+label+(locked?'<small>'+(o.id==='finish'?'Finish the other goals first':'Try Practice first')+'</small>':'')+'</div>';
   const selected=pin===o.id;
   return '<button data-pick="'+o.id+'" class="'+(o===a?'now19':'')+'" aria-pressed="'+selected+'"><span>'+label+'</span><small>'+(selected?'Unpin':'Pin')+'</small></button>'
 }).join('');
 const choose=a.id==='practice'||a.id==='finish'?'Chapter goals':complete?'Choose a goal':'Choose a goal for this visit';
 const action=complete?(a.runner>=0&&a.runner!==idx()?'Choose runner':farmWorld.direct?'Go there':'Follow trail'):'Continue story';
 $('plan19').innerHTML='<div class="hero19">'+img+'<div><small>'+subtitle+'</small><strong>'+title+'</strong></div></div>'+milestones+
  '<div class="goal07" aria-live="polite"><small>'+(picked?'Pinned · ':'')+who+place+'</small><b>'+a.name+progressText+'</b>'+
  '<p>'+a.hint+'</p>'+(scope?'<small class="scope21">'+scope+'</small>':'')+'</div>'+
  '<div class="actions19"><button id="take19">'+action+'</button><button id="hide19">'+(d.hide19?'Show trail':'Hide trail')+'</button></div>'+
  '<button id="goals07" aria-expanded="false" aria-controls="list07">'+choose+'</button><div class="steps19" id="list07" hidden>'+rows+'</div>';
 if(window.story31){
  const episode=complete?5:chapter+1;
  $('plan19').insertAdjacentHTML('beforeend',window.story31.chapterLink(episode));
  bind('watchChapter31',()=>window.story31.film(episode))
 }
 const close=()=>$('worldCloseRoutes7').click();
 bind('take19',()=>{close();if(complete)follow19();else continueStory32()});
 bind('hide19',()=>{d.hide19=!d.hide19;close();persist6();paint19();farmWorld.refresh()});
 bind('goals07',()=>{
  const list=$('list07');list.hidden=!list.hidden;
  $('goals07').setAttribute('aria-expanded',String(!list.hidden));
  if(!list.hidden)$('goals07').scrollIntoView?.({block:'start'})
 });
 $('plan19').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{click();chooseGoal07(b.dataset.pick)});
 $('worldRoutesList7').querySelectorAll('[data-route]').forEach((b,i)=>b.classList.toggle('goal19',i===destination19));
}
function completeTitle20(a){return a.id==='finish'?'Final race':zones[a.site][0]}
function welcome19(){
 const d=data(),k=d.welcome19?.[0];if(!k||!$('modal').hidden||reading)return;
 const finale=k===4,tag=finale?'One step, then another':runnerName19(k)+' has joined the race!';
 const box=make('section','welcome19','<article><small>'+(finale?'Adventure complete':'A new farm friend')+'</small><img src="'+(finale?'finish.webp':avatar(cast[k]))+'" alt=""><h2>'+tag+'</h2><p>'+(finale?'All four friends made it to the ribbon.':skills[k])+'</p><button class="primary" id="play19">'+(finale?'Explore farm mastery':'Play as '+runnerName19(k))+'</button><button class="wood" id="keep19">'+(finale?'Back to the farm':'Keep playing as '+profile.runner)+'</button></article>');
 const play=box.querySelector('#play19');
 if(window.story31){
  play.insertAdjacentHTML('beforebegin',window.story31.hero(k+1));
  box.querySelector('#watchStory31').onclick=()=>window.story31.film(k+1)
 }
 if(!finale&&window.academy31){
  const tryIt=make('button','learnFriend31','Try '+runnerName19(k)+'’s power');
  tryIt.className='wood';tryIt.onclick=()=>window.academy31.lesson('runner-'+k);play.before(tryIt)
 }
 if(reduced)box.querySelector('article').classList.add('still19');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',tag);$('app').append(box);root.inert=true;paper();if(!finale)voice('win',k);
 dismissCue13();say(finale?75:70+k,true);
 function finish(use){
  if(!box.isConnected||data()!==d||window.story31?.active)return;
  dismissCue13();$('app').append(caption13);box.remove();root.inert=false;d.welcome19.shift();
  if(use&&!finale&&available(k)){profile.runner=cast[k];mode=v.mode='run';save()}
  persist6();render();
  if(use&&!d.welcome19.length){
   if(finale)$('worldMap7').click();else continueStory32()
  }
 }
 bind('play19',()=>finish(true));bind('keep19',()=>finish(false));$('play19').focus({preventScroll:true});
 box.onkeydown=e=>{
  if(e.key==='Escape')finish(false);
  if(e.key==='Tab'){
   e.preventDefault();
   const buttons=[...box.querySelectorAll('button')],position=buttons.indexOf(document.activeElement);
   buttons[(position+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
  }
  e.stopPropagation()
 }
}

window.pause19=()=>{
 if(g?.challenge24&&!g.nonRanked){
  const rule=g.challenge24,skill=challengeSkill24(rule,g);
  return '<p class="recap13">Gold · '+g.coins+'/'+rule.gold+' coins · '+skill.got+'/'+skill.label(skill.need)+' · '+g.inputs20+'/'+rule.jumps+' jumps · '+(g.hits?'Hit':'No hits')+'</p>'
 }
 const {title,active:a}=journey19();return a?'<p class="recap13">'+title+' · '+a.name+' ('+a.x+'/'+a.n+')</p>':''};
const zones=[
 ['Starting Gate','Adventure Run',11,adventure6,'hen','Run as far as you can.'],
 ['Race Ribbon','Barnyard Race',5,race6,'ribbon','Race 1,200 metres.'],
 ['Challenge Barn','Challenges',0,challenges,'pig','Twenty trails to master.'],
 ['Tortoise’s Pond','One Step',2,step6,'tortoise','Take a quieter 400 m walk.'],
 ['Practice Patch','Practice',6,practice6,'duck','Learn to jump and collect.'],
 ['Storybook Shed','Storybook',8,library,'story/00','Read along with Joshua.'],
 ['General Store','Store',0,()=>shop(),'rooster','Try a new look.'],
 ['Farmhouse','Friends',11,()=>runners(),'frog-run','Pick your racing friend.'],
 ['Trophy Fence','Trophies',5,fence,'coin','See your best runs.'],
 ['Community Board','Gazette',8,board,'baby','Play today’s challenge.']
];
locations6[5].action=library;locations6[5].hint='Read A Dog Named Frog with Joshua.';locations6[7].action=fence;
const root=make('div','farm7',`<canvas id="worldScene7" aria-label="First-person illustrated farm. Use arrows or W A S D to explore, or open the route map." tabindex="0"></canvas>
<div id="worldLoading13" role="status"><span>Opening the farm…</span></div>
<header id="worldHeader25"><button id="friend7" aria-label="Choose your runner"><canvas width="320" height="258" id="face7"></canvas><span></span></button><button id="purse7" aria-label="Open General Store">${coin}<b></b></button><button id="shelf7" aria-label="Storybook"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/></svg><span></span></button><button id="options7" aria-label="Settings"><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M3 6H8M13 6H21M3 17H13M18 17H21"/><circle cx="10.5" cy="6" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg></button></header>
<div id="quest19"></div><div id="worldTitle7"><strong>Frog’s Farm Dash</strong><span>ONE STEP, THEN ANOTHER</span></div>
<button id="worldMap7" aria-label="Open farm route map"><canvas width="112" height="112" id="worldMapCanvas7"></canvas><span>Map</span></button>
<div id="worldControls7"><div id="stick8" role="group" aria-label="Drag to walk and turn"><i></i></div><div class="worldPad7"  aria-label="Walking controls"><button id="worldFwd7" aria-label="Walk forward">▲</button><button id="worldLeft7" aria-label="Turn left">◀</button><button id="worldRight7" aria-label="Turn right">▶</button><button id="worldBack7" aria-label="Walk backward">▼</button></div>
<div id="worldPrompt7"><div id="worldPlace7">Explore the farm</div><div id="worldDetail7">Find a sign</div><button id="worldEnter7">Explore the farm</button></div>
<div class="worldSide7"><button id="guide7" aria-label="Gameplay guide">? <span>Guide</span></button></div></div>
<div id="tip7">Tap ground to walk · Drag to look · Tap a sign</div>
<div id="worldRoutes7" hidden><section role="dialog" aria-modal="true" aria-label="Farm destinations"><div class="routesHead7"><div><h2 id="worldHeading25">Adventure journal</h2><p id="worldIntro25" hidden>Tap a stop to visit it directly.</p></div><button id="worldMenu25" aria-label="Farm menu" hidden>☰ Menu</button><button id="worldCloseRoutes7" aria-label="Close map">×</button></div><div id="plan19"></div><h3 id="worldSubtitle25">Farm map</h3><div id="worldRoutesList7"></div><button id="map7">View illustrated map</button></section></div>`);
$('title').append(root);hub.hidden=true;
const shortcuts=make('nav','short7','<button id="eye7">Farm view</button><button id="store7">Store</button><button id="community7">Daily & relay</button>');
$('hubSide').prepend(shortcuts);
bind('eye7',()=>map(false));bind('store7',()=>shop());bind('community7',board);
function msg(i){
 let d=data();return [best?best+' m personal best':'Follow the paw coins',runnerTime23(profile.runner)?'Best '+preciseTime17(runnerTime23(profile.runner)):'Twelve locations',won()+' / 20 medals',available(3)?'One step, then another':'Meet Old Tortoise',d.intro?'Try a clean run':pages()?'Learn to jump':'Earn your first page',pages()>d.read?'New pages waiting!':pages()+' / 34 pages',d.ward15.owned.length+' / 32 shop looks',profile.runner+' selected',count(p.master)+' / 12 ribbons',trials[dayId6()][0]][i]
}
const farmWorld=window.createFarmWorld(root,{
 guide:()=>destination19,follow:follow19,ribbons:()=>count(p.master),runner:idx,sensitivity:()=>data().turn8||1,distance:d=>{proximity8=.38+.62*Math.max(0,1-d/14);if(performance.now()>=nextAmbient11){nextAmbient11=performance.now()+650;syncAudio()}},reduced:()=>reduced,live:()=>state==='home'&&!overhead&&!reading&&$('modal').hidden&&!document.hidden,
 save:(pose,key)=>{if(key===slot6){data().pose=pose;queue6()}},detail:msg,action:i=>i===2&&destination19===2&&journey19().active?.trial>=0?trials[journey19().active.trial][0]:['Adventure Run','Barnyard Race','Choose a Challenge','One Step','Start Practice','Open Storybook','Browse Store','Choose a Runner','View Trophies','Daily & Relay'][i],
 near:i=>{focus=i;data().location=i;syncAudio()},hint:i=>{say([0,0,49,0,0,62,52,4,0,0][i],true);paper()},
 arrive:i=>{focus=i;data().location=i;queue6();if(i===7)sample(idx(),1,'arrival')},
 foot:()=>voice('foot',idx()),
 enter:i=>{farmWorld.save();data().location=i;queue6();focus=i;runKind6='';click();const a=journey19().active;
 if(i===2&&destination19===2&&a?.trial>=0){
  // Keep a real challenge list beneath the suggested goal. Otherwise the
  // only way to play a different challenge is to hide the trail first.
  challenges();$('trial'+a.trial)?.focus();detail(a.trial);return
 }
 zones[i][3]()}
});


function map(on){if(on)farmWorld.stop();overhead=on;root.hidden=on;hub.hidden=!on;hubRender6();if(on)wakeHub6();$('hubProgress').textContent=pages()+' / 34 pages · '+wallet()+' coins · '+count(v.secrets)+' / 6 trails';if(on)world6.focus({preventScroll:true});else render()}
// The profile and fitting room only wait for the selected runner's own art.
function runnerReady23(k){
 const im=art[runnerPlatesRC[k]];
 return im.complete&&im.naturalWidth>2
}
function paintFace23(){
 const k=idx(),face=$('face7'),look=wear15(k);
 if(!face)return;
 let pen;
 try{pen=face.getContext('2d')}catch{}
 if(!pen||!runnerReady23(k)||!model(pen,k,look,0,0)){
  pen?.clearRect(0,0,320,258);
  const uri=look?artPathRC('wardrobe16/'+look.id+'-thumb.webp'):avatar(cast[k]);
  face.style.background='url("'+uri+'") center/contain no-repeat'
 }else face.style.background='none'
}
function render(){
 const d=data();reconcile19();paint19();
 if(d.welcome19?.length&&!document.getElementById('welcome19'))welcome19();
 root.dataset.skin=v.skin||0;root.dataset.pad=data().pad8?'keys':'stick';root.dataset.hand=data().left8!==false?'left':'right';
 $('friend7').lastChild.textContent=profile.runner;$('purse7').lastChild.textContent=wallet();$('shelf7').lastChild.textContent=pages()+'/34';$('shelf7').classList.toggle('unread',pages()>d.read);
 paintFace23();
 const runner=idx(),owner=data();
 loadRunner11(runner,wear15(runner)).then(()=>{
  if(state==='home'&&runner===idx()&&owner===data())paintFace23()
 },()=>{if(state==='home'&&runner===idx()&&owner===data())assetNotice11()});
 if(!overhead){
  farmWorld.start(d.pose,d.location,slot6);farmWorld.refresh();
  if(engaged20&&!d.welcome19?.length)requestAnimationFrame(()=>{
   if(state==='home'&&!overhead&&!root.inert&&$('modal').hidden&&!farmWorld.direct)say(extra6.runs?2:70,true)
  })
 }
 syncAudio()
}
function rotate(n){farmWorld.go((focus+n+zones.length)%zones.length)}
bind('friend7',()=>{runners();say(4,true)});bind('purse7',()=>shop());bind('shelf7',library);bind('options7',()=>settings());bind('worldMenu25',()=>$('options7').click());bind('map7',()=>map(true));bind('guide7',fieldGuide6);
const key6=window.hub6Key;window.hub6Key=e=>{
 if(reading){
  if(e.key==='Escape')closeBook();
  else if(e.code==='KeyM'&&!e.repeat&&!e.target?.closest?.('input,select,video')){e.preventDefault();mute()}
  else if(!e.target?.closest?.('input,select,video')){
   if(e.key==='ArrowLeft')$('prev7')?.click();else if(e.key==='ArrowRight')$('next7')?.click()
  }
  return true
 }
 if(root.inert===true)return true;
 if(state!=='home')return false;if(overhead)return key6(e);return farmWorld.key(e)
};
const oldHome=home;home=function(){cancelStart20();shopUndo15=null;shopConfirm15='';oldHome();focus=data().location;map(overhead);syncAudio()};
addEventListener('pagehide',()=>{if(!window.farmRestoring11){interruptBook11();quietBarks20();ambient.pause();dismissCue13();farmWorld.save();persist6()}});
const settings6=settings;settings=function(){settings6();let box=make('div','sound7','<label>Ambience <input type="range" id="amb7" value="'+data().amb+'"></label><label>Story voice <input type="range" id="narr7" value="'+data().narr+'"></label><button class="wood" id="ghost7">Race ghost · '+(data().ghost?'On':'Off')+'</button><button class="wood" id="family7">Farm saves</button>');$('panel').querySelector('.choices').before(box);
 if(window.farmVoice&&Object.keys(window.farmVoice).length){let el=make('label','guideVolume7','Guide voice <input type="range" aria-label="Guide voice volume" value="'+(data().guide??94)+'">');el.firstElementChild.oninput=e=>{data().guide=+e.target.value;syncAudio();queue6()};box.append(el)}
 let cc=make('label','captionSetting13','<span>Guide captions</span><input type="checkbox" '+(data().captions13!==false?'checked':'')+'>');cc.lastElementChild.onchange=e=>{data().captions13=e.target.checked;queue6();captionPlace13()};box.append(cc);
 for(let key of ['amb','narr'])$(key+'7').oninput=e=>{data()[key]=+e.target.value;queue6();syncAudio()};
 let controls=make('div','prefs8','<label>Turning speed <input id="turn8" type="range" min="50" max="150" value="'+Math.round((data().turn8||1)*100)+'"></label><button class="wood" id="pad8">'+(data().pad8?'Use thumbstick':'Use arrows')+'</button><button class="wood" id="hand8">'+(data().left8!==false?'Move on right':'Move on left')+'</button>');box.append(controls);
 // One scroll surface; put the voice and caption settings together at the top.
 const list=$('panel').querySelector('.list');
 const audioHeading=make('h3','audioHeading13','Audio & captions'),playHeading=make('h3','playHeading13','Play & accessibility');
 box.prepend(audioHeading,$('quiet'),$('guideVolume7'),$('captionSetting13'),$('volume').parentElement,$('fx').parentElement);
 list.before(box);list.prepend(playHeading);list.append($('ghost7'),$('family7'),controls);
 $('panel').classList.add('settings13');
 const note=$('panel').querySelector('.note');if(note)note.textContent='Little Paws offers a gentler pace and separate records. Three farm saves are kept on this device. Unlock sky colors with art cards.';

 $('turn8').oninput=e=>{data().turn8=+e.target.value/100;queue6()};
 for(let [id,k] of [['pad8','pad8'],['hand8','left8']])bind(id,()=>{data()[k]=k==='left8'?data()[k]===false:!data()[k];persist6();settings()});
 bind('ghost7',()=>{data().ghost=!data().ghost;persist6();settings()});bind('family7',profiles6)
};
// Download the current in-memory snapshot even if this tab has lost write
// access. Exporting must never write back to storage or overwrite another tab.
function export23(){
 const damaged=farmStore23.problem==='damaged',slots=slots6.slice();
 slots[slot6]=snapshot6();
 const candidate={version:7,active:slot6,slots};
 const invalid=!damaged&&!parseFarm24(JSON.stringify(candidate),7);
 const output=damaged?farmStore23.diagnostic():invalid?{diagnostic:true,session:candidate}:candidate;
 const a=make('a','');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(output)],{type:'application/json'}));
 a.download=damaged||invalid?'Frog-Recovery-Data.json':farmStore23.guest||!farmStore23.hasSnapshot?'Frog-Guest-Farms.json':'Frog-Farm-Backups.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function farmSummary25(slot,i){
 return 'Farm '+(i+1)+' · '+slot.profile.runner+' · '+slot.p.coins+' pickups · '+slot.v.medals.filter(Boolean).length+' medals'
}
function restore24(candidate,recover=false,partial=null){
 if(!candidate)throw Error();
 if(!farmStore23.current(true)){alert(farmStore23.message+' Nothing was restored.');return}
 const action=partial?'Recover readable farms? Unreadable farms will start empty.':recover?'Undo the last restore on all three farms?':'Replace all three farms with this backup?';
 const preview=candidate.slots.map((slot,i)=>partial&&!partial[i]?'Farm '+(i+1)+' · starts empty':farmSummary25(slot,i));
 const prior=farmStore23.partial;
 const warning=prior?'\n\nWe will keep the original data separately.':'';
 if(!confirm(action+'\n\n'+preview.join('\n')+warning))return;
 clearTimeout(saveTimer6);
 if(!farmStore23.write(JSON.stringify(candidate),true)){
  window.farmRestoring11=false;
  alert(farmStore23.problem==='damaged'?'Could not safely keep both copies. Free up space and retry. Nothing was restored.':farmStore23.message+' Your backup was not restored.');return
 }
 window.farmRestoring11=restoring=true;location.reload()
}
let chooseGuest25;
const prof6=profiles6;profiles6=function(){
 if(farmStore23.guest&&chooseGuest25)return chooseGuest25();
 prof6();
 const safe=farmStore23.safe;
 const box=make('div','backup7','<button id="export7" class="wood">'+(farmStore23.partial?'Download diagnostic data':'Save backup')+'</button> <button id="import7" class="wood">Restore backup</button><input hidden type="file" id="file7" accept=".json">'+
  (safe?'<button id="recover24" class="wood">Undo last restore</button>':'')+
  (farmStore23.problem?'<p role="status">'+farmStore23.message+'</p><button id="retryBackup24" class="wood">Retry save</button>':''));
 $('panel').append(box);
 bind('export7',export23);bind('import7',()=>$('file7').click());
 if(safe)bind('recover24',()=>restore24(safe,true));
 if(farmStore23.problem)bind('retryBackup24',()=>{if(persist6())profiles6();else alert(farmStore23.message)});
 $('file7').onchange=import24;
};
async function import24(e){
 const file=e.target.files?.[0];e.target.value='';
 if(!file)return;
 try{
  if(file.size>3500000)throw Error();
  restore24(parseFarm24(await file.text(),7))
 }catch{alert('Could not restore that file. Your current farms are unchanged.')}
}
let restoring=false;addEventListener('visibilitychange',e=>{if(restoring)e.stopImmediatePropagation()},true);
// Keep the reader's private playback state inside its owning module.
window.installFarmPolish14?.({
 data,narr,practiceBale,
 get current(){return current},get sourcePage(){return sourcePage},
 get textMode(){return textMode},set textMode(v){textMode=v},
 get reader(){return reader},set reader(v){reader=v},
 get showPage(){return showPage},set showPage(v){showPage=v}
});
reconcile19();
if(!window.cover21){focus=data().location;persist6();render()}else focus=data().location;
// V23 · shared navigation, profile transactions and session controls.
let setBookOrigin23=()=>{};
if(window.cover21){
 homeB[3]=()=>home();
 const cover=window.cover21,panel=$('panel'),dialog=$('modal'),history=[],oldModal21=modal,goHome=home,launch=start;
 let origin='title',scene='',sceneState='menu',pendingSave=0;
 function toast21(msg){clearTimeout(pendingSave);const el=$('save21');el.hidden=false;el.textContent=msg;pendingSave=setTimeout(()=>el.hidden=true,2400)}
 function preferences21(){
  document.body.classList.toggle('calm21',!!reduced);
  document.body.classList.toggle('large21',!!data().large21);
  document.body.dataset.sky21=v.skin||0
 }
 function flush(){return persist6()}
 function clear21(){if(activeCue13?.replay||activeCue13?.preview)dismissCue13();window.pauseMenu23=false;history.length=0;scene=''}
 // Check again on focus, including pages restored from the browser's page cache.
 // Preserve the older tab in memory until the player has a chance to export it.
 let conflictShown=false;
 function showConflict23(){
  if(farmStore23.problem!=='changed'||document.hidden||conflictShown)return;
  if(alert24?.open)alert24.close();
  if(window.story31?.active)window.story31.close();
  conflictShown=true;cancelStart20();pause();
  if(reading)interruptBook11();
  const prompt=make('dialog','conflict23','<h2 id="conflictHeading23">Farm saved in another tab</h2><p>Reload to see the latest farm. You can download this copy first, or play as a guest without changing any saved farm.</p><button id="copy23">Download this copy</button><button id="reload23">Reload latest farm</button><button id="stay23">Keep playing without saving</button>');
  prompt.setAttribute('aria-labelledby','conflictHeading23');document.body.append(prompt);
  $('copy23').onclick=export23;$('reload23').onclick=()=>location.reload();$('stay23').onclick=()=>playGuest25(prompt);
  prompt.oncancel=()=>{pendingSlot25=null};
  prompt.onclose=()=>{conflictShown=false;prompt.remove()};prompt.showModal()
 }
 window.farmConflict23=()=>{
  // Direct Play has no panel underneath its loading dialog. Restore the
  // title before offering recovery so Escape or guest play cannot strand it.
  if(waitingStart25)stopPendingRC(true);else cancelStart20();
  setTimeout(showConflict23,0)
 };
 function showConflictAgain23(){conflictShown=false;showConflict23()}
 // One interruption per unsaved session and one at each new finish line.
 // A scheduled prompt runs after any store or slot transaction has rolled back.
 let pendingSlot25=null,alert24=null,dismissed24=null,retryTimer24=0;
 function refreshGuest25(){
  if(scene==='Settings')settings();
  else if(scene==='Game data')settingsPage(3);
  else if(scene==='Farm menu')farmMenu();
  else if(scene==='New Game'||scene==='Load Game')slots(scene==='New Game');
  else return false;
  return true
 }
 function playGuest25(prompt){
  const request=pendingSlot25;
  pendingSlot25=null;clearTimeout(retryTimer24);farmStore23.beginGuest();prompt.close();
  $('cover21').hidden=true;$('app').inert=false;
  if(request)return swap(request.i,request.slot);
  if(refreshGuest25())return;
  if(state==='cover'){clear21();overhead=false;if(needsWelcome25())welcomeFromTitle11();else home()}
  else toast21(farmStore23.message)
 }
 function readable25(found){
  const numbers=found.flatMap((ok,i)=>ok?[i+1]:[]);
  return numbers.length?'Readable farms · '+numbers.join(', '):'No readable farms found.'
 }
 function showUnsaved24(force=false){
  const problem=farmStore23.problem;
  if(problem==='changed'){alert24?.close();showConflict23();return}
  if(!['unavailable','damaged','invalid'].includes(problem)||document.hidden||alert24?.open)return;
  const checkpoint=data().lastRun24?.id||'opening';
  if(!force&&dismissed24===checkpoint)return;
  if(waitingStart25&&cancelOrigin11){stopPendingRC(true);return}
  cancelStart20();pause();
  if(reading)interruptBook11();
  const damaged=problem==='damaged',invalid=problem==='invalid',partial=farmStore23.partial,canRecover=partial?.found.includes(true);
  const prompt=alert24=make('dialog','unsaved24',
   '<h2 id="saveHeading24">'+(damaged?'Review your farm saves':'Your progress isn’t saved yet')+'</h2>'+
   '<p id="saveReason24" role="status">'+(damaged?'Your save could not be opened. The original data stays on this device. '+readable25(partial.found):
    invalid?farmStore23.message:farmStore23.hasSnapshot?'Keep this window open. Free up space or allow browser storage, then retry. You can also download all three farms now.':
    'We couldn’t read this device’s storage. Allow storage and retry, or play as a guest. A download includes only this session.')+'</p>'+
   (damaged?(canRecover?'<button id="salvage25">Recover readable farms</button>':'')+'<button id="import24">Restore a backup</button><input id="repair24" hidden type="file" accept=".json"><button id="fresh24">Start fresh &amp; save</button>':'<button id="retrySave24">Retry save</button>')+
   '<button id="download24">'+(damaged||invalid?'Download diagnostic data':farmStore23.hasSnapshot?'Download this copy':'Download this session')+'</button><button id="stay24">Keep playing without saving</button>'+
   (state==='cover'?'<button id="closeSave11">Back to title</button>':'')+
   (damaged||invalid?'<p>Diagnostic data keeps a copy for repair. It can’t be loaded as a backup.</p>':''));
  prompt.setAttribute('aria-labelledby','saveHeading24');document.body.append(prompt);
  if($('closeSave11'))$('closeSave11').onclick=()=>{pendingSlot25=null;prompt.close()};
  if(damaged){
   if(canRecover)$('salvage25').onclick=()=>restore24(partial.db,false,partial.found);
   $('fresh24').onclick=()=>{
    if(!farmStore23.fresh(pendingSlot25?.i??0)){
     if(farmStore23.problem==='changed')return showUnsaved24(true);
     $('saveReason24').textContent='No space for a new save. Free up storage and try again, or play without saving.';
     return
    }
    pendingSlot25=null;prompt.close();$('cover21').hidden=true;$('app').inert=false;clear21();g=null;preferences21();
    extra6.played21=Date.now();data();flush();overhead=false;welcomeFromTitle11()
   };
   $('import24').onclick=()=>$('repair24').click();$('repair24').onchange=import24
  }else $('retrySave24').onclick=()=>{
   const request=pendingSlot25;
   if(flush()){
    pendingSlot25=null;prompt.close();toast21('Progress saved');
    if(request)return request.replace?replace(request.i,request.restore):swap(request.i);
    if(state==='cover'){cover.title();$('status21').textContent='✓ Progress saved'}
   }else if(farmStore23.problem==='changed')showUnsaved24(true);
   else $('saveReason24').textContent=farmStore23.problem==='invalid'?farmStore23.message:'Still unable to save. Download a copy before you leave this window.'
  };
  $('download24').onclick=export23;$('stay24').onclick=()=>playGuest25(prompt);
  prompt.oncancel=()=>{pendingSlot25=null};
  prompt.onclose=()=>{
   if(farmStore23.problem&&!farmStore23.guest)dismissed24=checkpoint;
   prompt.remove();if(alert24===prompt)alert24=null
  };
  prompt.showModal()
 }
 window.farmSave24=saved=>{
  clearTimeout(retryTimer24);
  if(saved){
   pendingSlot25=null;dismissed24=null;
   if(g?.runId24&&g.runId24===data().lastRun24?.id)g.saved24=true;
   if(alert24?.open)alert24.close();
   return
  }
  retryTimer24=setTimeout(()=>showUnsaved24(),0)
 };
 function checkFarm23(){farmStore23.current();showUnsaved24()}
 addEventListener('focus',checkFarm23);addEventListener('pageshow',checkFarm23);
 if(farmStore23.problem==='changed')window.farmConflict23();
 // A title visit hides the app as a whole. Retire the individual controls
 // too, since opening Settings or Help makes that same app visible again.
 function retireRace37(){
  clearJump23();
  $('app').removeAttribute('data-trail27');
  for(const id of ['hold','hud','dash','fork','raceLine','jump14','coach14','startHint'])$(id).hidden=true;
  for(const id of ['place','points','tip','toast','feedback6','count21']){
   const el=$(id);el.hidden=true;el.textContent=''
  }
 }
 function toTitle(){
  restoreFarm28();
  cancelStart20();farmWorld.stop();dismissCue13();quietBarks20();retireRace37();
  const saved=flush();clear21();state='cover';g=null;runKind6='';relay6=null;overhead=false;
  dialog.hidden=true;$('title').hidden=true;ambient.pause();clearInterval(mixTimer);cover.raceTheme=false;titleMusic();
  $('save21').hidden=true;cover.title();if(!saved)showUnsaved24();if(saved&&!farmStore23.problem){const el=$('status21');el.textContent='✓ Progress saved';setTimeout(()=>{if(el.textContent==='✓ Progress saved')el.textContent=''},1500)}else $('status21').textContent=farmStore23.message
 }
 home=function(){restoreFarm28();clear21();document.body.classList.remove('interior21');origin='farm';extra6.played21=Date.now();preferences21();goHome();flush();
  if(farmStore23.problem)toast21(farmStore23.message);else if(farmStore23.recovered)toast21('Your farm was recovered from a backup.')};
 // A transition owns its originating screen and save. No queued work can
 // begin a race after navigation, profile changes, interruption or a retry.
 function openPractice11(){
  state='menu';dialog.hidden=true;practice6()
 }
 start=function(previous07,lesson=null){
  if(document.hidden||waitingStart25||state==='run')return;
  const direct=state==='menu'&&origin==='title'&&dialog.hidden;
  const selected=idx(),player=lesson===-1?3:selected,look=wear15(player),farm=data(),source=state,slot=slot6;
  const kind=runKind6,raceMode=mode,course=mission,sourceScene=scene;
  const short=raceMode==='trial'&&course===10;
  const plan=coursePlan11(short);
  if(!short)plan.optional.push('world/mesh-hd/house-boards.webp',...leafFiles11);
  const required=[...new Set([...runnerFiles11(player,look),...plan.required])];
  plan.optional=plan.optional.filter(src=>!required.includes(src));
  const current=()=>!document.hidden&&state===source&&scene===sourceScene&&slot6===slot&&
   data()===farm&&selected===idx()&&look===wear15(player)&&kind===runKind6&&mode===raceMode&&course===mission;
  function enter(){
   // Reuse the verified coin surface for the HUD, including after a
   // network retry. A broken DOM thumbnail must not outlive recovery.
   if(!art.coin.isConnected){
    art.coin.alt='Paw coins';$('paws').querySelector('img').replaceWith(art.coin)
   }
   ready=true;clear21();document.body.classList.remove('interior21');origin='farm';
   if(lesson!==null){
    clearTimeout(saveTimer6);
    rehearsal28={id:lesson,original:snapshot6()};
    profile.runner=cast[player]
   }else extra6.played21=Date.now();
   launch(previous07);
   if(lesson!==null){
    g.nonRanked=true;$('lives').hidden=true;
    if(lesson>=0){dismissCue13();g.wait=0;cross(lesson)}
   }
   if(state==='run')canvas.focus({preventScroll:true})
  }
  function prepare(){
   const token=++pending20;
   waitingStart25=true;cancelOrigin11=direct?toTitle:null;
   waitBox11.hidden=false;waitBox11.dataset.direct=String(direct);
   const retry=$('retryTrail11'),message=$('trailMessage11'),hint=$('trailHelp11');
   message.textContent=kind==='practice'?'Getting Practice ready…':'Getting the trail ready…';
   hint.textContent=kind==='practice'&&!farm.intro?'Jump over a bale and finish to earn 20 bonus coins and open your storybook.':'Follow the paw coins. Jump over hay. Carrots restore a heart.';
   waitBox11.style.setProperty('--loadingArt30','url("'+avatar(cast[player])+'")');
   if(lesson!=null&&lesson>=0)hint.textContent=tasks[lesson];
   else if(kind==='relay')hint.textContent='Pass the device after the first run. Both players get the same course.';
   else if(raceMode==='cup')hint.textContent='Time your jumps at the edge of each obstacle. Gold takes speed and precision.';
   else if(raceMode==='trial'&&kind!=='practice')hint.textContent=trials[course][1];
   retry.hidden=true;retry.onclick=null;
   if(!waitBox11.open)waitBox11.showModal();
   $('cancelTrail24').focus({preventScroll:true});
   const meter=$('trailProgress37');
   meter.max=required.length;meter.value=0;meter.hidden=false;
   const work=required.map(src=>loadImage11(src,5).then(()=>{
    if(token===pending20)meter.value++
   }));
   for(const src of plan.optional)loadImage11(src,2).catch(()=>{});
   Promise.allSettled(work).then(results=>{
    if(token!==pending20)return;
    if(!current()){stopPendingRC(true);return}
    if(results.some(r=>r.status==='rejected')){
     meter.hidden=true;
     message.textContent='The trail couldn’t load.';
     hint.textContent='Check your connection and retry, or cancel to go back.';
     retry.hidden=false;retry.focus({preventScroll:true});
     retry.onclick=()=>{if(token===pending20&&current())prepare()};
     return
    }
    enter()
   })
  }
  if(required.every(src=>imageEntry11(src).status==='ready'))enter();
  else prepare()
 };
 function back(){
  cancelStart20();const prev=history.pop();
  if(!prev){if(origin==='title')toTitle();else home();return}
  const r=prev.receipt;
  if(r){
   if(g!==r.run||slot6!==r.slot||data()!==r.farm){home();return}
   mode=r.mode;runKind6=r.kind;
   if(profile.runner!==r.runner||v.mode!==r.selected||v.trial!==r.trial){
    profile.runner=r.runner;v.mode=r.selected;v.trial=r.trial;storeV()
   }
  }
  dismissCue13();scene=prev.name;sceneState=state=prev.state;mission=prev.mission;album=prev.album;
  panel.className=prev.classes;panel.replaceChildren(...prev.nodes);dialog.hidden=false;
  if(farmStore23.guest&&!prev.guest&&refreshGuest25())return;
  panel.scrollTop=prev.y;dialog.scrollTop=prev.dy;
  for(const [el,y] of prev.scrollers)el.scrollTop=y;
  const target=panel.contains(prev.focus)&&!prev.focus.disabled?prev.focus:panel.querySelector('#resume21,button:not(:disabled)');
  target?.focus?.({preventScroll:true});syncAudio();
  if(scene==='LeBrooster’s General Store')$('pose20')?.dispatchEvent(new Event('change'));
  if(scene==='Choose a Runner'){const i=Number(panel.querySelector('.stall[aria-pressed=true]')?.id.slice(3));runners(Number.isInteger(i)?i:idx())}
  if(scene==='Game modes'){
   gameModes28();
   const list=panel.querySelector('.pageScroll25');
   list.scrollTop=prev.scrollers.find(([el])=>el.classList.contains('pageScroll25'))?.[1]||0;
   $(prev.focus?.id)?.focus({preventScroll:true})
  }
  if(scene==='Storybook Shed')library()
 }
 modal=function(name,body,actions){
  // The core pause routine freezes the simulation. Only build the current menu.
  if(state==='paused'&&window.pauseMenu23)return;
  // A result and its next briefing can have the same title (Pond Friends).
  const same=scene===name&&!(sceneState==='over'&&state!=='over'),oldY=panel.scrollTop;
  if(!dialog.hidden&&scene&&!same&&state!=='over'&&state!=='paused'){
   // Starting a different task can select a runner or a trial before its
   // images load. Back must restore the original retry, even after Cancel.
   // Retain only routing fields, never a rollback copy of earned progress.
   const receipt=sceneState==='over'&&g?{run:g,slot:slot6,farm:data(),runner:profile.runner,
    mode,selected:v.mode,trial:v.trial,kind:runKind6}:null;
   history.push({name:scene,state:sceneState,receipt,guest:farmStore23.guest,nodes:[...panel.childNodes],focus:document.activeElement,y:oldY,dy:dialog.scrollTop,classes:panel.className,mission,album,
    scrollers:[...panel.querySelectorAll('*')].filter(el=>el.scrollTop).map(el=>[el,el.scrollTop])});
   if(history.length>15)history.shift()
  }
  scene=name;sceneState=state;
  const prev=history.length>0||origin==='title';
  const normal=state!=='over'&&state!=='paused';
  actions=actions.map(a=>a.slice());
  if(normal){
   if(name==='Your farm saves')body='<p>Back up all three farms or restore a previous file.</p><div hidden>'+body+'</div>';
   if(history.some(p=>p.state==='paused'))actions=actions.filter(a=>a[0]!=='practiceGuide');
   const returnBtn=['goBack21',prev?'‹ Back':'‹ Farm','wood return21',back];
   const exit=actions.findIndex(a=>['done15','choose','back','pickMode','cabDone','saveDone','ok','goBack21'].includes(a[0]));
   if(exit>=0){actions[exit]=[actions[exit][0],...returnBtn.slice(1)];actions=actions.filter(a=>a[0]!=='menu')}
   else if(actions.some(a=>a[0]==='menu'))actions=actions.map(a=>a[0]==='menu'?returnBtn:a);
   else if(!actions.some(a=>a[0]==='cancel21'))actions.unshift(returnBtn);
  }
  // Keep scrolling content out of the bottom action row. Preserve its scroll
  // position across runner previews and navigation via the existing history.
  const inset25=normal&&name!=='Farm menu'&&
   (/class="(?:settingsList21|grid21|stable)|id="lesson6"|class="list"/.test(body)||
    actions.some(([id])=>['raceStart','dailyStart','relayStart','accept','beginStory32'].includes(id)));
  const oldTop25=same&&inset25?panel.querySelector('.pageScroll25')?.scrollTop:0;
  if(inset25)body='<div class="pageScroll25">'+body+'</div>';
  oldModal21(name,body,actions);
  if(oldTop25)panel.querySelector('.pageScroll25').scrollTop=oldTop25;
  if(name==='Farm menu'||name==='Welcome to the farm'&&origin!=='title')panel.querySelector('.choices').style.display='none';
  if(name==='Your farm saves')$('saveDone')?.focus({preventScroll:true});
  if(history.some(p=>p.state==='paused'))music.pause();
  if(name==='Tortoise’s Challenges'){
   const a=journey19().active;
   if(a.site===2&&a.trial>=0)$('trial'+a.trial)?.classList.add('prize21')
  }
  panel.scrollTop=same?oldY:0;
 };
 // The small line drawings use the surrounding button ink, including
 // focus and high contrast states. Text remains the accessible name.
 const signs07={
  trail:'M4 20c12 2 19-3 10-6S4 10 9 7M13 3l7 2-7 3v4V3',
  journal:'M6 3h13v18H6a2 2 0 0 1 0-4h13M4 19V5a2 2 0 0 1 2-2M9 3v9l3-2 3 2V3',
  paw:'M6 17c0-2 4-7 6-7s6 5 6 7-2 3-6 2-6 2-6-2ZM4 8a1.7 2.4 0 1 0 .1 0M9 3a1.6 2.4 0 1 0 .1 0M15 3a1.6 2.4 0 1 0 .1 0M20 8a1.7 2.4 0 1 0 .1 0',
  store:'M4 11v10h16V11M2 9l3-6h14l3 6q-2 5-5 1-2 4-5 0-3 4-5 0-3 4-5-1ZM10 21v-6h4v6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2l-2 2v.5M12 17h.01',
  settings:'M3 7h4m5 0h9M3 17h10m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  home:'m2 11 10-8 10 8M5 9v12h5v-7h4v7h5V9',
  sound:'M4 14V9h4l5-4v14l-5-5ZM16 9q3 3 0 6m3-9q6 6 0 12',
  access:'M4 8q8 3 16 0M12 10v4l-5 7m5-7 5 7M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  retry:'M4 10a8 8 0 1 1 1.5 7M4 4v6h6',
  play:'M6 3v18l14-9Z',
  data:'M3 4h14l4 4v12H3ZM8 4v5h8V4M8 20v-7h8v7'
 };
 function icon07(id){
  const shape=({albumFarm30:'book',gazetteFarm30:'journal',explore21:'trail',questMenu21:'journal',friends21:'paw',store21:'store',book21:'book',guide21:'help',
   options21:'settings',prefs210:'sound',prefs211:'paw',prefs212:'access',prefs213:'data',quick22:'play',follow21:'paw',
   skip21:'trail',resume21:'play',tipReplay37:'sound',restart21:'retry',audio21:'sound',access21:'access',help21:'help',farm21:'home'})[id];
  return shape?'<svg class="sign07" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="'+(shape==='play'?'currentColor':'none')+'"><path d="'+signs07[shape]+'"/></svg>':''
 }
 function screen(name,desc,entries){
  if(farmStore23.problem&&['Farm menu','Game data','Settings','Load Game','New Game'].includes(name)){
   desc+='<p role="status">'+farmStore23.message+'</p>';
   if(farmStore23.guest)entries.push(['saveGuest25','Save guest farm',chooseGuest25,'wide21']);
   if(['damaged','unavailable','invalid'].includes(farmStore23.problem))entries.push(['resolve24','Save options',()=>showUnsaved24(true),'wide21']);
   if(farmStore23.problem==='changed')entries.push(['reloadGame23','Reload latest farm',()=>showConflictAgain23(),'wide21'])
  }
  page(name,(desc?'<div class="note21">'+desc+'</div>':'')+'<div class="grid21">'+entries.map(([id,label,fn,cls])=>'<button class="'+(cls||'')+'" id="'+id+'">'+icon07(id)+label+'</button>').join('')+'</div>',[homeB]);
  entries.forEach(([id,,fn])=>bind(id,fn))
 }
 const credits=()=>screen('A Dog Named Frog','<img src="frog-run.png?art=rc1" alt="" style="height:94px"><p>Story and book narration<br><b>Joshua A. Lanham</b></p><p>Big Barnyard Race illustrations<br><b>Kelly Chuong</b></p><p>Frog’s bark · Sirius<br>Farm guide · Synthesized voice</p><small>Frog’s Farm Dash</small>',[]);
 const openJournal=()=>{home();$('worldMap7').click()};
 // All mode choices use the same starts, loading, pause and result logic
 // as their farm locations. A cancelled loader cannot carry over a relay.
 function modeCards28(title,rows,description=''){
  const cards=rows.map(([id,name,hint,pic])=>
   '<button id="'+id+'"><img src="'+pic+'" alt=""><span>'+name+'<small>'+hint+'</small></span></button>'
  ).join('');
  page(title,description+'<div class="grid21 modes28">'+cards+'</div>',[homeB]);
  rows.forEach(([id,,,,fn])=>bind(id,()=>{
   if(waitingStart25||document.hidden)return;
   runKind6='';relay6=null;fn()
  }))
 }
 function gameModes28(){
  modeCards28('Game modes',[
   ['cup28','Barnyard Race','1,200 m · Beat the clock','ribbon.webp',race6],
   ['adventure28','Adventure Run','Explore all 12 areas','maple.webp',adventure6],
   ['practice28','Practice','Learn to jump','hay.webp',practice6],
   ['challenges28','Challenges',won()+' of 20 medals','coin.webp',challenges],
   ['daily28','Daily challenge','A new goal each day','carrot.webp',daily6],
   ['relay28','Family relay','2 players · Take turns','duck.webp',relayPage6],
   ['step28','One Step',available(3)?'Walk with Tortoise':'Try Tortoise · No save','tortoise.webp',()=>available(3)?step6():rehearse28(-1)],
   ['trails28','Secret trails','Practice all 6 paths','pad.webp',trailMenu28],
   ['runner28','Choose runner',profile.runner,avatar(profile.runner),()=>runners()],
   ['explore28','Explore farm','Visit your friends','basket.webp',home],
   ['albumButton30','Scrapbook','Stories, awards & places','coin.webp',()=>window.album30.open()],
   ['gazetteButton30','Barnyard Gazette','News from your farm','meadow.webp',board]
  ],farmStore23.guest?'<p class="note">Guest play · Progress stays in this tab.</p>':'');
  window.story31?.teachMenu(panel.querySelector('.modes28'))
 }
 function trailMenu28(){
  modeCards28('Secret trails',sideNames.map((name,i)=>['trail28-'+i,name,tasks[i],trinkets[i]+'.webp',()=>rehearse28(i)]),
   '<p class="note">Practice for eight stars. Take the fork on an Adventure Run to keep your rewards.</p>');
  window.academy31?.brief?.('trails')
 }
 function rehearse28(id){
  mode=id<0?'step':'run';runKind6='';relay6=null;
  start(undefined,id)
 }
 function restoreFarm28(){
  if(!rehearsal28)return;
  clearTimeout(saveTimer6);
  slots6[slot6]=rehearsal28.original;rehearsal28=null;
  hydrate21(slot6);preferences21();updateRunner()
 }
 function leaveRun28(){
  sleepGameRC();cancelStart20();clearInterval(mixTimer);dismissCue13();silenceGame11();clear21();
  retireRace37();
  dialog.hidden=true;origin='title';document.body.classList.add('interior21');
  restoreFarm28();runKind6='';relay6=null;mode='run';state='menu';syncAudio()
 }
 function returnToGames28(){
  leaveRun28();g=null;gameModes28()
 }
 function finishLesson28(){
  const id=rehearsal28.id,isTrail=id>=0;
  const result=isTrail?g.sideLoot+' of 8 stars':Math.min(2,count(g.steps23||0))+' of 2 stretches cleared';
  const pic=isTrail?trinkets[id]:'tortoise';
  leaveRun28();g.side=null;g.trail27=null;g.transition=null;
  const desc='<img class="portrait" src="'+pic+'.webp" alt=""><p><b>'+result+'</b></p><p>'+
   (isTrail?'Take this fork in Adventure to keep your stars.':'Unlock Tortoise on the farm to keep your progress.')+'</p>';
  screen(isTrail?sideNames[id]:'One Step',desc,[
   ['again28','Try again',()=>rehearse28(id),'lead21'],
   ...(isTrail&&window.academy31?[['demoTrail31','Watch eight stars',()=>window.academy31.film('trail',id,$('again28'))]]:[]),
   ...(isTrail?[['other28','More trails',()=>{clear21();gameModes28();trailMenu28()}]]:[]),
   ['modes28','Game modes',returnToGames28]
  ])
 }
 const travel28=travel;
 travel=function(dt){
  // Finish before Adventure would resume and deposit stars or coins.
  if(rehearsal28&&g.transition.out){finishLesson28();return}
  travel28(dt)
 };
 function farmMenu(){
  farmWorld.save();screen('Farm menu','<div class="farmName07"><img alt="" src="'+avatar(profile.runner)+'"><div><b>'+profile.runner+'</b>Farm '+(slot6+1)+' · '+pages()+'/34 pages</div></div>',[
   ['explore21','Resume exploring',home,'lead21'],['farmGames28','Game modes',gameModes28,'wide21'],['questMenu21','Adventure journal',openJournal],['friends21','Choose runner',()=>runners()],
   ['store21','General Store',()=>shop()],['book21','Storybook',library],['guide21','How to play',fieldGuide6],['options21','Settings',()=>settings()],
   ['albumFarm30','Scrapbook',()=>window.album30.open()],['gazetteFarm30','Barnyard Gazette',board],
   ['title21',farmStore23.guest?'Return to title':'Save & return to title',toTitle,'wide21']])
  window.barn30?.profile(panel.querySelector('.farmName07'))
 }
 $('shelf7').hidden=true;
 const mapSide=root.querySelector('.worldSide7');mapSide.prepend($('worldMap7'));
 $('options7').innerHTML='☰ Menu';$('options7').setAttribute('aria-label','Farm menu');bind('options7',farmMenu);
 chooseGuest25=function(){
  const preview=farmStore23.destinations();
  const entries=preview?preview.db.slots.map((slot,i)=>{
   const label=preview.found&&!preview.found[i]?'Farm '+(i+1)+' · Unreadable':cover.used(slot)?farmSummary25(slot,i):'Farm '+(i+1)+' · Empty';
   return ['guestSlot25'+i,label,()=>{
    const warning=preview.found?'\nUnreadable farms start empty. Original data will be kept separately.':'';
    if(!confirm('Save this guest adventure to Farm '+(i+1)+'?\n\n'+label+'\nOnly this guest adventure will carry over.'+warning))return;
    if(!farmStore23.saveGuest(i,preview)){
     alert('The saved farms changed or storage is unavailable. You’re still a guest. Check the list and try again.');
     return chooseGuest25()
    }
    home();toast21('Guest adventure saved to Farm '+(i+1))
   },'wide21']
  }):[['refreshGuest25','Retry storage',chooseGuest25,'wide21']];
  entries.push(['guestCopy25','Download guest farms',export23,'wide21']);
  screen('Save guest farm',preview?'Choose where to save your current adventure. A saved adventure in that spot will be replaced. Download first to keep all guest farms.':'Storage is unavailable. Download your guest farms before leaving.',entries)
 };
 function swap(i,slot){
  const prior=snapshot6(),from=slot6,previous=slots6[i];slots6[from]=prior;
  if(slot)slots6[i]=slot;
  hydrate21(i);extra6.played21=Date.now();data();
  if(!farmStore23.guest&&!flush()){
   slots6[i]=previous;slots6[from]=prior;hydrate21(from);
   pendingSlot25={i,slot,replace:!!slot};showUnsaved24(true);return false
  }
  pendingSlot25=null;overhead=false;home();offerWelcome25();return true
 }
 function needsWelcome25(){
  return !extra6.welcome25&&!extra6.runs&&!extra6.tutorial&&!data().intro&&!data().old&&!p.coins&&!best&&!v.wins&&p.open===1
 }
 function offerWelcome25(){if(needsWelcome25())intro21()}
 function welcomeFromTitle11(){
  // Let a new guest choose Practice before committing bandwidth to the farm.
  origin='title';document.body.classList.add('interior21');intro21()
 }
 function intro21(){
  // Exploring is a deliberate choice. Practice is only acknowledged by
  // its first playable tick, never by an early tap or late image callback.
  const choose=fn=>()=>{
   if(scene!=='Welcome to the farm'||document.hidden)return;
   if(fn===practice6){if(!waitingStart25)practice6();return}
   cancelStart20();extra6.welcome25=true;flush();fn()
  };
  const opening=(window.story31?.hero(1)||'')+
   '<p class="openingLine31">Blaze has challenged Frog to a race. Help Frog find the courage to take his first step.</p>';
  screen('Welcome to the farm',opening+'<div class="primer22"><span><img src="coin.webp" alt="">Collect coins</span><span><img src="hay.webp" alt="">Jump over hay</span><span><img src="carrot.webp" alt="">Heal a heart</span></div><p id="firstPracticeRC" role="status">Jump over a bale and finish Practice to earn 20 bonus coins and open your storybook.</p>',[
   ['quick22','Play practice',choose(practice6),'lead21'],['follow21','Follow the paw prints',choose(follow19),'wide21'],['skip21','Explore on my own',choose(home),'wide21']]);
  if($('watchStory31'))$('watchStory31').onclick=()=>window.story31.film(1);
  window.academy31?.brief?.('intro')
 }
 function replace(i,restore=false){
  const backup=restore&&readBackup();
  if(restore&&backup?.i!==i)return toast21('The recovery copy is unavailable.');
  const slot=restore?backup.slot:clone6(default6);
  if(farmStore23.guest)return swap(i,slot);
  if(!persist6()){pendingSlot25={i,slot,replace:true,restore};showUnsaved24(true);return}
  const original=slots6[i],priorUndo=farmStore23.previous;
  if(cover.used(original)&&!farmStore23.undo(JSON.stringify({slot:original,i}))){
   pendingSlot25={i,slot,replace:true,restore};showUnsaved24(true);return
  }
  if(!swap(i,slot)){
   if(pendingSlot25)pendingSlot25.restore=restore;
   farmStore23.undo(priorUndo)
  }
 }
 function readBackup(){try{const o=parseSaveJSON24(farmStore23.previous);if([0,1,2].includes(o?.i)&&validSlot23(o.slot))return o}catch{}}
 function slotInfo(o,i){
  const r=cast.indexOf(o.profile.runner),d=o.extras.seven||{},x=o.p.coins+(d.bonus||0),look=wardrobe15.byId[d.ward15?.wear?.[r]],coins=x-wardrobe15.cost(d.ward15?.owned||[]);
  const n=Math.max(d.old||0,d.intro||x>=15?levels.filter(a=>a<=x).length:0);
  const step=d.finished19?'Farm mastery':chapterNames19[[2,4,8].filter(k=>k&o.p.open).length];
  return '<img src="'+(look?artPathRC('wardrobe16/'+look.id+'-thumb.webp'):avatar(cast[Math.max(0,r)]))+'" alt=""><span>Farm '+(i+1)+' · '+cast[Math.max(0,r)]+'<small>'+step+' · '+n+'/34 pages<br>'+coins+' coins · '+o.v.medals.filter(Boolean).length+(o.v.medals.filter(Boolean).length===1?' medal<br>':' medals<br>')+(o.extras.played21?new Date(o.extras.played21).toLocaleDateString():'Earlier adventure')+(i===slot6?' · Active':'')+'</small></span>'
 }
 function confirmSlot(i,restore=false){
  screen(restore?'Recover Farm '+(i+1)+'?':'Replace Farm '+(i+1)+'?', (farmStore23.guest?'This replaces only the guest copy in this window.':'This replaces the current adventure. We keep one recovery copy until the next replacement.')+'<div class="slot21">'+slotInfo(slots6[i],i)+'</div>',[
   ['keepFarm21','Keep current farm',back,'lead21'],['replace21',restore?'Recover backup':'Replace & start over',()=>replace(i,restore),'wide21']])
 }
 function slots(newGame){
  pendingSlot25=null;persist6();const suggested=slots6.findIndex(o=>!cover.used(o)),backup=readBackup();
  const rows=slots6.map((o,i)=>{
   const active=cover.used(o);
   return ['slot21'+i,active?slotInfo(o,i):'Farm '+(i+1)+' · '+(newGame?'Start a new adventure':'Empty'),()=>newGame?(active?confirmSlot(i):replace(i)):swap(i),'slot21'+(newGame&&suggested===i?' prize21':'')]
  });
  if(!newGame&&backup)rows.push(['recover21','Recover previous Farm '+(backup.i+1),()=>confirmSlot(backup.i,true),'wide21']);
  if(!newGame&&suggested>=0)rows.push(['openNew21','New Game',()=>slots(true),'wide21']);
  screen(newGame?'New Game':'Load Game',newGame?(suggested<0?'All farms are in use. Choose one to review before replacing it.':'Choose an empty farm to keep your other adventures safe.'):farmStore23.guest?'Choose a guest copy to play.':'Progress stays in this browser on this device.',rows);
  if(newGame&&suggested>=0)$('slot21'+suggested).focus();
  if(!newGame)slots6.forEach((o,i)=>$('slot21'+i).disabled=!cover.used(o))
 }
 function settingsPage(which){
  const groups=['Sound','Gameplay','Accessibility','Game data'];
  if(which===undefined)return screen('Settings','Farm '+(slot6+1),groups.map((n,i)=>['prefs21'+i,n,()=>settingsPage(i)]));
  if(which===3){
   screen(groups[3],'Export a copy before moving devices. Restore replaces all three farms.<p>Stay online to load new trails and story pages.</p><small id="downloads24">Download counts unavailable.</small>', [
    ['manage21','Load game',()=>slots(false)],['backup21','Backups',profiles6],['about21','Credits',credits,'wide21']]);
   showDownloads24();return
  }
  const bits=[],hooks=[];
  function toggle(name,get,change){
   const id='pref21'+bits.length;bits.push('<button class="wood" id="'+id+'"></button>');
   hooks.push(()=>{const b=$(id),paint=()=>{const on=!!get();b.innerHTML='<span>'+name+'</span><small>'+(on?'On':'Off')+'</small>';b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',on)};paint();b.onclick=()=>{change(!get());paint();persist6()}})
  }
  function level(name,obj,key,min=0,max=100,scale=1){
   const id='slider21'+bits.length;
   bits.push('<label>'+name+'<output></output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+Math.round(obj[key]*scale)+'"></label>');
   hooks.push(()=>{const b=$(id),paint=()=>b.previousElementSibling.textContent=b.value+'%';paint();b.oninput=()=>{obj[key]=+b.value/scale;paint();queue6();syncAudio();soundState()};b.onchange=()=>{if(key==='fx'){unlock();sample(idx(),1,'preview')}if(key==='guide'&&!muted&&guideGain13()){unlock();dismissCue13();say(35,false,false,true)}}})
  }
  const d=data();
  if(!which){
   toggle('Sound',()=>!muted,()=>mute());level('Music',v,'volume');level('Effects',p,'fx');level('Farm ambience',d,'amb');d.guide??=94;level('Guide voice',d,'guide');level('Book narration',d,'narr')
  }else if(which===1){
   toggle('Little Paws',()=>v.gentle,x=>v.gentle=x);toggle('Race ghost',()=>d.ghost,x=>d.ghost=x);
   toggle('Trail countdown',()=>v.forkAssist,x=>v.forkAssist=x);toggle('Jump guidance',()=>d.coach14!==false,x=>d.coach14=x);
   toggle('Arrow controls',()=>d.pad8,x=>d.pad8=x);toggle('Left-hand movement',()=>d.left8!==false,x=>d.left8=x);
   d.turn8??=1;level('Turning speed',d,'turn8',50,150,100);
   bits.push('<button id="sky21" class="wood"></button>');hooks.push(()=>{
    const el=$('sky21'),paint=()=>el.textContent='Title sky · '+['Day','Sunset','Moonlight'][v.skin];
    paint();el.onclick=()=>{if(cardsWon()<6)return toast21('Find six art cards to unlock sunset');v.skin=(v.skin+1)%(cardsWon()>=12?3:2);preferences21();paint();persist6()}
   })
  }else{
   toggle('Captions',()=>d.captions13!==false,x=>{d.captions13=d.readCaptions14=x;captionPlace13()});toggle('Reduce motion',()=>v.calm,x=>{reduced=v.calm=x;document.body.classList.toggle('calm21',x)});
   if(navigator.vibrate)toggle('Vibration',()=>p.rumble,x=>p.rumble=x);
   toggle('Larger menu text',()=>d.large21,x=>{d.large21=x;document.body.classList.toggle('large21',x)})
  }
  page(groups[which],'<div class="settingsList21">'+bits.join('')+'</div>'+(which===1?'<p>Little Paws slows Adventure and Challenges. Records are separate. Race timing stays the same. Changes to difficulty apply next run.</p>':''),[homeB]);hooks.forEach(fn=>fn())
  if(which===1)window.weather30?.settings?.(panel.querySelector('.settingsList21'))
 }
 settings=()=>settingsPage();
 function pauseScreen(){
  window.pauseMenu23=true;
  const bank=g.banked20||0,waiting=mode==='trial'?g.coins:g.waiting20||0,practice=runKind6==='practice';
  const steps=mode==='step'?Math.min(2,count(g.steps23||0)):0;
  const goal=practice?(g.practiceClear23?Math.min(3,g.clears20)+' of 3 bales cleared':'Jump over one bale'):
   mode==='trial'?trials[mission][1]:mode==='cup'?'Race to 1,200 m':
   mode==='step'?steps+' of 2 stretches cleared':g.rematch07?'Same trail · Beat '+g.rematch07+' m':'Follow the paw coins';
  const advice=practice?(g.practiceClear23?'Reach the ribbon to keep your coins.':'Follow the coins up and over the hay.'):
   mode==='step'?(steps<2?'Jump or guard in two different 100 m stretches.':'Reach the ribbon to keep your coins.'):
   mode==='cup'?(g.retries&&!g.inputs20&&!g.dashes?'Jump as the hay comes close.':'Coins go into your purse every 300 m.'):
   waiting?(mode==='trial'?'Finish the challenge to bank your earned coins.':'Time your jumps to keep coins from each 100 m stretch.'):'';
  const desc=rehearsal28?'<b>'+(rehearsal28.id<0?'One Step':sideNames[rehearsal28.id])+'</b><p>Practice only · No progress saved.</p>':'<div class="pauseHead07"><img src="'+avatar(g.runner)+'" alt=""><div><b>'+goal+'</b>'+Math.floor(g.m)+' m · '+g.coins+(g.coins===1?' coin':' coins')+(mode==='cup'?'<br>'+bank+' banked · '+(g.coins-bank)+' in this stretch':'')+'</div></div>'+(advice?'<p>'+advice+'</p>':'');
  const paused07=g,tip37=lastTip37.get(g);
  function restart07(){
   if(document.hidden||state!=='menu'||scene!=='Restart?'||g!==paused07)return;
   if(rehearsal28){const id=rehearsal28.id;restoreFarm28();rehearse28(id);return}
   start(paused07.rematch07?paused07:undefined)
  }
  function ask(label,fn){
   screen(label+'?',rehearsal28?'Leave this practice attempt?':farmStore23.guest?'Your run will end. Guest progress stays in this tab.':mode==='cup'?'Keep '+bank+' banked coins. Leave '+(g.coins-bank)+' coins from this stretch behind.':waiting?'Leave '+waiting+' unbanked coins behind. Your current run will end.':'Your current run will end. Saved progress stays safe.',[['keep21','Keep playing',back,'lead21'],['leave21',label,fn,'wide21']])
  }
  screen('Taking a breather',desc,[['resume21','Resume',()=>{
   if(state!=='paused'||document.hidden)return;
   clear21();resume();g.wait=2.55;g.resume21=true;canvas.focus({preventScroll:true})
  },'lead21'],['restart21','Restart',()=>ask('Restart',restart07)],['switch28','Game modes',()=>ask('Game modes',returnToGames28)],
   ...(!rehearsal28?[['help21','How to play',fieldGuide6],['audio21','Sound',()=>settingsPage(0)],['access21','Accessibility',()=>settingsPage(2)]]:[]),
   ...(tip37&&((!muted&&guideGain13()>0)||data().captions13!==false)?[['tipReplay37','Last tip',()=>{
    if(state==='paused'&&g===paused07){unlock();say(tip37,false,true)}
   }]]:[]),
   ['farm21','Return to farm',()=>ask('Return to farm',home),'wide21'],
   ['exit21',farmStore23.guest||rehearsal28?'Return to title':'Save & return to title',()=>ask('Return to title',toTitle),'wide21']]);
  if(phoneTiming06)panel.querySelector('.grid21').after(make('details','phoneTiming06',phoneTiming06.report()));
  state=sceneState='paused';panel.querySelector('.choices').style.display='none';music.pause();$('resume21').focus()
 }
 const hold21=pause;
 pause=function(){
  if(state!=='run')return;
  clear21();window.pauseMenu23=true;hold21();pauseScreen()
 };$('hold').onclick=pause;
 function leave23(){
  stopPendingRC(true);pause()
 }
 for(const event of ['blur','orientationchange','pagehide'])addEventListener(event,leave23);
 window.screen?.orientation?.addEventListener?.('change',leave23);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave23();else checkFarm23()});
 const runners21=runners;
 runners=function(i=idx()){
  runners21(i);
  const select=$('choose');select.textContent=available(i)?'Select '+cast[i]:'Show me how';
  select.className='primary';select.onclick=()=>{if(!available(i)){openJournal();return}unlock();profile.runner=cast[i];sample(i,1,'select');mode=v.mode='run';save();updateRunner();persist6();back()};
  panel.querySelectorAll('.choices button').forEach(b=>{if(b.textContent.startsWith('Race with'))b.remove()});
  const preview=$('runnerLook15');
  preview.dataset.runner=i;
  window.academy31?.brief?.('runner',i);
  const b=make('button','exitRunner21','‹ Back');b.className='wood';b.onclick=back;select.before(b);
  cast.forEach((_,k)=>bind('pet'+k,()=>{stopCall36();runners(k);if(available(k)){warmRunner36(k);sample(k,1,'preview');voice('jump',k)}}))
 };
 window.addEventListener('keydown',e=>{
  if(window.story31?.active)return;
  if($('post30')?.open){e.stopImmediatePropagation();return}
  if(state==='cover'||$('conflict23')?.open||alert24?.open){e.stopImmediatePropagation();return}
  if(waitingStart25){
   if(e.key==='Escape'){e.preventDefault();stopPendingRC(false)}
   e.stopImmediatePropagation();return
  }
  if(reading||dialog.hidden||$('confirm15')&&!$('confirm15').hidden)return;
  if(e.key!=='Escape'&&!(state==='paused'&&e.code==='KeyP'))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(state==='paused')$('resume21')?.click();else back()
 },true);
 const beforeReader=reader;let readerState=null;
 setBookOrigin23=()=>{if(!reading)readerState={state,focus:document.activeElement,modal:!dialog.hidden}};
 reader=function(...args){
  setBookOrigin23();
  beforeReader(...args);$('leave7').textContent='‹ Back';
  const host=$('paper7');if(!host)return;
  const expand=make('button','expand21','Full page');expand.setAttribute('aria-label','Full page illustration');
  $('spread7').after(expand);
  host.setAttribute('aria-label','Swipe to turn pages. Tap to toggle controls.');
  // Keep captions and page controls visible until the reader explicitly hides controls.
  const wake=()=>{shelf.classList.remove('quiet21');expand.setAttribute('aria-pressed','false')};
  const expandPage=()=>{shelf.classList.add('quiet21');expand.setAttribute('aria-pressed','true');host.focus()};
  expand.onclick=expandPage;
  let swipe=null;
  host.style.touchAction='pan-y pinch-zoom';
  host.onpointerdown=e=>{
   // Capturing a retry tap here redirects its click to the illustration.
   if(!e.isPrimary||e.target?.closest?.('button')){swipe=null;return}
   swipe=[e.clientX,e.clientY,e.pointerId];try{host.setPointerCapture(e.pointerId)}catch{}
  };
  host.onpointercancel=host.onlostpointercapture=e=>{if(e.pointerId===swipe?.[2])swipe=null};
  host.onpointerup=e=>{
   if(!swipe||swipe[2]!==e.pointerId)return;
   const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
   if(Math.abs(dx)<44||Math.abs(dx)<1.6*Math.abs(dy))return;
   $(dx<0?'next7':'prev7').click();host.suppressUntil=performance.now()+300
  };
  host.tabIndex=0;host.onclick=()=>{if(performance.now()<host.suppressUntil)return;if(shelf.classList.contains('quiet21'))wake();else expandPage()};shelf.onpointerdown=e=>{if(!host.contains(e.target))wake()};
  shelf.onkeydown=e=>{
   if(e.target===host&&['Enter','Space'].includes(e.code)){
    e.preventDefault();if(!e.repeat)host.click()
   }else wake()
  };
  $('leave7').onclick=closeBook;wake();
  if($('play7').disabled)$('leave7').focus()
 };
 closeBook=function(){
  saveBookmark23();stopBookLoads7();persist6();shelf.onpointerdown=shelf.onkeydown=null;
  $('app').inert=false;narr.pause();cancelAnimationFrame(frame7);$('movie7')?.pause();shelf.replaceChildren();shelf.classList.remove('quiet21');shelf.hidden=true;reading=false;
  if(!readerState?.modal){home();return}
  state=readerState.state;dialog.hidden=false;
  const focusId=readerState.focus?.id;
  if(scene==='Storybook Shed')library();
  (focusId&&$(focusId)||readerState.focus)?.focus?.({preventScroll:true});syncAudio();if(titleActive())titleMusic()
 };
 const oldEnd21=end;
 end=function(){
  if(rehearsal28){finishLesson28();return}
  oldEnd21();
  window.barn30?.recap();
  window.academy31?.recap?.();
  if(!panel.classList.contains('results20'))return;
  if(!$('relayNext')&&!$('recapModes28')){
   const modes=make('button','recapModes28','Game modes');
   modes.className='wood';modes.onclick=()=>{click();returnToGames28()};
   $('recapScroll24')?.append(modes)
  }
  $('menu')?.setAttribute('aria-label','Return to farm');
  if(runKind6==='relay')return;
  if(!g.played23){
   const farm=$('menu');
   if(farm){farm.className='wood exit32';farm.textContent='Farm'}
   return
  }
  const retry=$('replay');
  if(!retry){storyResult32();return}
  if(mode==='trial'){
   const rank=trialRank20(mission,g);
   retry.textContent=['Try again','Try for Silver','Try for Gold','Play again'][rank]
  }else if(mode==='run'){
   retry.textContent=canRematch07(g)?'New trail':'Run again'
  }else if(mode==='cup'){
   const rank=raceRank(g.runner,g.time);
   retry.textContent=rank===3?'Race again':rank===2?'Try for Gold':'Try for Silver'
  }else retry.textContent='Walk again';
  storyResult32()
 };
 cover.setThemeVolume=value=>{score37.volume=value};
 cover.getMute=()=>muted;
 cover.setMute=value=>{muted=value;remember('frogMute',+muted);engaged20=true;if(!muted)unlock();soundState()};
 cover.review=()=>!farmStore23.guest&&['changed','damaged','unavailable','invalid'].includes(farmStore23.problem);
 cover.open=action=>{
  // The read-only title is a preview, never a source of save authority.
  // Revalidate after all scripts have loaded and before any play or write.
  if(!farmStore23.guest)farmStore23.current();
  if(cover.review()){
   cover.title();showUnsaved24(true);return
  }
  if(action==='review'||(action==='play'||action==='explore')&&slots6.some(cover.used)||
     action==='continue'&&!cover.used(slots6[slot6])){
   cover.title();$('status21').textContent='Choose a farm to continue.';return
  }
  if((action==='play'||action==='explore'||action==='games')&&!farmStore23.guest&&!persist6()){
   cover.title();showUnsaved24(true);return
  }
  origin='title';document.body.classList.add('interior21');clear21();engaged20=true;unlocked=true;unlock();
  if(!cover.raceTheme)titleMusic();
  document.body.classList.toggle('large21',!!data().large21);document.body.classList.toggle('calm21',reduced);
  if(action==='games'){overhead=false;gameModes28();return}
  if(action==='play'){overhead=false;openPractice11();return}
  if(action==='explore'){overhead=false;intro21();return}
  if(action==='continue'){home();offerWelcome25();return}
  if(action==='new'||action==='load')slots(action==='new');
  if(action==='settings')settings();if(action==='guide')fieldGuide6();if(action==='credits')credits()
 };
 state='cover';$('title').hidden=true;dialog.hidden=true;
 window.weather30?.start?.(()=>{if(state==='home'&&!overhead&&!reading){farmWorld.refresh();syncAudio()}});
 engaged20=!!cover.started;muted=cover.quiet;
 if(muted||!v.volume)music.pause();else score37.volume=v.volume*.004;
}

})();
