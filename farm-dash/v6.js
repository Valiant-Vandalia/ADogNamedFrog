'use strict';
// V6 supplements the proven runner instead of replacing saved progress.
const extraTrials=[
 ['Morning Practice','Jump over a bale or crate and reach the gate',[0],100,s=>s.m>=100&&s.clears20>=1,{silver:12,gold:20,jumps:5,precision:1}],
 ['Golden Orchard','Run through three leaf piles without a hit',[4],100,s=>s.hits===0&&(s.leafCount||0)>=3,{silver:10,gold:15,jumps:4,highArcs:2}],
 ['Pond Friends','Jump a bale and bounce on all six pads',[2,2],200,s=>s.pads>=6&&s.pondClears20>=1,{silver:20,gold:30,jumps:4,highArcs:2}],
 ['Duck Parade','Bring all six ducklings home',[6,6],200,s=>s.babies>=6,{silver:14,gold:19,jumps:8,highArcs:5}],
 ['Over the Fence','Land on two rails and finish without a hit',[8,8],200,s=>s.clean>=2&&s.rails20>=2,{silver:21,gold:29,jumps:6,rails:4}],
 ['The Garden Harvest','Take four carrots on the farm',[3,3],200,s=>s.carrots>=4,{silver:13,gold:19,jumps:17,high:'carrot',arcs:4}],
 ['Mud and Mettle','Finish Pigpen without losing a heart',[7],100,s=>s.hits===0,{silver:13,gold:18,jumps:5,highArcs:2}],
 ['Starry Night','Find at least five stars on Moonlit Farm',[10,10],200,s=>(s.starCount||0)>=5,{silver:12,gold:18,jumps:8,highArcs:4}],
 ['Autumn Relay','Collect 18 paw coins and finish',[4,11],200,s=>s.coins>=18,{silver:23,gold:30,jumps:8,highArcs:3}],
 ['One Step More','Complete four clean sections without a power',[0,8,9,5],400,s=>s.clean>=4,{silver:41,gold:61,jumps:11,highArcs:3,powers:false}]
];
trials.push(...extraTrials);
for(const trial of trials)Object.freeze(trial[5]);
v.medals=Array.from({length:20},(_,i)=>Number(v.medals[i])||0);
const clone6=x=>JSON.parse(JSON.stringify(x));
const default6={profile:{ribbons:0,runner:'Frog',paws:0,lights:0,longest:0},p:{open:1,master:0,gold:0,coins:0,flies:0,sets:0,leaps:0,barn:0,clean:0,dashes:0,speed:0,fast:0,snags:0,pads:0,pond:0,blocks:0,paths:0,safe:0,rumble:true,fx:75,step:false},v:{forkAssist:true,seen:0,secrets:0,score:0,streak:0,pads:0,babies:0,stars:0,perfect:0,carrots:0,wins:0,clock:0,medals:Array(20).fill(0),mode:'run',gentle:false,calm:reduced,volume:70,trial:0,skin:0},records:{version:5,entries:{},legacy:{distance:0,race:0}},best:0,extras:{daily:{},ghost:{},tutorial:false,visits:[],runs:0,relay:[]}};
// Leave unrecognized slot and record fields attached to their own farm.
// Only the known mutable sections are replaced from the active game.
// Trail practice and a borrowed Tortoise run on a disposable game state.
// Even a backup requested while paused must capture the player's own farm.
let rehearsal28=null;
function liveSlotRC(){
 if(rehearsal28)return rehearsal28.original;
 const prior=slots6?.[slot6];
 return {...prior,profile,p,v,records:{...prior?.records,...records},best,extras:extra6}
}
const snapshot6=()=>clone6(liveSlotRC());
let extra6=clone6(default6.extras),slots6,slot6=0,runKind6='',relay6=null,saveTimer6=0;
// V24. A restore, automatic recovery and a one-slot undo must pass the same
// checks. Read into an isolated object and wait for the wardrobe catalogue
// before hydrating any farm. No boot-time write can destroy a recovery copy.
const record24=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const nat24=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const saveFiniteRC=Number.isFinite,saveArrayRC=Array.isArray,saveLimitRC=Number.MAX_SAFE_INTEGER;
const finite24=(x,max=saveLimitRC)=>saveFiniteRC(x)&&x>=0&&x<=max;
const unique24=a=>Array.isArray(a)&&new Set(a).size===a.length;
const bool24=x=>typeof x==='boolean';
const counters24=(o,keys)=>record24(o)&&keys.split(' ').every(k=>nat24(o[k]));
const medals24=a=>Array.isArray(a)&&a.length===20&&a.every(n=>nat24(n,3));
const day24=key=>/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$|^\d{1,2}[-/]\d{1,2}[-/]\d{4}$/.test(key);
function validTrace24(trace){
 if(!record24(trace)||trace.pace26!==undefined&&
    (!nat24(trace.pace26,300)||!nat24(trace.bestMedal20,3))||!finite24(trace.time)||trace.time<=0||!Array.isArray(trace.points)||
    trace.points.length<2||trace.points.length>6000)return false;
 let time=-1,distance=-1;
 for(const point of trace.points){
  if(!saveArrayRC(point)||point.length!==3)return false;
  const [t,m,y]=point;
  if(!finite24(t)||!finite24(m,1200)||!finite24(y,500)||t<=time||m<distance)return false;
  time=t;distance=m
 }
 return distance===1200&&Math.abs(time-trace.time)<.011
}
function validRecords24(records){
 if(!record24(records)||records.version!==5||!record24(records.legacy)||
    !finite24(records.legacy.distance)||!finite24(records.legacy.race)||!record24(records.entries))return false;
 return Object.entries(records.entries).every(([key,r])=>
  /^(Frog|Blaze|Green Frog|Tortoise)\|(run|cup|step|trial)\|(Standard|Little Paws)$/.test(key)&&
  counters24(r,'distance score')&&finite24(r.seconds)&&medals24(r.medals)&&
  (r.bestMedal20===undefined||nat24(r.bestMedal20,3))&&(r.complete===undefined||bool24(r.complete)))
}
function validSlot23(o){
 if(!record24(o)||!record24(o.extras)||!nat24(o.best)||!validRecords24(o.records))return false;
 const {profile:f,p:a,v:t,extras:x}=o;
 if(!counters24(f,'ribbons paws lights longest')||f.ribbons>63||!cast.includes(f.runner)||
    !counters24(a,'open master gold coins flies sets leaps barn clean dashes speed fast snags pads pond blocks paths safe fx')||
    !(a.open&1)||a.open>15||!(a.open&1<<cast.indexOf(f.runner))||a.master>4095||a.gold>63||a.fx>100||
    !bool24(a.rumble)||!bool24(a.step)||!['barn','clean','speed','fast','pond','safe'].every(k=>a[k]<=1))return false;
 if(!counters24(t,'seen secrets score streak pads babies stars perfect carrots wins volume trial skin')||
    !finite24(t.clock)||t.seen>4095||t.secrets>63||t.volume>100||t.trial>=20||t.skin>2||
    !['run','cup','step','trial'].includes(t.mode)||!medals24(t.medals)||
    !['forkAssist','calm','gentle'].every(k=>bool24(t[k])))return false;
 if(!nat24(x.runs)||!bool24(x.tutorial)||!unique24(x.visits)||!x.visits.every(n=>nat24(n,9))||
    (x.welcome25!==undefined&&!bool24(x.welcome25))||
    (x.played21!==undefined&&!nat24(x.played21,8640000000000000))||
    !record24(x.daily)||Object.keys(x.daily).length>35||!Object.entries(x.daily).every(([key,r])=>
     day24(key)&&counters24(r,'score coins')&&bool24(r.done)&&(r.id===undefined||nat24(r.id,19)))||
    !record24(x.ghost)||!Object.entries(x.ghost).every(([name,r])=>cast.includes(name)&&validTrace24(r))||
    !Array.isArray(x.relay)||![0,2].includes(x.relay.length)||!x.relay.every(r=>
     counters24(r,'score coins hits clean stars')&&cast.includes(r.runner)&&finite24(r.time)&&bool24(r.done)))return false;
 return x.seven===undefined?x.played21===undefined:record24(x.seven)&&window.validateSeven24(o)
}
// A JSON.parse reviver ran even for every numeric index in every ghost.
// Parse once, then check all values (including unknown extension fields)
// before any schema checks or migrations. JSON arrays have only natural
// index keys. Objects still need every key checked after unescaping.
function safeSaveValueRC(value){
 if(typeof value==='number')return saveFiniteRC(value);
 if(typeof value==='string')return !/[<>"'&]/.test(value);
 if(!value||typeof value!=='object')return true;
 if(saveArrayRC(value)){
  for(let i=0;i<value.length;i++)if(!safeSaveValueRC(value[i]))return false
 }else for(const k of Object.keys(value)){
  if(/^(?:__proto__|constructor|prototype)$|[<>]/.test(k)||!safeSaveValueRC(value[k]))return false
 }
 return true
}
function parseSaveJSON24(raw){
 if(typeof raw!=='string'||raw.length>3500000)return;
 const value=JSON.parse(raw);
 if(safeSaveValueRC(value))return value
}
// A notification can offer a runner only after this farm unlocked it.
function earnedWelcomeRC(o,k){
 return k===4?o.extras.seven?.finished19===true:!!(o.p.open&(1<<k))
}
function parseFarm24(raw,version){
 try{
  const db=parseSaveJSON24(raw);
  if(!record24(db)||db.version!==version||!nat24(db.active,2)||!Array.isArray(db.slots)||
     db.slots.length!==3||!db.slots.every(validSlot23))return;
  // Reject contradictory imports before confirmation. For legacy local saves
  // discard only impossible notifications, never the earned farm itself.
  for(const slot of db.slots){
   const d=slot.extras.seven;
   if(!d?.welcome19?.some(k=>!earnedWelcomeRC(slot,k)))continue;
   if(version===7)return;
   d.welcome19=d.welcome19.filter(k=>earnedWelcomeRC(slot,k))
  }
  // Keep import-only or foreign fields out of the stored envelope.
  return {version:6,active:db.active,slots:db.slots}
 }catch{}
}
const farmStore23=(()=>{
 const originalKeys=['farmLiving6','farmLiving7backup','farmUndo21','farmSafe24'];
 // An explicit fresh start uses a new set of keys. Keep every original byte.
 const freshKeys=originalKeys.map(k=>'fresh24.'+k);
 const freshExists=()=>freshKeys.some((k,i)=>i!==2&&localStorage.getItem(k)!==null);
 let keys=originalKeys,archiveKey;
 const read=()=>keys.map(k=>localStorage.getItem(k));
 let expected,problem='',recovered=false,opened=false,guest=false;
 // A single bad slot need not cost the family its other two adventures.
 // Validate each detached candidate with the same parser used on import.
 function inspect(copies){
  const found=[false,false,false],db={version:6,active:0,slots:found.map(()=>clone6(default6))};
  let active;
  for(const index of [0,1,3]){
   const raw=copies[index];
   if(!raw||raw.length>3500000)continue;
   try{
    const source=JSON.parse(raw);
    if(source?.version!==6||!Array.isArray(source.slots)||source.slots.length!==3)continue;
    if(active===undefined&&nat24(source.active,2))active=source.active;
    source.slots.forEach((candidate,i)=>{
     if(found[i])return;
     try{
      const slot=parseSaveJSON24(JSON.stringify(candidate));
      if(validSlot23(slot)){db.slots[i]=slot;found[i]=true}
     }catch{}
    })
   }catch{}
  }
  db.active=found[active]?active:Math.max(0,found.indexOf(true));
  return {db,found}
 }
 function diagnostic(){
  return {format:'Farm Dash diagnostic data',keys:[...keys],copies:[...expected],readable:inspect(expected).found}
 }
 function archive(){
  // Never replace damaged bytes until the independent archive reads back.
  try{
   const raw=JSON.stringify(diagnostic()),key='archive25.'+Date.now();
   if(archiveKey&&localStorage.getItem(archiveKey)===raw)return current(true);
   if(localStorage.getItem(key)!==null)return false;
   localStorage.setItem(key,raw);
   if(localStorage.getItem(key)!==raw)return false;
   archiveKey=key;return current(true)
  }catch{return false}
 }
 const decode=raw=>parseFarm24(raw,6);
 // Opening, guest destinations and restore must agree. The first complete
 // generation may be older than the readable slots in a damaged live copy.
 function resolveCopies(copies){
  const primary=decode(copies[0]);
  if(primary)return {db:primary};
  if([0,1,3].every(i=>copies[i]===null))return {};
  const fallback=decode(copies[1])||decode(copies[3]),partial=inspect(copies);
  // A present but unreadable primary may contain newer progress or a
  // different save format. Offer recovery with an archive first. Never
  // silently copy an older mirror over it, even during a visibility save.
  if(copies[0]===null&&fallback&&partial.db.slots.every((slot,i)=>JSON.stringify(slot)===JSON.stringify(fallback.slots[i]))){
   return {db:fallback,recovered:true}
  }
  return {partial}
 }
 function open(){
  if(opened)return;
  try{
   if(freshExists())keys=freshKeys;
   expected=read();
   const result=resolveCopies(expected);
   if(result.db){slots6=result.db.slots;hydrate21(result.db.active);recovered=!!result.recovered}
   else if(result.partial)problem='damaged'
  }catch{problem='unavailable'}
  // Until this point the title must read the real stored farms, even if
  // another required script stalls and the player downloads a backup.
  opened=true;
  window.readFarm23=()=>({version:6,active:slot6,slots:slots6})
 }
 function conflict(){
  if(problem!=='changed'){problem='changed';clearTimeout(saveTimer6);window.farmConflict23?.()}
  return false
 }
 function current(restoring=false){
  if(guest||!opened||window.farmRestoring11||problem==='changed'||problem==='damaged'&&!restoring)return false;
  try{
   if(keys===originalKeys&&freshExists())return conflict();
   const now=read();
   if(!expected&&now.every(v=>v===null))expected=now;
   if(!expected||now.some((v,i)=>v!==expected[i]))return conflict();
   return true
  }catch{if(problem!=='damaged')problem='unavailable';return false}
 }
 function put(i,raw){
  try{
   if(raw===expected[i])return true;
   if(localStorage.getItem(keys[i])!==expected[i])return conflict();
   if(raw===null)localStorage.removeItem(keys[i]);else localStorage.setItem(keys[i],raw);
   if(localStorage.getItem(keys[i])!==raw)return conflict();
   expected[i]=raw;return true
  }catch{if(problem!=='damaged')problem='unavailable';return false}
 }
 function write(raw,restoring=false,fromLive=false){
  // The boot parser already detaches all three slots. Reuse that copy
  // instead of encoding and decoding the active farm twice on every save.
  const verified=decode(raw);
  if(fromLive)slots6[slot6]=verified?.slots[slot6]||snapshot6();
  if(!current(restoring))return false;
  // Normal saves, guest promotion and restores all use the cold boot parser.
  // No primary, mirror or undo write if this generation would be rejected.
  if(!verified){if(!restoring)problem='invalid';return false}
  if(restoring){
   // Preserve a verified prior generation independently of the two live
   // copies. It survives the reload and can be recovered from Backups.
   const {db,partial}=resolveCopies(expected),safe=expected[3];
   if(partial&&!archive())return false;
   const prior=partial?.found.includes(true)?partial.db:db;
   if(prior){
    const retained=JSON.stringify(prior);
    if(!decode(retained)||!put(3,retained))return false
   }
   if(!current(true)||!put(0,raw)){
    if(problem!=='changed'&&current(true))put(3,safe);
    return false
   }
  }else if(!put(0,raw))return false;
  problem='';
  if(expected[1]!==raw&&(!current()||!put(1,raw))){
   // A verified primary is already committed. Never roll it back for a full mirror.
   if(problem==='changed')return false;
   problem='mirror'
  }
  if(restoring&&expected[2]&&current())put(2,'');
  return problem!=='changed'
 }
 window.addEventListener('storage',e=>{if(e.key===null||keys.includes(e.key)||freshKeys.includes(e.key))current()});
 function fresh(active=0){
  if(!nat24(active,2))return false;
  if(problem!=='damaged'||!current(true))return false;
  const blank={version:6,active,slots:Array.from({length:3},()=>clone6(default6))};
  const raw=JSON.stringify(blank);
  if(!decode(raw))return false;
  const old=keys,prior=expected;
  try{
   if(keys!==freshKeys){
    const empty=freshKeys.map(k=>localStorage.getItem(k));
    if(empty.some(v=>v!==null))return conflict();
    keys=freshKeys;expected=empty
   }
  }catch{return false}
  if(!write(raw,true)){
   if(problem!=='changed'){keys=old;expected=prior;problem='damaged'}
   return false
  }
  slots6=blank.slots;hydrate21(active);return true
 }
 function beginGuest(){
  clearTimeout(saveTimer6);
  guest=true;
  recovered=false
 }
 function destinations(){
  if(!guest)return;
  try{
   const target=freshExists()?freshKeys:originalKeys;
   const copies=target.map(k=>localStorage.getItem(k));
   const {db,partial}=resolveCopies(copies);
   if(partial)return {target,copies,...partial};
   return {target,copies,db:db||inspect(copies).db}
  }catch{}
 }
 function saveGuest(i,preview){
  if(!guest||!preview||!nat24(i,2)||window.farmRestoring11)return false;
  // Commit just this visitor to the latest verified set, never the whole
  // stale session. Check the preview again after the confirmation prompt.
  const now=destinations();
  if(!now||now.target!==preview.target||now.copies.some((v,k)=>v!==preview.copies[k]))return false;
  const {db}=now;
  db.slots[i]=snapshot6();db.active=i;
  const raw=JSON.stringify(db);
  if(!decode(raw))return false;
  const old={keys,expected,problem};
  let saved=false;
  try{
   keys=now.target;expected=now.copies;problem='';guest=false;
   saved=write(raw,true)
  }finally{
   if(!saved){keys=old.keys;expected=old.expected;problem=old.problem;guest=true}
  }
  if(!saved)return false;
  slots6=db.slots;hydrate21(i);window.farmSave24?.(true);
  return true
 }
 return {open,current,write,fresh,beginGuest,destinations,saveGuest,diagnostic,
  get partial(){return problem==='damaged'&&!guest?inspect(expected):null},
  get guest(){return guest},get hasSnapshot(){return !!expected},undo:raw=>current()&&put(2,raw),get previous(){return guest?null:expected?.[2]??null},
  get safe(){return guest?null:decode(expected?.[3])},
  get problem(){return guest?'guest':problem},get recovered(){const yes=recovered;recovered=false;return yes},
  get message(){if(guest)return 'Guest play · Changes stay here until you choose Save guest farm.';return ({
   invalid:'This progress could not be saved. Your last saved farm is safe.',
   changed:'Saved in another tab. Reload to use the latest farm.',
   unavailable:'Progress is in memory only. Retry or download a backup.',
   damaged:'Start fresh or restore a backup. Your earlier saves are still on this device.',
   mirror:'Progress saved. There is no room for a second copy.'
  })[problem]||''}}
})();
slots6=[snapshot6(),clone6(default6),clone6(default6)];
function persist6(){
 if(rehearsal28)return true;
 if(window.farmRestoring11||!window.readFarm23)return false;
 clearTimeout(saveTimer6);
 if(farmStore23.guest){slots6[slot6]=snapshot6();return false}
 const db=window.readFarm23();
 const slots=db.slots.slice();
 slots[slot6]=liveSlotRC();
 const saved=farmStore23.write(JSON.stringify({...db,slots}),false,true);
 window.farmSave24?.(saved);
 return saved
}
function queue6(){clearTimeout(saveTimer6);saveTimer6=setTimeout(persist6,450)}
// Legacy keys are migration inputs. Every live write now goes through the same
// three-farm check, including queued records, slot changes and visibility saves.
save=queue6;
storeV=()=>persist6();
function useSlot6(i){
 if(i===slot6||!nat24(i,2)||!persist6())return;
 const previous=slot6,target=clone6(slots6[i]);hydrate21(i);
 if(!persist6()){slots6[i]=target;hydrate21(previous);return}
 home();profiles6()
}
function hydrate21(i){
 slot6=i;let o=slots6[i]||clone6(default6);
 // Keep the shared references, but no extension fields from the previous farm.
 for(const [live,defaults,incoming] of [[profile,default6.profile,o.profile],[p,default6.p,o.p],[v,default6.v,o.v]]){
  for(const key of Object.keys(live))if(!Object.hasOwn(defaults,key))delete live[key];
  Object.assign(live,clone6(defaults),clone6(incoming))
 }
 records.entries=clone6(o.records?.entries||{});records.legacy=clone6(o.records?.legacy||default6.records.legacy);
 best=o.best||0;extra6=clone6({...default6.extras,...o.extras});v.medals=Array.from({length:20},(_,k)=>v.medals[k]||0);mode='run';mission=0;
 reduced=v.calm;runKind6='';relay6=null;
}
window.addEventListener('pagehide',persist6);
function profiles6(){
 page('Your farm saves','<p class="note">Three separate local saves. Each keeps its own friends, ribbons and high scores on this device.</p><div class="list">'+slots6.map((o,i)=>'<button id="saveSlot'+i+'"><img src="'+avatar(o.profile.runner)+'" style="width:48px;height:43px;object-fit:contain" alt=""><span>Farm '+(i+1)+'<br><small>'+Math.floor(o.best||0)+' m · '+(o.v.medals||[]).filter(Boolean).length+' medals</small></span><b>'+(i===slot6?'Active':'Select')+'</b></button>').join('')+'</div>',[homeB,button('saveDone','Back to farm',home)]);
 slots6.forEach((o,i)=>link('saveSlot'+i,()=>useSlot6(i)))
}
const fieldRules6=[
 ['coin.webp','Paw coin','Reward','+1 coin, +1 power, points with streak multiplier.'],
 ['carrot.webp','Carrot','Reward','Restores one heart or adds six power at full health.'],
 ['pad.webp','Lily pad','Reward','Stay low to bounce high. Collect the coins above.'],
 ['pile.webp','Leaf pile','Reward','Run through it for five power. Three on the main autumn trail earn a ribbon.'],
 ['baby.webp','Duckling','Reward','Run beside a duckling to lead it home.'],
 ['basket.webp','Pumpkin supplies','Reward','+100 points plus streak points and three power.'],
 ['light','Firefly','Reward','Two power and streak points. Catch three together for extra power.'],
 ['star','Golden star','Reward','+100 points plus streak points and three power. Secret stars add +150 each when you return to the farm.'],
 ['rail.webp','Fence rail','Neutral','Land on top or run safely underneath.'],
 ['puddle.webp','Mud puddle','Neutral','Slows your run briefly but adds two power. No heart lost.'],
 ['hay.webp','Hay bale','Hazard','Jump over it or use Old Tortoise’s Shell Guard. A hit costs a heart and drops your multiplier in standard runs.'],
 ['crate.webp','Crate','Hazard','Jump over it. A collision costs one heart.'],
 ['log.webp','Wide bale','Hazard','Jump over it. A collision costs one heart.'],
 ['pool.webp','Deep water','Hazard','Jump or bounce over the water. One heart lost if you touch it.'],
 ['apple.webp','Falling hay','Hazard','Jump as the bale drops toward the arrow. A hit costs one heart.'],
 ['ribbon.webp','Finish ribbon','Reward','Restores one heart. In a standard endless run, clear the final section of each lap without a hit to earn it.']
];
// Challenges escrow pickups and quest evidence until this run resolves. An
// automatic bounce or an opening tap alone cannot authorize a whole course.
function section24(){
 return g.line24[Math.floor(g.m/100)]??={coins:0,skill:false}
}
window.markLine24=function(){
 if(mode==='trial'&&g.line24)section24().skill=true;
 if(mode==='run')g.aimed24=true
};
const pressBudget24=elapsed=>Math.max(6,Math.ceil(elapsed*1.15));
// Track cadence in constant space, even on an endless run. Buffered landings
// do not count the same finger press twice. A deliberate double tap is fine.
window.notePress24=function(){
 const now=g.courseTime26;
 const n=g.pressCount24=(g.pressCount24||0)+1,delta=now-(g.lastPress24||0);
 // Practice has no press budget. Recognize a fresh attempt after a
 // break in rapid or evenly repeated taps, including a restart after spam.
 if(g.practice25){
  const rhythmic=g.metronome24&&n>=3&&delta<2.4&&Math.abs(delta-g.spacing24)<.055;
  const rapid=n>pressBudget24(now)&&delta<1.25;
  g.calmPress25=!rhythmic&&!rapid
 }
 if(n===1)g.metronome24=now<2.25;
 if(n===2)g.spacing24=delta;
 if(n>=2&&(delta>=2.4||Math.abs(delta-g.spacing24)>=.055))g.metronome24=false;
 g.lastPress24=now;
 g.frequent24=!!(n>=4&&g.metronome24||n>pressBudget24(now))
};
function qualify24(){
 const legs=Object.values(g.line24);
 // Keep a low route valid. A well-placed clearance or high pickup earns the
 // whole section, including its lead-in and automatic lily-pad sequence.
 const timed=legs.filter(x=>x.skill);
 const practice=runKind6==='practice';
 const complete=challengeObjective24(mission,g);
 if(!practice){
  // A sprint can leave a stale rate flag at the last jump. Check the
  // full course only if every press counted and the objective was met.
  // Keep rhythmic tapping, excess presses and partial-run checks intact.
  const goal=jumpGoal20(mission);
  const deliberate=complete&&!g.metronome24&&g.pressCount24===g.inputs20&&
   g.inputs20<=Math.max(goal,pressBudget24(g.courseTime26));
  const excessive=g.inputs20>Math.ceil(goal*1.7);
  const rushed=!complete&&g.inputs20>Math.max(5,Math.ceil(g.courseTime26*.82));
  g.frequent24=!!(g.frequent24&&!deliberate||excessive||rushed)
 }
 const ok=practice?g.done&&g.practiceClear23:!g.frequent24&&timed.length>0&&g.inputs20>0;
 if(!ok)return false;
 const qualified=practice||complete||runKind6==='relay'||timed.length===legs.length;
 g.credited24=qualified?g.coins:timed.reduce((sum,x)=>sum+x.coins,0);
 // All the run's qualifying events count once, regardless of which bale came first.
 p.coins+=g.credited24;v.pads+=g.pads;v.babies+=g.babies;v.stars+=g.starCount||0;
 v.perfect+=g.perfect9||0;v.streak=Math.max(v.streak,g.high7||0);
 v.seen|=(g.visited24||0)|(1<<(g.m>=g.limit?g.prev:g.zone));
 p.sets+=g.trios24||0;p.flies+=g.lights;profile.ribbons|=g.ribbons24||0;
 if(g.runner===cast[0]){
  profile.paws+=g.credited24;profile.lights+=g.lights;p.leaps+=g.doubles24||0;
  if(g.ribbons24&1)p.barn=1
 }else if(g.runner===cast[1])p.dashes+=g.dashes;
 else if(g.runner===cast[2]){p.pads+=g.pads;p.snags+=g.catches24||0}
 else p.blocks+=g.guards24||0;
 return true
}
window.activePlay23=function(){
 if(!g)return false;
 if(mode==='trial')return !!g.played23;
 if(mode==='run')return !!(g.credited24||!g.frequent24&&(g.aimed24||g.shortcuts||g.dashes));
 if((mode==='step'||mode==='cup')&&g.frequent24)return false;
 return !!(g.inputs20||g.dashes||g.shortcuts)
};
function bankable23(){
 if(!window.activePlay23())return false;
 if(runKind6==='practice')return !!g.done;
 return mode!=='step'||g.done&&count(g.steps23||0)>=2
}
function fieldGuide6(){
 // Take a snapshot before page() switches to the menu. A paused player
 // should see the rules of this run and return through the same history.
 const bank=g?.side!=null,resting=!!g&&!powerAllowed24(),friendly=!!g&&(g.nonRanked||mode==='step');
 const runner=g?.runner||profile.runner;
 const groups=[['Moves',''],['Rewards','Reward'],['Path','Neutral'],['Hazards','Hazard']];
 const fixed={
  'hay.webp':'Follow the coins up and over the bale.',
  'crate.webp':'Jump as the crate comes close.',
  'log.webp':'Hold Jump to clear the whole bale.',
  'pool.webp':'Jump across or ride a lily pad over the water.',
  'apple.webp':'Watch the arrow. Jump as the bale drops.',
  'carrot.webp':friendly?'Six power when your hearts are full.':fieldRules6[1][3],
  'coin.webp':'+1 coin, +1 power and points. Complete the arc for 35 extra points.'
 };
 if(resting&&!bank)Object.assign(fixed,{
  'coin.webp':'One paw coin. Complete the arc for 35 extra points.',
  'carrot.webp':'Restores a missing heart.','pile.webp':'Run through the leaves for a ribbon.',
  'basket.webp':'100 points plus streak points.',light:'Catch the glowing fireflies for streak points.',
  star:'100 points and streak points.','puddle.webp':'Slows your run briefly. No heart lost.'
 });
 const picture=im=>im==='light'?'<span class="guideFirefly" aria-hidden="true">●</span>':
  im==='star'?'<span class="guideStar" aria-hidden="true">★</span>':'<img src="'+im+'" alt="">';
 const row=(im,title,copy)=>'<div class="guideRow">'+picture(im)+'<div><b>'+title+'</b>'+copy+'</div></div>';
 const power=bank?'Keep collecting power. Use it when you return to the farm.':resting?'Powers rest here. You can still jump twice.':
  'At 12 charges, tap your power or press D. '+skills[cast.indexOf(runner)].split(' · ')[1];
 const moves=row('hay.webp','Up and over','Tap Jump or press Space. Hold for height. Tap again in the air to jump twice.')+
  row('coin.webp','Follow the paw coins','Trace a whole arc for 35 extra points. A well-timed jump gives you a burst of speed in the race.')+
  row(avatar(runner),bank?'Save your power':resting?'No powers on this trail':skills[cast.indexOf(runner)].split(' · ')[0],power)+
  '<details class="rules20"><summary>How do I keep my coins?</summary><p>In Adventure and Challenges, time a jump over a hazard or reach a high pickup. Keep the coins from those stretches even if you miss the goal. Adventure banks them every 100 m and at the end of a run. In the race, coins go into your purse every 300 m.</p><p>In Practice, jump over a bale and finish. In One Step, jump or guard in two different 100 m stretches.</p></details>'+
  '<details class="rules20"><summary>How do streaks work?</summary><p>Pickups start at 10 points. Chain 5, 10, 20 or 30 to multiply points up to five times. Chain 50 for a Golden Paw Frenzy. It pulls in nearby coins and ordinary stars. Secret stars still need a clean catch. A hit can drop your multiplier one level.</p><p>In Adventure, a centered jump gives you a burst of speed and helps keep a streak of five or more going.</p></details>';
 const intro=['','Pick these up along the way.','No need to jump. Save your second jump for the next obstacle.',friendly?
  'A hit breaks your streak. You keep your hearts.':'A hit costs one heart. In Practice, Relay and One Step, it breaks your streak instead.'];
 page('Farm field guide','<div id="topics07" role="group" aria-label="Guide topics">'+
  groups.map(([title],i)=>'<button type="button" id="topic07'+i+'" aria-pressed="'+(!i)+'" aria-controls="lesson6">'+title+'</button>').join('')+
  '</div><div id="lesson6" class="list" role="region" aria-label="Moves">'+moves+'</div>',[homeB,button('practiceGuide','Practice',practice6)]);
 const body=$('lesson6');
 window.story31?.teachMenu(body);
 groups.forEach(([title,kind],i)=>{
  const btn=$('topic07'+i);
  btn.onclick=()=>{
   click();
   groups.forEach((_,j)=>$('topic07'+j).setAttribute('aria-pressed',i===j));
   body.setAttribute('aria-label',title);body.dataset.topic=kind;
   body.innerHTML=i?'<p class="guideHint07">'+intro[i]+'</p>'+
    fieldRules6.filter(r=>r[2]===kind).map(([im,n,,d])=>row(im,n,fixed[im]||d)).join(''):moves;
   if(kind==='Hazard'&&window.obstacleIcon07){
    for(const obstacle of ['crate','log']){
     const img=body.querySelector('img[src="'+obstacle+'.webp"]');
     if(img?.tagName==='IMG'){
      const icon=window.obstacleIcon07(obstacle);if(icon)img.replaceWith(icon)
     }
    }
   }
   const scroller=$('panel').querySelector('.pageScroll25');
   if(scroller)scroller.scrollTop=0
  }
 })
}
help=fieldGuide6;
function practice6(){runKind6='practice';mission=10;mode='trial';start()}
const date6=()=>new Date().toLocaleDateString('en-CA');
function dayId6(d=new Date()){let n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);return [0,4,12,9,14,5,16,17,3,7,15,1,11,6,13,8,2,10,18,19][((n%20)+20)%20]}
function daily6(){
 let i=dayId6(),[n,b,places,d]=trials[i],r=extra6.daily[date6()];if(r&&r.id!==undefined&&r.id!==i)r=null;
 page('Today’s farm challenge','<img class="vista" src="'+backgrounds[places[0]]+'.webp" alt=""><h3>'+n+'</h3><p>'+b+' · '+d+' m</p>'+challengeNotes24(i)+'<p class="note">'+(r?'Today’s best · '+r.score+' points · '+r.coins+' coins':'A fresh challenge each day.')+'</p>',[homeB,button('dailyStart','Play today',()=>{runKind6='daily';mission=i;mode='trial';start()})])
 window.barn30?.daily(i,r);
 window.academy31?.brief?.('trial',i)
}
function relayPage6(){
 page('Family relay','<img class="vista" src="cards/208.webp" alt="The farm"><p>Two turns on the same 100 m Barnyard trail. Hand the device to the next player. Most points wins, then most coins, then fewest hits.</p><p class="note">Both use '+profile.runner+' and the same difficulty. No online account or extra purchase.</p>',[homeB,button('relayStart','Player 1',()=>{relay6={runner:profile.runner,gentle:v.gentle,turns:[]};runKind6='relay';mission=10;mode='trial';start()})])
}
// Compare what we actually display. A tie to a hundredth never erases a ghost.
// Keep medals and earlier times. Only a ghost with the same movement
// rules and pace is eligible as a rival on the next start.
function paceRecord26(n){
 const ghost=extra6.ghost[n];
 return ghost?.pace26===RACE_PACE26?ghost:undefined
}
function runnerTime23(n){
 const record=paceRecord26(n);
 return record?.rules36===1?record.time:0
}
function betterTime23(t,prior){
 return !prior||Math.round(t*100)<Math.round(prior*100)
}
function ghostFor23(runner){
 const prior=paceRecord26(runner);
 return prior?.rules36===1&&validTrace24(prior)&&Math.round(prior.time*100)===Math.round(runnerTime23(runner)*100)?prior.points:null
}
function race6(){
 const runner=profile.runner,bestTime=runnerTime23(runner),personal=bestTime?'Your best · '+preciseTime17(bestTime):'Finish to save your first time.';
 const prior=paceRecord26(runner);
 const legacy=prior?.rules36===1?prior.priorTime36:prior?.time;
 const oldTime=finite24(legacy)&&legacy>0?'Previous rules · '+preciseTime17(legacy)+'<br>':'';
 const ghost=extra6.seven?.ghost===false?'Race ghost is off.':ghostFor23(runner)?'Race the shadow of your best run.':'Beat the silver marker. Your time becomes your ghost.';
 page('Big Barnyard Race','<img class="vista" src="finish.webp" alt="The race route"><p>'+runner+' · 1,200 m</p><p><b>'+personal+'</b><br>'+oldTime+ghost+'</p><div class="raceGoals20"><b>Gold</b> Under '+preciseTime17(thresholds[runner][0])+' with '+goldJumps20+' precision jumps<br><b>Silver</b> Under '+preciseTime17(thresholds[runner][1])+'<br><b>Bronze</b> Cross the ribbon</div><p class="note">Center one jump over a hazard for a burst of speed. Coins bank every 300 m. A third hit resets the stretch and adds five seconds.</p>',[homeB,button('raceStart','Race now',()=>{runKind6='';choose('cup')})])
 window.barn30?.challenge();
 window.academy31?.brief?.('cup',cast.indexOf(profile.runner))
}
function cabinet6(){
 page('Ribbon cabinet','<div class="v6Summary"><div><b>'+won()+'/20</b><small>Medals</small></div><div><b>'+count(p.master)+'/12</b><small>Masteries</small></div><div><b>'+count(v.secrets)+'/6</b><small>Secrets</small></div></div>'+tile('v6Records','ribbon.webp','Personal bests','Every runner and difficulty')+tile('v6Daily','maple.webp','Daily challenge','One new trail each day')+tile('v6Relay','cards/204.webp','Family relay','Two players, one device')+tile('v6Profile','frog-run.png','Farm saves','Three separate profiles'),[homeB,button('cabDone','Back to farm',home)]);
 link('v6Records',recordsPage);link('v6Daily',daily6);link('v6Relay',relayPage6);link('v6Profile',profiles6)
}
function step6(){if(!available(3))return runners(3);profile.runner=cast[3];runKind6='';choose('step')}
function adventure6(){runKind6='';choose('run')}
const locations6=[
 {name:'Adventure Trail',short:'Adventure',x:31,y:29,kind:'play',hint:'Run through twelve farm locations, discover six secret trails.',action:adventure6},
 {name:'Big Barnyard Race',short:'Race',x:79,y:87,kind:'race',hint:'Race 1,200 metres and beat your personal ghost.',action:race6},
 {name:'Challenge Barn',short:'Challenges',x:75,y:39,kind:'play',hint:'Twenty handcrafted goals, three medals each.',action:()=>{runKind6='';challenges()}},
 {name:'Tortoise’s Pond',short:'One Step',x:27,y:79,kind:'play',hint:'Jump or guard in two different 100 m stretches with Old Tortoise.',action:step6},
 {name:'Farm Friends',short:'Friends',x:83,y:58,kind:'',hint:'Choose a runner, see their signature ability and unlock goals.',action:()=>runners()},
 {name:'Storybook Shed',short:'Journal',x:47,y:57,kind:'',hint:'Collect 36 original illustrated story cards and six secrets.',action:journal},
 {name:'Field Guide',short:'Guide',x:26,y:43,kind:'',hint:'Learn every pickup, hazard and special object.',action:fieldGuide6},
 {name:'Ribbon Cabinet',short:'Records',x:19,y:57,kind:'',hint:'Records, daily challenges, family relay and save slots.',action:cabinet6},
 {name:'Practice Patch',short:'Practice',x:55,y:72,kind:'play',hint:'Jump over one bale. You can try all three without losing hearts.',action:practice6}
];
const hub=document.createElement('div');hub.id='hub6';hub.innerHTML=`
<div id="farmViewport" aria-label="Illustrated free roaming farm">
<div id="farmWorld" tabindex="0" aria-label="Farm map. Tap the ground to walk or tap a sign to approach.">
<div id="hubTarget" hidden></div><div id="hubAvatar" data-runner="0"><img id="hubActor" alt="Selected runner"><canvas id="hubFriend" width="400" height="320" hidden aria-hidden="true" style="position:absolute;bottom:0;width:121%;height:97%;left:-10.5%"></canvas></div>
</div><nav id="hubTop" aria-label="Farm settings"><button class="hubButton" id="hubSound">Sound</button><button class="hubButton" id="hubSettings">Settings</button><button class="hubButton" id="hubSaves">Farm 1</button></nav>
<div id="hubMobileHint">Tap a sign to walk. Tap again to enter.</div><div id="hubControls" aria-label="Walk with directional buttons"><button data-dir="up" aria-label="Walk up">▲</button><button data-dir="left" aria-label="Walk left">◀</button><button data-dir="down" aria-label="Walk down">▼</button><button data-dir="right" aria-label="Walk right">▶</button></div>
</div><aside id="hubSide"><header class="hubBrand"><strong>Frog’s Farm Dash</strong><p>The Living Storybook</p></header>
<div class="hubCard" id="hubRunner"><img id="hubRunnerPic" alt=""><div><b id="hubRunnerName">Frog</b><small id="hubRunnerAbility">Frog Leap</small></div><button class="hubButton" id="hubChange">Change</button></div>
<div class="hubCard" id="hubDestination"><h2 id="hubDestName">Explore the farm</h2><p id="hubDestHint">Walk to any sign, then interact.</p><button class="hubButton primary6" id="hubInteract" disabled>Walk to a sign</button></div>
<details id="routes65"><summary class="hubButton">Quick routes</summary><div id="hubQuick" aria-label="Walk to a farm destination"></div></details>
<p id="hubNote">Tap a sign to walk there. Tap again to enter, or use the arrow keys and Enter.</p><p class="hubCounter" id="hubProgress"></p>
</aside>`;
$('title').appendChild(hub);
let hx=59,hy=78,aim=null,walkQueue6=[],near6=-1,hubFacing=1,hubLast=0,hubWalk=0,hubDirection=new Set(),targetSign=-1,hubRAF=0;
const world6=$('farmWorld');
locations6.forEach((l,i)=>{
 const el=document.createElement('button');el.className='farmSign';el.dataset.kind=l.kind;el.id='farmSign'+i;el.style.left=l.x+'%';el.style.top=l.y+'%';el.innerHTML='<span class="signFull">'+l.name+'</span><span class="signShort">'+l.short+'</span><small>Interact</small>';el.setAttribute('aria-label','Walk to '+l.name);world6.appendChild(el);
 el.onclick=e=>{e.stopPropagation();unlock();if(near6===i){enter6(i)}else walkTo6(i)};
});
[0,1,2,3,4,5,6,7,8].forEach(i=>{
 let b=document.createElement('button');b.className='hubButton';b.textContent=locations6[i].short;b.onclick=()=>{unlock();if(near6===i)enter6(i);else walkTo6(i)};$('hubQuick').appendChild(b)
});
function hubRender6(){
 let i=cast.indexOf(profile.runner);$('hubRunnerPic').src=avatar(profile.runner);$('hubRunnerName').textContent=profile.runner;$('hubRunnerAbility').textContent=['Frog Leap','Lightning Dash','Tongue Snatch','Shell Guard'][i];$('hubAvatar').dataset.runner=i;$('hubActor').src=avatar(profile.runner);
 $('hubActor').style.visibility='';$('hubFriend').hidden=true;
 if(!hub.hidden)window.run7?.friends?.prepareHub(i);
 $('hubSound').textContent=muted?'Sound off':'Sound on';$('hubSaves').textContent='Farm '+(slot6+1);$('hubProgress').textContent=cardsWon()+' / 36 pictures · '+won()+' / 20 medals · '+count(v.secrets)+' / 6 trails';updateNear6();
}
// Walkable ground is traced over the source page: structures, garden and pond stay solid.
const entrances6=[[34,33],[79,93],[72,45],[34,78],[72,63],[57,60],[39,45],[34,65],[57,76]];
const solid6=[[0,0,100,15],[62,19,88,39],[76,44,99,59],[41,49,55,57],[13,34,37,43],[3,52,32,63],[5,82,38,95],[0,65,15,81]];
function walkable6(x,y){return x>=5&&x<=95&&y>=17&&y<=96&&!solid6.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d)}
function closestGround6(x,y){let best=null,dist=1e9;for(let j=18;j<=96;j+=2)for(let i=6;i<=94;i+=2){if(!walkable6(i,j))continue;let d=(x-i)**2+(y-j)**2;if(d<dist){dist=d;best={x:i,y:j}}}return best}
function lineWalk6(a,b){let n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)));for(let i=0;i<=n;i++)if(!walkable6(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
function pathTo6(x,y){
 let start=closestGround6(hx,hy),end=closestGround6(x,y);if(!start||!end)return false;
 let first={x:hx,y:hy};if(lineWalk6(first,end)){walkQueue6=[];aim=end;return true}
 let key=(a,b)=>a+':'+b, sk=key(start.x,start.y),ek=key(end.x,end.y),q=[start],prev=new Map([[sk,null]]),found=false;
 for(let at=0;at<q.length&&at<2500;at++){let a=q[at],k=key(a.x,a.y);if(k===ek){found=true;break}
  for(let [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2],[2,-2],[-2,2]]){let b={x:a.x+dx,y:a.y+dy},id=key(b.x,b.y);if(prev.has(id)||!lineWalk6(a,b))continue;prev.set(id,k);q.push(b)}
 }
 if(!found)return false;let chain=[],at=ek;while(at&&at!==sk){let [a,b]=at.split(':').map(Number);chain.push({x:a,y:b});at=prev.get(at)}chain.reverse();
 let reducedPath=[],from=first;for(let i=0;i<chain.length;){let chosen=i;for(let j=chain.length-1;j>=i;j--){if(lineWalk6(from,chain[j])){chosen=j;break}}from=chain[chosen];reducedPath.push(from);i=chosen+1}
 aim=reducedPath.shift()||end;walkQueue6=reducedPath;return true
}
function walkTo6(i){$('routes65').open=false;world6.focus({preventScroll:true});
 let l=locations6[i],dest=entrances6[i];if(!pathTo6(...dest))return;targetSign=i;hubDirection.clear();$('hubTarget').hidden=false;$('hubTarget').style.left=dest[0]+'%';$('hubTarget').style.top=dest[1]+'%';$('hubDestName').textContent='Walking to '+l.name;$('hubDestHint').textContent=l.hint;$('hubInteract').disabled=true;$('hubInteract').textContent='Walking…'
}
function enter6(i){$('routes65').open=false;if(state!=='home')return;click();aim=null;walkQueue6=[];targetSign=-1;hubDirection.clear();if(!extra6.visits.includes(i)){extra6.visits.push(i);persist6()}locations6[i].action()}
function updateNear6(){
 let found=-1,bestD=100;locations6.forEach((l,i)=>{let dest=entrances6[i],d=Math.hypot(hx-dest[0],(hy-dest[1])*1.22);if(d<6.5&&d<bestD){bestD=d;found=i}});
 if(near6!==found){near6=found;locations6.forEach((_,i)=>$('farmSign'+i).classList.toggle('isNear',i===found))}
 if(aim&&targetSign>=0&&near6!==targetSign)return;
 const l=locations6[near6];let name=l?l.name:'Explore the farm',hint=l?l.hint:'Walk to any sign, then interact.',label=l?'Interact':'Walk to a sign';if($('hubDestName').textContent!==name)$('hubDestName').textContent=name;if($('hubDestHint').textContent!==hint)$('hubDestHint').textContent=hint;if($('hubInteract').disabled===!!l)$('hubInteract').disabled=!l;if($('hubInteract').textContent!==label)$('hubInteract').textContent=label
}
$('hubInteract').onclick=()=>{if(near6>=0)enter6(near6)};
$('hubChange').onclick=()=>{click();runners()};
$('hubSettings').onclick=()=>{click();settings()};
$('hubSaves').onclick=()=>{click();profiles6()};
$('hubSound').onclick=()=>{mute();hubRender6()};
world6.onpointerdown=e=>{if(state!=='home'||e.target.closest('button'))return;unlock();world6.focus({preventScroll:true});const r=world6.getBoundingClientRect();let x=clamp((e.clientX-r.left)*100/r.width,6,94),y=clamp((e.clientY-r.top)*100/r.height,17,95);if(!pathTo6(x,y))return;targetSign=-1;hubDirection.clear();let end=walkQueue6.at(-1)||aim;$('hubTarget').hidden=false;$('hubTarget').style.left=end.x+'%';$('hubTarget').style.top=end.y+'%'};
const keyDir6={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
function manualWalk6(){
 aim=null;walkQueue6=[];targetSign=-1;$('hubTarget').hidden=true
}
window.hub6Key=e=>{
 if(state!=='home')return false;
 if(keyDir6[e.code]){e.preventDefault();if(document.activeElement!==world6)world6.focus({preventScroll:true});manualWalk6();hubDirection.add(keyDir6[e.code]);return true}
 if((e.code==='Enter'||e.code==='Space')&&(!document.activeElement||document.activeElement===document.body||document.activeElement===world6)){e.preventDefault();if(near6>=0)enter6(near6);return true}return false
};
addEventListener('keyup',e=>{if(keyDir6[e.code])hubDirection.delete(keyDir6[e.code])});
addEventListener('blur',()=>{hubDirection.clear();if(aim?.nudge)aim=null});
$('hubControls').querySelectorAll('button').forEach(b=>{
 const dir=b.dataset.dir;
 b.onpointerdown=e=>{
  if(state!=='home'||hub.hidden||e.button>0)return;
  e.preventDefault();unlock();b.setPointerCapture(e.pointerId);manualWalk6();hubDirection.add(dir)
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>hubDirection.delete(dir);
 // A keyboard or assistive click takes one short step, leaving focus on the
 // button. Pointer movement already ran during the hold.
 b.onclick=e=>{
  if(e.detail!==0||state!=='home'||hub.hidden||hubDirection.size)return;
  unlock();manualWalk6();
  const dx=Number(dir==='right')-Number(dir==='left'),dy=Number(dir==='down')-Number(dir==='up');
  for(let d=3;d>=1;d--){
   const end={x:clamp(hx+d*dx,6,95),y:clamp(hy+d*dy,17,96),nudge:true};
   if(lineWalk6({x:hx,y:hy},end)){aim=end;break}
  }
  wakeHub6()
 }
});
function wakeHub6(){
 if(!hubRAF&&state==='home'&&!hub.hidden&&!document.hidden){hubLast=0;hubRAF=requestAnimationFrame(hubLoop)}
}
function hubLoop(t){
 hubRAF=0;if(state!=='home'||hub.hidden||document.hidden){hubLast=0;hubDirection.clear();return}
 let dt=Math.min(.06,(t-hubLast)/1000||0);hubLast=t;
 if(state==='home'&&!hub.hidden&&!document.hidden){let dx=0,dy=0;
  if(hubDirection.size){dx=Number(hubDirection.has('right'))-Number(hubDirection.has('left'));dy=Number(hubDirection.has('down'))-Number(hubDirection.has('up'))}
  else if(aim){dx=aim.x-hx;dy=aim.y-hy;if(Math.hypot(dx,dy)<.9){hx=aim.x;hy=aim.y;aim=walkQueue6.shift()||null;if(!aim){targetSign=-1;$('hubTarget').hidden=true}dx=dy=0}}
  let d=Math.hypot(dx,dy);if(d>0){let speed=23;let move=Math.min(speed*dt,aim?d:Infinity);let nx=clamp(hx+dx/d*move,6,95),ny=clamp(hy+dy/d*move,17,96);if(walkable6(nx,ny)){hx=nx;hy=ny}else if(walkable6(nx,hy)){hx=nx}else if(walkable6(hx,ny)){hy=ny}if(Math.abs(dx)>.1)hubFacing=dx<0?-1:1;hubWalk+=dt;if(hubWalk>.52){hubWalk=0;voice('foot');}
  }
  const k=cast.indexOf(profile.runner),sprite=$('hubFriend');
  const showing=window.run7?.friends?.hub(sprite,k,window.run7.friends.walk(sprite,k,!!d,dt));
  sprite.hidden=!showing;
  if(showing)sprite.style.transform='scaleX('+hubFacing+')';
  $('hubActor').style.visibility=showing?'hidden':'';
  $('hubAvatar').style.left=hx+'%';$('hubAvatar').style.top=hy+'%';$('hubAvatar').classList.toggle('moving',!!d&&!reduced);$('hubActor').style.transform='scaleX('+(profile.runner==='Tortoise'?-hubFacing:hubFacing)+')';updateNear6()
 }else{hubDirection.clear();aim=null;walkQueue6=[];targetSign=-1}
 hubRAF=requestAnimationFrame(hubLoop)
}
const oldHome6=home;
home=function(){oldHome6();$('feedback6').hidden=true;runKind6='';hubRender6();hubDirection.clear();aim=null;walkQueue6=[];targetSign=-1;};
if(!window.cover21)hubRender6();document.addEventListener('visibilitychange',()=>{if(!document.hidden)wakeHub6()});
// A clear, immediate gameplay language. Feedback is event-based, not a wall of text.
let feedbackUntil6=0,feedbackLast6=0;
function feedback6(message,kind='good',duration=1.5){
 if(!g||state!=='run')return;let e=$('feedback6');if(!e.hidden&&e.className==='bad'&&kind!=='bad'&&g.time<feedbackUntil6)return;e.textContent=message;e.className=kind==='bad'?'bad':kind==='neutral'?'neutral':'';e.hidden=false;feedbackUntil6=g.time+duration
}
const oldEvent6=events;
events=function(o,x){
 const live=!o.dead,score=g.score,coins=g.coins,hearts=g.hp,pads=g.pads,chargeBefore=g.charge,hitCount=g.hits,follow=g.follow,priorSlide=g.slip,prevSide=g.side,kind=o.kind;
 if(x<0)(g.seenHazards??=new Set()).add(kind);let stop=oldEvent6(o,x);
 if(!live||!g)return stop;
 if(kind==='star'&&o.dead)g.starCount=(g.starCount||0)+1;
 if(kind==='pile'&&o.dead)g.leafCount=(g.leafCount||0)+1;
 if(g.hits>hitCount)return stop;
 const energy9=g.charge-chargeBefore;
 const power9=energy9>0?' · +'+energy9+' power':'';
 if(kind==='coin'&&o.dead&&[5,10,20,30,50].includes(g.chain))return stop;
 if(g.coins>coins&&g.coins<=3&&g.m<80&&runKind6!=='practice'&&$('feedback6').hidden&&g.time-feedbackLast6>.65){feedbackLast6=g.time;feedback6(g.waiting20?(mode==='step'?'Jump or guard in two stretches':'Time a jump to bank this stretch'):'+'+(g.score-score)+' points · '+(mode!=='trial'&&powerAllowed24()&&g.charge===12?'Power ready!':'+1 paw coin'), 'good',1.25)}
 else if(kind==='carrot'&&o.dead)feedback6(g.hp>hearts?'+1 heart restored':'Carrot · full hearts'+power9);
 else if(kind==='light'&&o.dead)feedback6('Firefly'+power9+' · +'+(g.score-score)+' points');
 else if(kind==='pad'&&g.pads>pads)feedback6('Lily pad · bounce boost!');
 else if(kind==='pile'&&o.dead)feedback6('Leaf pile'+power9);
 else if(kind==='puddle'&&!priorSlide&&g.slip)feedback6('Mud · slow footing'+power9,'neutral');
 else if(kind==='basket'&&o.dead)feedback6('Pumpkin supplies · +'+(g.score-score)+' points');
 else if(kind==='star'&&o.dead)feedback6('Golden star · +'+(g.score-score)+' points');
 else if(g.follow>follow)feedback6('Duckling rescued · '+g.follow+' following');
 else if(kind==='ribbon'&&o.dead)feedback6(g.hp>hearts?'Ribbon · +1 heart':g.hp===3?'Ribbon · full hearts':'Finish this section clean for a heart');
 else if(kind==='gate'&&o.dead&&!g.transition&&prevSide==null)feedback6('Main trail · keep going','neutral');
 return stop
};
const oldHit6=hit;
hit=function(x){const before=g.hits,world=g.scroll+x,t=g.time,kind=g.obstacle9,retries=g.retries;oldHit6(x);if(g.hits>before){g.impact11={world,t,kind};g.penaltyCount=(g.penaltyCount||0)+1;const name9=({hay:'Hay',log:'Wide bale',crate:'Crate',pool:'Water',apple:'Falling bale'})[g.lastImpact9]||'Hit';if(g.retries===retries)feedback6(name9+(g.nonRanked||mode==='step'?' · streak reset':' · −1 heart'+(g.chain?' · ×'+g.mult:'') ),'bad',1.15);else $('feedback6').hidden=true}};
const oldCross6=cross;
cross=function(id,out=false){$('feedback6').hidden=true;oldCross6(id,out)};
// A real trace of the player's best race, sampled by course distance and elapsed time.
function trace6(){
 if(mode!=='cup'||g.assisted||!g.trace)return;
 if(!g.wait&&g.time>=g.nextTrace){g.nextTrace=g.time+.10;g.trace.push([Math.round(g.time*100)/100,Math.round(g.m*100)/100,Math.round(g.y)])}
}
const oldStep6=step;
step=function(dt){
 const retries=g?.retries;
 oldStep6(dt);
 if(g&&state==='run'){
  if(mode==='cup'&&g.retries>retries){
   // Stop a phone left on the table from playing the same stretch forever.
   const moves=g.inputs20+g.dashes,idle=moves===(g.attemptInputs23||0);
   g.attemptInputs23=moves;
   if(idle){pause();return}
  }
  trace6();window.updateGoal20?.();
  if(!$('feedback6').hidden&&g.time>=feedbackUntil6)$('feedback6').hidden=true;
  if(runKind6==='practice'&&!g.transition&&!g.wait){
   // An attempt starts when the player gains control. Loading and countdown
   // can both be interrupted. Only the finish ledger can mark Practice won.
   if(!extra6.tutorial||!extra6.welcome25){
    extra6.tutorial=extra6.welcome25=true;
    queue6()
   }
   const phase=g.m<12?0:g.m<32?1:g.m<56?2:g.m<81?3:4;
   if(g.practiceClear23&&!g.taughtClear23){
    g.taughtClear23=true;
    feedback6(g.pages7?'Over the hay! Now reach the ribbon.':'Finish to open your storybook!','good',1.65)
   }else if(phase!==g.practicePhase&&!g.practiceClear23){
    g.practicePhase=phase;
    const hint=['Follow the gold paw coins','Tap when you see Jump',g.miss23==='early'?'Wait for Jump, then tap':'Tap earlier · watch for Jump','One more bale · watch for Jump','Finish here, then try again'][phase];
    feedback6(hint,'neutral',phase===1?1.45:1.75)
   }
  }
  if(mode!=='trial'&&powerAllowed24()&&g.charge===12&&!g.readyShown&&!g.powerTaught17&&$('feedback6').hidden){g.readyShown=g.powerTaught17=true;feedback6('Power ready · tap '+actionLabels36[cast.indexOf(g.runner)].slice(0,-1)+' or press D','good',2.2)}
  if(g.charge<12)g.readyShown=false;
 }
};
const oldDraw6=draw;
draw=function(){
 oldDraw6();
 if(!g||state!=='run'||g.transition||g.wait)return;
 // A brief ground marker identifies the collision even after the object is removed.
 if(g.impact11){
  let age=g.time-g.impact11.t,x=px+g.impact11.world-g.scroll;
  if(age<.38&&x>0&&x<W){
   ctx.save();ctx.globalAlpha=reduced?1:Math.max(0,1-age/.38);
   ctx.strokeStyle='#ffe1a0';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,ground+4,30,8,0,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#713619';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()
  }else if(age>=.38)g.impact11=null
 }
 // The active trail cue is drawn in the accessible HUD by V14.
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 if(mode==='cup'&&g.ghost?.length>1){
  const a=g.ghost;let k=g.ghostIndex||0;if(k>=a.length-1)k=a.length-2;while(k<a.length-2&&a[k+1][0]<g.time)k++;g.ghostIndex=k;
  let b=a[k],c=a[k+1],f=clamp((g.time-b[0])/(c[0]-b[0]||.25),0,1),m=b[1]+(c[1]-b[1])*f,y=b[2]+(c[2]-b[2])*f,x=px+(m-g.m)*32;
  if(x>30&&x<W-30&&g.time>=b[0]&&g.time<=a.at(-1)[0]&&c[0]-b[0]<1.2){
   const near=g.items.some(o=>!o.dead&&['log','hay','pool','apple','crate'].includes(o.kind)&&Math.abs(px+sx(o)-x)<116);
   const distance=Math.hypot(x-px,y-g.y);
   ctx.globalAlpha=Math.min(near?.085:.37,.045+.325*clamp((distance-24)/125,0,1));
   const who=cast.indexOf(g.runner);
   if(who>=2)window.run7.friends.ghost(ctx,who,x,ground-y,m,y,a,k,f);
   else if(who===1){
    if(!window.run7.blaze.ghost(ctx,x,ground-y,m,y,a,k,f))
     picture('blaze-run',x,ground-y,138,128)
   }else if(!window.run7.dogGhost(ctx,x,ground-y,m,y,a,k,f)){
    picture('frog-run',x,ground-y,137*.969,137)
   }
  }
 }
 ctx.restore()
};
// Keep checkpoint feedback in the pace label so it never covers a jump cue.
const paceLive20=pace17;
pace17=function(){
 const live=paceLive20();
 return g.split20?.until>g.time?g.split20.label:live
};
const previousStart6=start;
start=function(previous07){
 if(!ready){previousStart6();return}
 previousStart6(previous07);if(!g)return;
 if(mode==='run')g.slot07=slot6;
 if(mode==='trial')g.medal07=records.entries[recordKey(g.runner,mode,g.assisted)]?.medals?.[mission]||0;
 g.trace=mode==='cup'?[[0,0,0]]:[];g.nextTrace=.1;g.best17=mode==='cup'?runnerTime23(g.runner):0;
 g.previousDistance23=records.entries[recordKey(g.runner,'run',g.assisted)]?.distance||0;
 g.ghost=mode==='cup'?ghostFor23(g.runner):null;g.ghostIndex=0;g.nonRanked=runKind6==='practice'||runKind6==='relay';g.starCount=0;g.leafCount=0;g.penaltyCount=0;feedbackLast6=0;$('feedback6').hidden=true;
 $('lives').hidden=g.nonRanked||mode==='step';
 if(runKind6==='practice'){v.mode='trial';g.assisted=true;g.hp=3;hud()}
 statusBar()
 if(runKind6==='relay'&&relay6){g.runner=relay6.runner;g.assisted=relay6.gentle}
};
// Extend the alternate route patterns without random impossible stacks. Three authored
// layouts for each of the twelve distinct sections, using fixed safe reward lanes.
const authored6=[
 [[360,65],[1220,55],[2040,230]],[[310,58],[1295,235],[2620,55]],[[335,58],[1180,180],[2590,215]],
 [[385,58],[1180,55],[2700,180]],[[360,58],[1220,215],[2670,58]],[[380,58],[1120,195],[2550,210]],
 [[275,55],[1070,140],[2030,225]],[[255,55],[1110,140],[2090,230]],[[280,55],[1180,145],[2110,200]],
 [[300,58],[930,55],[2440,190]],[[360,58],[1010,190],[2470,55]],[[280,58],[1450,55],[2635,190]],
 [[280,55],[1190,55],[2320,55]],[[300,55],[1200,185],[2350,55]],[[305,55],[1360,55],[2400,185]],
 [[270,55],[930,100],[2810,55]],[[270,55],[990,190],[2790,55]],[[275,55],[920,190],[2710,55]],
 [[270,55],[1150,55],[2690,180]],[[285,55],[1220,55],[2670,55]],[[275,55],[1160,190],[2660,55]],
 [[275,55],[1230,195],[2340,55]],[[290,55],[1150,190],[2320,55]],[[300,55],[1200,55],[2380,155]],
 [[280,55],[975,55],[2850,55]],[[280,55],[1030,75],[2860,200]],[[290,55],[1070,55],[2880,55]],
 [[270,55],[1310,55],[2580,58]],[[290,55],[1360,160],[2590,55]],[[300,55],[1370,55],[2600,160]],
 [[275,55],[1090,55],[2630,55]],[[290,55],[1110,170],[2670,55]],[[300,55],[1100,55],[2680,170]],
 [[285,55],[1060,55],[2100,55]],[[280,55],[1050,170],[2100,55]],[[290,55],[1090,55],[2120,170]]
];
const oldPopulate6=populate;
populate=function(){
 let prev=g.built;oldPopulate6();
 for(let sec=prev+1;sec<=g.built;sec++){
  const z=route(sec),variant=mode==='cup'?1:mode==='trial'?mission%3:Math.floor(sec/12)%3;
  // The course builder owns every finish, including Practice.
  if(runKind6==='practice')continue;
  for(const [off,y] of authored6[z*3+variant]){const x=sec*3200+off;if(x>=g.limit*32)continue;if(!g.items.some(o=>Math.abs(o.x-x)<72&&((o.y||0)-y)**2<6400)&&!g.items.some(o=>['hay','crate','log','pool','gate'].includes(o.kind)&&Math.abs(o.x-x)<140&&y<115))g.items.push({kind:'coin',x,y})}
 }
};
function hitTip23(){
 const name=({hay:'hay',log:'wide bale',crate:'crate'})[g.lastImpact9];
 if(name&&g.miss23)return 'Jump a little '+(g.miss23==='early'?'later':'earlier')+' at the '+name+'.';
 return ({pool:'Stay low on lily pads, then ride the bounce.',apple:'Jump as the falling bale reaches the road.',crate:'Aim at the coin arc over the crate.',log:'Hold your jump over wide bales.',hay:'Tap as the bale gets close.'})[g.lastImpact9]
}
const oldEnd6=end;
function resolveRun24(){
 const thisKind=runKind6;
 g.played23=mode==='trial'?qualify24():bankable23();
 g.goalMet23=!!(g.played23&&g.done&&(mode!=='trial'||thisKind==='practice'||thisKind==='relay'||challengeObjective24(mission,g)));
 const rec={runner:g.runner,score:g.played23?g.score:0,coins:g.played23?(g.credited24??g.coins):0,hits:g.hits,clean:g.clean,time:g.time,done:g.goalMet23,stars:g.starCount||0};
 if(mode==='cup'&&g.goalMet23&&g.trace?.length){
  g.trace.push([g.time,g.limit,Math.round(g.y)]);
  const tieWithoutTrace=!ghostFor23(g.runner)&&Math.round(g.time*100)===Math.round(g.best17*100);
  const previous=paceRecord26(g.runner),bestMedal20=Math.max(previous?.bestMedal20||0,raceRank(g.runner,g.time));
  if(betterTime23(g.time,g.best17)||tieWithoutTrace){
   const record={pace26:RACE_PACE26,rules36:1,time:g.time,points:g.trace,bestMedal20};
   const priorTime=previous?.rules36===1?previous.priorTime36:previous?.time;
   if(finite24(priorTime)&&priorTime>0)record.priorTime36=priorTime;
   if(validTrace24(record))extra6.ghost[g.runner]=record
  }else if(previous)previous.bestMedal20=bestMedal20
 }
 if(thisKind==='daily'&&g.played23){
  const key=g.claimDate7||date6(),old=extra6.daily[key];
  if(!old||old.id!==mission||Number(rec.done)>Number(old.done)||rec.done===old.done&&rec.score>old.score)extra6.daily[key]={id:mission,score:rec.score,coins:rec.coins,done:rec.done};
  for(let k of Object.keys(extra6.daily).sort().slice(0,-35))delete extra6.daily[k]
 }
 if(g.played23)extra6.runs++;
 if(thisKind==='relay'&&relay6){
  relay6.turns.push(rec);
  if(relay6.turns.length===2)extra6.relay=relay6.turns.slice()
 }
 g.recap24=rec;resolveScore24()
}
end=function(){
 const thisKind=runKind6,rec=g.recap24;
 oldEnd6();$('feedback6').hidden=true;
 const summary='<div class="v6Summary"><div><b>'+rec.score+'</b><small>Points</small></div><div><b>'+rec.coins+'</b><small>Paw coins</small></div><div><b>'+rec.hits+'</b><small>Hits</small></div></div>';
 if(!g.played23&&thisKind!=='relay'){
  const practice=thisKind==='practice',step=mode==='step',daily=thisKind==='daily';
  const retry=practice?practice6:daily?()=>{runKind6='daily';mission=dayId6();mode='trial';start()}:start;
  const cadenceHint=mode==='trial'&&g.challenge24?.high
   ?'Wait for the jump cue. Tap again in the air for a high pickup, then let your runner land.'
   :'Wait for the jump cue. Try one tap per obstacle to keep your coins.';
  const hint=g.frequent24?cadenceHint:mode==='trial'&&!practice?([3,12].includes(mission)?'Jump over a hay bale. Then stay low to bounce on the pads.':mission===14?'Jump onto a low rail to earn your coins.':'Time a jump over a hazard or catch a high pickup to keep your coins.'):practice?(g.miss23==='early'?'Wait for Jump before tapping. ':g.inputs20?'Tap a little earlier, as soon as you see Jump. ':'Tap or press Space when you see Jump. ')+'Clear any one of the three bales, then reach the ribbon.':step?'Jump or use Shell Guard in two different 100 m stretches. You have four chances.':'Tap the trail or press Space to jump and keep your paw coins.';
  modal(g.frequent24?'One step. Then another.':practice?'Up and over the hay':step?'Try two stretches':'Ready to jump?', '<img class="portrait" alt="" src="'+(practice?'hay.webp':avatar(g.runner))+'"><p>'+hint+'</p><p class="note">No coins banked this time.</p>',[homeB,button(practice?'practiceGo':daily?'dailyAgain':'replay','Try again',retry)]);
  return
 }
 if(thisKind==='relay'&&relay6){
  if(relay6.turns.length===1){modal('Pass to Player 2',summary+'<p>Player 1 finished. Give the device to your partner. Same runner, same trail.</p>',[homeB,button('relayNext','Player 2',()=>{runKind6='relay';mission=10;mode='trial';profile.runner=relay6.runner;start()})])}
  else{let [a,b]=relay6.turns,compare=(b.score-a.score)||(b.coins-a.coins)||(a.hits-b.hits);modal(compare===0?'It’s a tie!':compare>0?'Player 2 wins!':'Player 1 wins!','<div class="v6Summary"><div><b>'+a.score+'</b><small>Player 1</small></div><div><b>'+b.score+'</b><small>Player 2</small></div><div><b>'+Math.abs(a.score-b.score)+'</b><small>Difference</small></div></div><p>Both took one step, then another.</p>',[homeB,button('relayAgain','Play again',relayPage6)]);relay6=null}
 }else if(thisKind==='practice'){
  modal('Over the hay, '+rec.runner+'!',summary+'<p>In Adventure, a hit costs a heart. Grab a carrot to get it back.</p>',[homeB,['practiceAgain','Practice again','wood',practice6],button('practiceGo','Start Adventure',adventure6)])
 }
 else if(thisKind==='daily'){modal(rec.done?'Daily challenge complete!':'Try today’s trail again',summary+'<p>Today’s best · '+(extra6.daily[g.claimDate7||date6()]?.score||rec.score)+' points</p>',[homeB,button('dailyAgain','Try again',()=>{runKind6='daily';mission=dayId6();mode='trial';start()})])}
 else{
  const tip9=hitTip23();
  let next9='';
  if(mode==='run'){
   const previous=g.previousDistance23,dist=Math.floor(g.m),delta=dist-previous;
   const personal=!previous?'':delta>0?'Beat your best by '+delta+' m. ':delta===0?'Matched your best. ':1-delta+' m to beat your best. ';
   next9=personal+(tip9||'Trace a whole coin arc for 35 extra points.')
  }
  const el=document.createElement('div');
  if(mode==='cup'){
   const diff=(Math.round(g.time*100)-Math.round(g.best17*100))/100;
   const verdict=!g.best17?'First finish':diff===0?'Matched your best':diff<0?'New best · '+(-diff).toFixed(2)+'s faster':diff.toFixed(2)+'s off your best';
   let tip=g.retries?'Checkpoint penalties added '+g.retries*5+' seconds. '+(tip9||'Save your power for a tricky stretch.'):g.finalGap17<-.1&&diff>0?'You led with 100 m left. Center your jumps on the last hill.':g.hits?tip9||'Watch the jump cue.':!g.dashes?'Use a full power meter on the next stretch.':!g.perfect9?'Try one centered jump for a speed burst.':g.arcs9?'You collected '+g.arcs9+(g.arcs9===1?' full coin arc.':' full coin arcs.'):'Follow a full coin arc for 35 extra points.';
   const rank=raceRank(g.runner,g.time),missing=goldJumps20-(g.perfect9||0);
   const [gold,silver]=thresholds[g.runner],goal=rank===1?silver:gold;
   const need=Math.max(0,(Math.round(g.time*100)-Math.round(goal*100)+1)/100);
   const wins=[];
   if(need>0)wins.push('cut '+need.toFixed(2)+'s');
   if(rank===2&&missing>0)wins.push('land '+missing+' more precision jump'+(missing===1?'':'s'));
   if(rank<3&&wins.length)tip='For '+medals[rank+1].toLowerCase()+', '+wins.join(' and ')+'.'+(g.retries?' Restarts added '+g.retries*5+'s.':'');
   if(g.splits20){
    g.splits20[12]=diff;
    let gain=.05,section=-1,loss=.05,slow=-1;
    for(let j=0;j<12;j++){
     const change=g.splits20[j]-g.splits20[j+1];
     if(change>gain){gain=change;section=j}
     if(-change>loss){loss=-change;slow=j}
    }
    if(!g.retries&&rank===3){
     if(diff>=0&&slow>=0)tip='You lost '+loss.toFixed(2)+'s in '+names[mainRoute[slow]]+'. Center your jumps there.';
     else if(section>=0)tip='You gained '+gain.toFixed(2)+'s in '+names[mainRoute[section]]+'.'
    }
   }
   el.className='finish17';
   el.innerHTML='<strong>'+verdict+(g.best17?' · Was '+preciseTime17(g.best17):'')+'</strong>'+summary+'<div class="splits17">'+(g.perfect9||0)+(g.perfect9===1?' precision jump · ':' precision jumps · ')+(g.high7||0)+' best streak</div><p>'+tip+'</p>'
  }else{
   el.innerHTML=summary+(next9?'<p class="note">'+next9+'</p>':'');
   if(mode==='run')el.innerHTML+='<details class="extras20"><summary>Run details</summary>Best streak '+(g.high7||0)+' · Full arcs '+(g.arcs9||0)+' · Precision jumps '+(g.perfect9||0)+'</details>'
  }
  const choices=$('panel').querySelector('.choices');$('panel').querySelector('.details')?.remove();$('panel').insertBefore(el,choices);
 }
};
const oldPause6=pause;
pause=function(){oldPause6();$('feedback6').hidden=true};
const oldShowHUD6=showHUD;
showHUD=function(){oldShowHUD6();$('feedback6').hidden=true;if(state==='home')hubRender6()};
function share6(){
 const url=location.origin+location.pathname;if(navigator.share)navigator.share({title:'Frog’s Farm Dash',text:'Explore the illustrated farm!',url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>feedbackShare6()).catch(()=>{})}
function feedbackShare6(){page('Share the farm','<p class="note">Game link copied. Access is governed by the current site sharing settings.</p>',[homeB,button('doneShare','Back',home)])}
const shareButton6=document.createElement('button');shareButton6.className='hubButton';shareButton6.textContent='Share';shareButton6.onclick=share6;$('hubTop').appendChild(shareButton6);
const oldSettings6=settings;
settings=function(){oldSettings6();let b=document.createElement('button');b.className='wood';b.textContent='About the game';b.onclick=()=>page('A Dog Named Frog','<img class="vista" src="cards/208.webp" alt="The illustrated farm"><p>Frog’s Farm Dash · The Living Storybook Edition</p><p>Based on the A Dog Named Frog picture book series by Joshua A. Lanham. Big Barnyard Race illustrations by Kelly Chuong.</p><p class="note">Original book art · Storybook read by Joshua A. Lanham · Frog’s barks by Sirius · Original synthesized farm guide. Local-only game saves; no ads, tracking, or online leaderboard.</p><p><a href="https://adognamedfrog.com" target="_blank" rel="noopener noreferrer" style="color:#39522e">Visit A Dog Named Frog</a></p>',[homeB,button('aboutBack','Settings',settings)]);$('panel').querySelector('.choices').appendChild(b)};
const oldRunner6=runners;
runners=function(i=cast.indexOf(profile.runner)){oldRunner6(i);let on=available(i);if(on){
 let btn=document.createElement('button');btn.className='wood';btn.textContent='Race with '+cast[i];btn.onclick=()=>{profile.runner=cast[i];save();runKind6='';choose('cup')};$('panel').querySelector('.choices').appendChild(btn)
 }};
$('hold').onclick=pause;
