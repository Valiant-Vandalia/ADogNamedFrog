'use strict';
const $=id=>document.getElementById(id), canvas=$('field'),ctx=canvas.getContext('2d'),music=$('music');
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n)), rand=(a,b)=>a+Math.random()*(b-a);
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// A previous service worker can still control the new page. Give changed
// paintings a separate URL before the first request, including every retry.
function artPathRC(src){
 return /^(?:stride\.webp|frog-run\.png|parts\/(?:frog|blaze)(?:-clean|\d)?\.webp|wardrobe16\/(?:sheet-[03]|frog-07-0|(?:frog|tortoise)-\d{2}-thumb)\.webp)$/.test(src)?src+'?art=rc1':src
}
const art={};
// Share both the decoded surface and in-flight work. The deadline begins
// at dispatch, never while waiting behind other images on a slow connection.
const imageBank11=new Map(),imageQueue11=[];
let activeImages11=0;
function imageEntry11(src){
 const url=new URL(artPathRC(src),document.baseURI).href;
 if(!imageBank11.has(url))imageBank11.set(url,{url,im:new Image(),status:'idle',priority:0});
 return imageBank11.get(url)
}
function pumpImages11(){
 while(activeImages11<6&&imageQueue11.length){
  const entry=imageQueue11.shift();
  entry.status='loading';activeImages11++;
  decodeImage11(entry.url,entry.im).then(im=>{
   entry.status='ready';entry.resolve(im)
  },error=>{
   entry.status='failed';entry.reject(error)
  }).finally(()=>{
   activeImages11--;pumpImages11()
  })
 }
}
function loadImage11(src,priority=0){
 const entry=imageEntry11(src);
 if(entry.status==='idle'||entry.status==='failed'){
  entry.status='queued';entry.priority=priority;
  entry.promise=new Promise((resolve,reject)=>{entry.resolve=resolve;entry.reject=reject});
  imageQueue11.push(entry)
 }
 if(entry.status==='queued'){
  entry.priority=Math.max(entry.priority,priority);
  imageQueue11.sort((a,b)=>b.priority-a.priority);pumpImages11()
 }
 return entry.promise
}
async function decodeImage11(src,im){
 // A request can remain pending indefinitely without dispatching an error.
 // Bound decode as well as transport. Rapid errors may use the remaining time
 // to retry, while a stalled server cannot hold the farm or course gate open.
 const deadline=performance.now()+12000;
 for(let attempt=0;attempt<3;attempt++){
  const remaining=deadline-performance.now();if(remaining<=0)break;
  let timer;
  try{
   im.src=src+(attempt?(src.includes('?')?'&':'?')+'retry='+attempt:'');
   await Promise.race([im.decode(),new Promise((_,fail)=>{
    timer=setTimeout(()=>fail(Error('Illustration timeout')),remaining)
   })]);
   if(!im.naturalWidth)throw Error('Empty illustration');
   return im
  }catch(err){
   if(err?.message==='Illustration timeout'&&im.complete&&im.naturalWidth>0&&im.naturalHeight>0)return im;
   if(performance.now()>=deadline){im.removeAttribute?.('src');break}
  }finally{clearTimeout(timer)}
  if(attempt<2)await new Promise(resolve=>setTimeout(resolve,180*(attempt+1)))
 }
 throw Error('Illustration unavailable: '+src)
}
function assetNotice11(fatal=false){
 const box=$('assetNotice11');if(!box||box.dataset.fatal==='true'&&!fatal)return;
 box.hidden=false;box.dataset.fatal=String(fatal);
 $('assetMessage11').textContent=fatal?'A required game illustration could not load. Check your connection and retry.':'Some illustrations could not load. You can keep playing or retry the download.';
 $('assetDismiss11').hidden=fatal
}
const runnerPlatesRC=['frog-run','blaze-run','spring','tortoise'];
const courseArt11=['track','woods','pond','garden','orchard','finish','moon','meadow','mud','fence','hollow','crossing',
 'pad','pool','carrot','pile','maple','road','ribbon','rail','post','coin','hay','crate','log','baby','pig','duck',
 'hen','rooster','judge','basket','apple','puddle','tortoise','pond-frog-jump'];
const artSource11=id=>id+(id.includes('-')&&id!=='pond-frog-jump'?'.png':'.webp');
for(const id of new Set([...courseArt11,...runnerPlatesRC,'frog-worried'])){
 art[id]=imageEntry11(artSource11(id)).im
}
// Practice and relay use mission 10's only section (zone 0). The wide bale
// is drawn with the hay texture, the finish ribbon is drawn procedurally.
// Other modes have forks or changing routes, so load the full course set.
function coursePlan11(short){
 // Tortoise can be a spectator or the selected runner. The runner list
 // makes his painting required only when it is needed to play.
 const optional=['pig','duck','hen','rooster','judge','tortoise','pond-frog-jump','maple','log','crate','ribbon'];
 const list=short?['track','road','coin','hay','rooster']:courseArt11;
 return {required:list.filter(id=>!optional.includes(id)).map(artSource11),
  optional:list.filter(id=>optional.includes(id)).map(artSource11)}
}
let W,H,ground,px,ratio,state='home',g,frame=0,last=0,ac,muted=false,best=0,backTo,ready=false;
try{best=Number(localStorage.getItem('frogBestV1'))||0;muted=localStorage.getItem('frogMute')==='1'}catch{}
// Only the device mute preference lives outside the current farm snapshot.
// Never write stale single-farm data while booting or in an older open tab.
const remember=(name,value)=>{if(name==='frogMute')try{localStorage.setItem(name,value)}catch{}};
const profile={ribbons:0,runner:'Frog',paws:0,lights:0,longest:best};
try{
 const saved=JSON.parse(localStorage.getItem('farmDashV2')||'{}');
 for(let key of ['paws','lights','longest','ribbons'])if(Number.isSafeInteger(saved[key]))profile[key]=Math.max(profile[key],saved[key]);
 profile.ribbons&=63
}catch{}
// One fixed pace per build. Keep the stopwatch, input, UI and media on
// elapsed seconds. A second clock advances the authored jump and course.
const RACE_PACE26=135;
const paceFactor26=RACE_PACE26/100;
const adjustedGoal26=t=>Math.round(t*100/paceFactor26)/100;
const blazeGoal26=adjustedGoal26(81);
function paceAt26(r,kind){
 // The race clock applies to every main course from the first moving tick.
 // Practice and Little Paws already reduce the underlying travel speed.
 // Side trails scale their individually authored jump arcs at entry.
 if(r.trail27)return r.trail27.factor;
 // A four-per-cent finishing kick on the long home straight. Technical
 // challenges keep one steady rhythm for their required pickups.
 const left=r.limit-r.m;
 if((kind==='cup'||kind==='trial'&&r.limit>=300&&r.zone===5)&&left<55){
  const u=clamp((55-left)/40,0,1);
  return paceFactor26*(1+.04*u*u*(3-2*u))
 }
 return paceFactor26
}
const cast=['Frog','Blaze','Green Frog','Tortoise'],pics=['frog-run.png','blaze-run.png','spring.webp','tortoise.webp'];
const p={open:1,master:0,gold:0,coins:profile.paws,flies:profile.lights,sets:0,leaps:0,barn:0,clean:0,dashes:0,speed:0,fast:0,snags:0,pads:0,pond:0,blocks:0,paths:0,safe:0,rumble:true,fx:75,step:false};
try{let old=JSON.parse(localStorage.getItem('farmFour')||'null');if(old){for(let k in p)if(typeof p[k]===typeof old[k])p[k]=old[k]}else if(profile.longest>=300&&profile.paws>=150&&profile.lights>=5)p.open|=2;
 let n=JSON.parse(localStorage.getItem('farmDashV2')||'{}').runner;if(cast.includes(n)&&p.open&1<<cast.indexOf(n))profile.runner=n}catch{}
function earned(){return !!(p.open&2)}
const available=i=>!!(p.open&1<<i);
function save(){remember('farmDashV2',JSON.stringify(profile));remember('farmFour',JSON.stringify(p))}
function goals(i){return window.goals19?.(i)||[]}
function mastery(i){
 return [[['Double jumps',p.leaps,10],['Clean barnyard section',p.barn,1],['Race without a hit',p.clean,1]],
 [['Lightning dashes',p.dashes,10],['Win Against the Wind',p.speed,1],['Race under '+blazeGoal26+' seconds',p.fast,1]],
 [['Tongue catches',p.snags,25],['Lily pad bounces',p.pads,15],['Perfect Hidden Pond',p.pond,1]],
 [['Shell blocks',p.blocks,10],['Secret trails completed',p.paths,3],['Race without losing a heart',p.safe,1]]][i]
}
function evaluate(){
 for(let i=0;i<4;i++){
  mastery(i).forEach(([,x,n],j)=>{let bit=1<<(3*i+j);if(x>=n&&!(p.master&bit)){p.master|=bit;if(g)g.prizes.push(cast[i]+' · '+['Bronze','Silver','Gold'][j]+' ribbon')}})
 }
 save()
}
function award(){if(window.activePlay23?.()===false)return;if(g.runner==='Frog'&&mode==='run'&&!g.assisted)profile.longest=Math.max(profile.longest,Math.floor(g.m));evaluate()}
function updateRunner(){
 renderHome();$('runner').innerHTML='<img src="'+avatar(profile.runner)+'" alt="">Runners';
 $('runner').setAttribute('aria-label','Runners. Selected '+profile.runner)
}
function avatar(n){return artPathRC(pics[cast.indexOf(n)]||pics[0])}
function badges(i=1,open=false){
 return '<div class="tasks">'+(open?mastery(i):goals(i)).map(([a,x,n],j)=>'<div class="goal"><div>'+(open?'<i class="pin p'+j+(x>=n?' lit':'')+'"></i>':'')+a+'<b>'+(x>=n?'✓ ': '')+Math.min(x,n)+' / '+n+'</b></div><div class="meter"><i style="width:'+Math.min(100,x*100/n)+'%"></i></div></div>').join('')+'</div>'
}
const skills=[
 'Frog Leap · Leap high from the ground or in midair, even after two jumps.',
 'Lightning Dash · Run 20% faster for a short burst. Keep jumping over hazards.',
 'Tongue Snatch · Reach ahead for treats for 4½ seconds. Keep jumping over hazards.',
 'Shell Guard · Block hazards for six seconds.'
];
const actionLabels36=['Leap!','Sprint!','Snatch!','Guard!'];
function runners(i=cast.indexOf(profile.runner)){
 state='runners';$('dash').hidden=true;
 const open=available(i),n=cast[i];
 modal('Choose a Runner','<div class="stable">'+cast.map((a,k)=>'<button class="stall '+(!available(k)?'locked':'')+'" aria-pressed="'+(i===k)+'" id="pet'+k+'"><img alt="" src="'+avatar(a)+'"><span>'+a+'</span></button>').join('')+'</div><p class="skill">'+skills[i]+'</p><div class="caption">'+(open?'Mastery ribbons · '+count(p.master>>i*3&7)+' of 3':'Unlock '+n)+'</div>'+badges(i,open),[['atlasBtn','Secret trails','wood',mapPage],button('choose','Back to farm',home)]);
 cast.forEach((a,k)=>link('pet'+k,()=>{if(available(k)){profile.runner=a;save();updateRunner();voice('double',k);if(mode==='step'&&k!==3){mode=v.mode='run';storeV()}}runners(k)}))
}
function mapPage(){
 page('Secret trails','<div class="map">'+sideNames.map((n,i)=>'<button id="path'+i+'" class="'+((p.gold>>i)&1?'gilt':(v.secrets>>i)&1?'found':'')+'"><img src="'+trinkets[i]+'.webp" alt=""><b>'+n+'</b><small>'+((p.gold>>i)&1?'★ Gold keepsake':(v.secrets>>i)&1?'✓ Found':names[gateZones[i]])+'</small></button>').join('')+'</div><p>'+count(v.secrets)+' / 6 trails · '+count(p.master)+' / 12 mastery ribbons</p>'+(p.master===4095?'<button id="honor" class="earned">Barnyard champions →</button>':'<small>Earn all 12 ribbons for a special page.</small>')+collection(),[homeB,['team','Runners','wood',()=>runners()],button('routes','Modes',modes)]);
 if(p.master===4095)link('honor',()=>page('Barnyard champions','<img class="artcard" src="cards/204.webp" alt="Friends on the farm"><p>Four friends. Twelve ribbons. One step, then another.</p>',[homeB,button('mapBack','Map',mapPage)]));
 sideNames.forEach((n,i)=>link('path'+i,()=>page(n,'<img class="portrait" src="'+trinkets[i]+'.webp" alt=""><p>Look for the fork in '+names[gateZones[i]]+' during Adventure Run.</p><p>'+tasks[i]+'</p><p class="note">Find all eight stars for a gold keepsake.</p>',[homeB,['returnMap','Map','wood',mapPage],button('explore','Adventure',()=>choose('run'))])))
}

const feats=['Clear the barnyard without a hit','Catch all 3 fireflies','Bounce on all 3 lily pads','Grab both carrots','Run through all 3 piles','Clear Ribbon Hill without a hit'];
function collection(){
 return '<div class="tasks collection"><b>'+(profile.ribbons===63?'Gold trail earned!':'Win six ribbons for a gold trail')+'</b>'+feats.map((f,i)=>'<div class="feat '+(profile.ribbons&(1<<i)?'won':'')+'"><i></i>'+f+'</div>').join('')+'</div>'
}
function ribbon(){
 if(mode==='trial'){g.ribbons24=(g.ribbons24||0)|(1<<g.zone);return}
 if(window.activePlay23?.()===false)return;
 let bit=1<<g.zone;
 if(profile.ribbons&bit)return;
 profile.ribbons|=bit;save();burst(0,130,24,'#ffd133',245);
 bonus(profile.ribbons===63?'Gold trail unlocked!':names[g.zone]+' ribbon!')
}

const names=['Barnyard','Firefly Woods','Lily Pond','Vegetable Patch','Autumn Orchard','Ribbon Hill','Duck Crossing','Pigpen','Old Fence Line','Tortoise’s Hollow','Moonlit Farm','Great Meadow'];
const backgrounds=['track','woods','pond','garden','orchard','finish','crossing','mud','fence','hollow','moon','meadow'];
const mainRoute=[0,1,2,6,3,7,8,4,9,11,10,5];
const sideNames=['Hidden Pond','Tortoise’s Hollow','The Forgotten Hayloft','Autumn Shortcut','Firefly Hollow','Moonlight Meadow'];
const gateZones=[2,9,8,0,1,10];
const friends=['rooster','hen','pond-frog-jump','hen','hen','rooster','duck','pig','rooster','tortoise','tortoise','rooster'];
const hints=['Tap to jump. Tap twice to go higher.','Catch the 3 glowing fireflies','Stay low for a lily pad boost','Jump for pumpkins and carrots','Run through leaf piles to charge power','Break the ribbon for a heart','Gather the ducklings for Mike T.','Mud slows you · jump over or collect power','Land on the rails for more coins','Time your jumps over paired posts','Follow the lanterns and stars','LeBrooster’s sprint! Collect 8 coins.'];
const trials=[
 ['First Steps','Run 150 m without a hit',[0,8],150,s=>s.hits===0,{silver:15,gold:23,jumps:5,precision:1}],
 ['Then Another','Clear 3 sections without a hit',[0,3,5],300,s=>s.clean>=3,{silver:35,gold:52,jumps:12,highArcs:5}],
 ['Slow and Steady','Reach 300 m without using a power',[1,7,8],300,s=>s.m>=300,{silver:22,gold:32,jumps:9,highArcs:2,powers:false}],
 ['Frog at Heart','Clear two bales and bounce on ten pads',[2,2,2,2],400,s=>s.pads>=10&&s.pondClears20>=2,{silver:44,gold:66,jumps:7,highArcs:3}],
 ['Follow the Light','Catch all 3 fireflies in the woods',[8,1],200,s=>s.lights>=3,{silver:10,gold:16,jumps:6,high:'light',precision:1}],
 ['Helping Hands','Bring 5 ducklings home',[6,6],200,s=>s.babies>=5,{silver:12,gold:17,jumps:8,highArcs:4}],
 ['Brave Little Dog','Clear Moonlit Farm with just one heart',[9,10],200,s=>!s.hits,{silver:16,gold:24,jumps:8,highArcs:3}],
 ['The Long Way Home','Run 600 m on the main trail',[0,1,2,8,4,5],600,s=>s.m>=600,{silver:64,gold:91,jumps:15,highArcs:4,shortcuts:false}],
 ['Against the Wind','Sprint through two meadows with at most one hit',[11,11],200,s=>s.hits<=1,{silver:30,gold:43,jumps:9,highArcs:5}],
 ['Keep Going','Start at one heart and finish with at least two',[3,7,5],300,s=>s.hp>=2,{silver:31,gold:44,jumps:14,high:'carrot',carrots:2}]
];
const medals=['Try again','Bronze','Silver','Gold'];
const atlas=[102,104,105,107,109,112,110,111,113,114,116,120,201,203,208,211,221,230,202,204,206,213,223,224,231,234,209,210,222,226,229,232,214,216,218,220];
const captions=['A little dog','The farm gate','New neighbors','Across the field','Winding woods','Water’s edge','Pond pals','A big smile','A flying leap','Splash!','Just keep swimming','A green friend','The road ahead','Over the fence','A bird’s-eye view','The garden path','Around the bend','Past the pigpen','A quick hello','The whole gang','An invitation','The old oak','A crowd gathers','At the line','A friend in the fields','Cheering frogs','Finding courage','The first stride','Race day','Flying feet','Paws in the dust','Autumn leaves','By the pond','A thoughtful friend','A quiet moment','One step at a time'];
const groups=['Frog’s beginnings','Friends at the pond','Life on the farm','Barnyard friends','The challenge','Tortoise’s wisdom'];
const flavor=['Every big adventure starts with a small step.','Watch the water. A lily pad can lift you high.','On the farm, every gate leads somewhere new.','The best part of the trail is who you meet.','Sometimes the bravest part is starting.','Take the next step. The rest will follow.'];
const v={forkAssist:true,seen:0,secrets:0,score:0,streak:0,pads:0,babies:0,stars:0,perfect:0,carrots:0,wins:0,clock:0,medals:Array(20).fill(0),mode:'run',gentle:false,calm:reduced,volume:70,trial:0,skin:0};
try{let json=JSON.parse(localStorage.getItem('farmTrails3')||'{}');for(let key in v)if(typeof json[key]===typeof v[key]&&json[key]!=null)v[key]=json[key]}catch{}
v.medals=Array.from({length:20},(_,i)=>clamp(Number(v.medals?.[i])||0,0,3));
let mode=['cup','trial','step'].includes(v.mode)?v.mode:'run',mission=trials[v.trial]?v.trial:0,album=0;
const count=n=>n.toString(2).split('1').length-1,won=()=>v.medals.filter(Boolean).length;

// Compare rounded hundredths so a displayed tie never qualifies for a faster tier.
// At the public 135% pace, Gold is under 65 seconds and Silver under 70. A clean run with well-timed jumps can
// take Gold without a speed power. Other paces scale both times equally.
const thresholds=Object.fromEntries(['Frog','Blaze','Green Frog','Tortoise']
 .map(runner=>[runner,[87.75,94.5].map(adjustedGoal26)]));
const goldJumps20=14;
function raceRank(n,t,precision=g?.perfect9||0){
 const hundredths=Math.round(t*100),[gold,silver]=thresholds[n];
 return hundredths<Math.round(gold*100)&&precision>=goldJumps20?3:hundredths<Math.round(silver*100)?2:1
}
// Each authored route carries its own medal thresholds. All challenge screens,
// including Daily, use the same goal, skill and restrictions as the finish judge.
const challengeRule24=i=>trials[i][5];
const jumpGoal20=i=>challengeRule24(i).jumps;
// Each trail owns its movement and scoring. Bank new power for the main
// course instead of spending a full charge on a sprint that cannot accelerate.
function powerAllowed24(){return g?.side==null&&g?.challenge24?.powers!==false}
function challengeSkill24(rule,s){
 const [key,field,unit,tip]=rule.highArcs?['highArcs','highArcs25','high coin arc','Hold Jump and aim the top of your leap at the highest coin. Collect the whole curve.']:
  rule.arcs?['arcs','arcs9','full coin arc','Follow each curve of paw coins from end to end.']:
  rule.rails?['rails','rails20','rail landing','Jump onto each low rail.']:
  rule.carrots?['carrots','carrots','high carrot','Tap again in the air for a carrot.']:
  ['precision','perfect24','Perfect jump','Aim for the top of your jump right over the obstacle.'];
 const need=rule[key],got=s?.[field]||0;
 const label=n=>n+' '+unit+(n===1?'':'s');
 return {key,need,got,label,tip}
}
function challengeObjective24(i,s){
 const rule=challengeRule24(i);
 return !!(s.inputs20&&s.played23!==false&&!s.nonRanked&&s.done&&
  (rule.powers!==false||!s.dashes)&&(rule.shortcuts!==false||!s.shortcuts)&&trials[i][4](s))
}
function trialRank20(i,s){
 if(!challengeObjective24(i,s))return 0;
 const rule=challengeRule24(i),skill=challengeSkill24(rule,s);
 if(s.coins<rule.silver)return 1;
 return s.coins>=rule.gold&&!s.hits&&s.inputs20<=rule.jumps&&skill.got>=skill.need?3:2
}
function challengeNotes24(i){
 const rule=challengeRule24(i),skill=challengeSkill24(rule),help=[];
 if(rule.powers===false)help.push('Powers rest here. You can still double jump.');
 if(rule.high==='light')help.push('Stay low for the second firefly. Tap twice for the last one.');
 if(rule.high==='carrot'&&!rule.carrots)help.push('Tap once, then again in the air for each high carrot.');
 help.push(skill.tip);
 return '<div class="tasks"><div><b>Bronze</b> · Meet the goal and finish</div><div><b>Silver</b> · Collect '+rule.silver+
  ' paw coins</div><div><b>Gold</b> · '+rule.gold+' coins, '+skill.label(skill.need)+', no hits and at most '+rule.jumps+
  ' jumps</div></div><p class="note">'+help.join(' ')+'</p>'
}
function readRecords(){let empty={version:5,entries:{},legacy:{distance:best,race:v.clock}};for(let key of ['farmFive','farmFiveBackup'])try{let o=JSON.parse(localStorage.getItem(key)||'null');if(o?.version===5&&o.entries&&typeof o.entries==='object')return o}catch{}return empty}
function saveRecords(){try{let old=localStorage.getItem('farmFive');if(old){let o=JSON.parse(old);if(o.version===5)remember('farmFiveBackup',old)}}catch{}remember('farmFive',JSON.stringify(records))}
function recordKey(n,m,assisted){return n+'|'+m+'|'+(assisted?'Little Paws':'Standard')}
function finishRecord(){
 if(g.played23===false||g.nonRanked)return false;
 // The time and its trace are one atomic entry. Do not race or overwrite
 // a personal record set under a different set of speed rules.
 if(mode==='cup')return g.done&&betterTime23(g.time,g.best17);
 let k=recordKey(g.runner,mode,g.assisted),r=records.entries[k]||{distance:0,score:0,seconds:0,medals:Array(20).fill(0)};
 let improve=false;
 if(mode==='run'){improve=Math.floor(g.m)>r.distance;r.distance=Math.max(r.distance,Math.floor(g.m));r.score=Math.max(r.score,g.score)}
 if(mode==='trial'&&g.done&&!g.nonRanked){const rank=trialRank20(mission,g);r.medals=r.medals||[];r.medals[mission]=Math.max(r.medals[mission]||0,rank)}
 if(mode==='step'&&g.done)r.complete=true;
 records.entries[k]=r;saveRecords();return improve
}
function renderHome(){
 if(window.cover21||!$('roster5'))return;
 let i=cast.indexOf(profile.runner);
 $('roster5').innerHTML=cast.map((n,k)=>'<button class="runner5 '+(available(k)?'':'lock5')+'" id="homePet'+k+'" aria-pressed="'+(i===k)+'" aria-label="'+n+(available(k)?'':' locked, view goals')+'"><img src="'+avatar(n)+'" alt=""><span>'+n+'</span>'+(available(k)?'':'<small>◆</small>')+'</button>').join('');
 cast.forEach((n,k)=>{$('homePet'+k).onclick=()=>{if(!available(k)){click();runners(k);return}profile.runner=n;save();unlock();sample(k,1.04);voice('jump',k);renderHome()}});
 $('runnerInfo').textContent=['Frog Leap · Height','Lightning Dash · Speed','Tongue Snatch · Collecting','Shell Guard · Protection'][i]||'Choose a friend';
 let r=records.entries[recordKey(profile.runner,'run',v.gentle)],t=runnerTime23(profile.runner);
 $('adventureRec').textContent=(v.gentle?'Little Paws · ':'')+(r?.distance?'Best '+r.distance+' m':'Explore & discover');
 $('raceRec').textContent=t?'Best '+preciseTime17(t):'Gold · '+time(thresholds[profile.runner][0]);
 $('trialRec').textContent=won()+' / 20 medals';
 $('stepRec').textContent=available(3)?'Tortoise · No timer':'Unlock Old Tortoise';
 $('journalCount').textContent=cardsWon()+'/36';
 $('mainStep').classList?.toggle('lockMode',!available(3));
}
function journal(){
 page('Farm Journal','<div class="journalCover"><img src="cards/208.webp" alt="Farm map"><div><b>'+cardsWon()+' of 36 pictures</b><p>'+count(v.secrets)+' trails · '+count(p.master)+' mastery ribbons</p></div></div>'+tile('jBook','cards/102.webp','My Storybook','Original book illustrations')+tile('jFriends','frog-run.png','Farm Friends','Unlocks and mastery')+tile('jMap','maple.webp','Trail Map','Six keepsakes')+tile('jRecords','ribbon.webp','Ribbon Cabinet & Records','Your personal bests'),[homeB,button('jDone','Home',home)]);
 link('jBook',()=>book());link('jFriends',()=>runners());link('jMap',mapPage);link('jRecords',recordsPage)
}
function recordsPage(){
 const list=cast.map(n=>{
  const get=(mode,little=false)=>records.entries[recordKey(n,mode,little)];
  const distance=little=>get('run',little)?.distance||0;
  const challenges=little=>get('trial',little)?.medals?.filter(Boolean).length||0;
  const race=paceRecord26(n),best=runnerTime23(n);
  return '<div class="record5"><img src="'+avatar(n)+'" alt=""><div><b>'+n+'</b><small>Adventure '+distance(false)+' m · Little Paws '+distance(true)+' m</small><small>Race '+(best?preciseTime17(best):'—')+' · '+(race?.bestMedal20?medals[race.bestMedal20]:'Gold goal '+preciseTime17(thresholds[n][0]))+'</small>'+'<small>Challenges '+challenges(false)+'/20 · Little Paws '+challenges(true)+'/20</small></div></div>'
 }).join('');
 page('Your records',list+'<p class="note">Race gold needs '+goldJumps20+' precision jumps and a finish under your runner’s goal.</p>',[homeB,button('journalBack','Journal',journal)])
}

const records=readRecords();evaluate();if(mode==='step'&&profile.runner!==cast[3])mode='run';
function storeV(){save();remember('farmTrails3',JSON.stringify(v));saveRecords()}
function card(i){
 const p=profile;
 if(i<6){let n=[5,25,50,100,150,200][i];return [p.longest>=n,'Run '+n+' m as Frog']}
 if(i<12){let n=[1,3,5,10,15,20][i-6];return [v.pads>=n,'Bounce on '+n+' lily pads']}
 if(i<18){let n=i-12;return [!!(v.seen&(1<<n)),'Visit '+names[n]]}
 if(i<24){let n=i-12;return [!!(v.seen&(1<<n)),'Visit '+names[n]]}
 if(i<26)return i===24?[v.babies>=5,'Gather 5 ducklings']:[p.lights>=5,'Catch 5 fireflies as Frog'];
 if(i<32)return [!!(v.secrets&(1<<(i-26))),'Take the upper trail in '+names[gateZones[i-26]]];
 let n=[1,3,6,10][i-32];return [won()>=n,'Medal in '+n+' Tortoise challenge'+(n>1?'s':'')]
}
const cardsWon=()=>atlas.filter((_,i)=>card(i)[0]).length;
function theme(){
 let id=g?.side!=null?[2,9,8,0,1,10][g.side]:g?.zone||0;
 return ['sounds/music-race-10','woods','pond','sounds/porch','autumn','sounds/music-race-10','pond','sounds/store','sounds/reel','sounds/dusk','sounds/dusk','hill'][id]
}
// The title and the farm use one persistent element. Replacing src would restart the theme.
const musicTrack11=()=>music.getAttribute('src')?.replace(/\.mp3(?:\?.*)?$/,'');
let cue=musicTrack11(),mixTimer=0;
if(window.cover21)muted=window.cover21.quiet;
let needTap=false;
function titleActive(){return !globalThis.story31?.active&&!window.pauseMenu23&&['cover','home','menu','runners'].includes(state)}
function promptMusic(on){
 needTap=on;if(state==='cover')window.cover21?.updateSound?.(muted,on);
 $('sound').innerHTML=on?'♫':svg(muted?'muted':'speaker');
 $('sound').setAttribute('aria-label',on?'Play title music':muted?'Turn sound on':'Mute sound')
}
let engaged20=false;
function titleMusic(){
 if(!engaged20||!titleActive())return;
 clearInterval(mixTimer);
 music.playbackRate=1;music.loop=true;
 cue=musicTrack11();
 if(cue!=='sounds/music-farm-10'){cue='sounds/music-farm-10';music.src=cue+'.mp3'}
 if(muted||!v.volume||document.hidden){music.pause();return}
 score37.volume=v.volume*.004;
 if(!music.paused){promptMusic(false);return}
 if(music.error)music.load();
 music.play().then(()=>{if(titleActive()&&!muted)promptMusic(false)}).catch(e=>{
  if(e.name!=='AbortError'&&titleActive()&&!muted&&!document.hidden)promptMusic(true)
 })
}
function wakeTitle(e){
 if(state==='cover'||window.pauseMenu23||e.target?.closest?.('#sound,#quiet,#audio23,#pref210'))return;
 engaged20=true;
 if(titleActive()&&music.paused&&!muted)titleMusic()
}
for(const ev of ['click','keydown','touchend'])document.addEventListener(ev,wakeTitle,true);
function silenceGame11(){
 clearInterval(mixTimer);music.pause();$('author').pause();
 stopEffects11();window.silenceTrail27?.();window.cover21?.silenceBark?.()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silenceGame11();else if(titleActive())titleMusic()});
$('author').onplaying=()=>{if(titleActive())score37.volume=v.volume*.0007};
$('author').onended=()=>{if(titleActive())score37.volume=v.volume*.004};
const samples={};
// All fades and hit recovery adjust the underlying score. Speech multiplies
// that level once at the output, even during a theme change or a power surge.
let guideSpeaking27=false,fxBus37=null;
const mediaBuses37=new WeakMap();
function ramp37(param,value,seconds){
 const t=ac.currentTime;
 if(!seconds||!param.setTargetAtTime){param.value=value;return}
 param.cancelScheduledValues?.(t);
 param.setTargetAtTime(value,t,seconds)
}
function mediaLevel37(el,value,seconds=0){
 value=Math.min(1,Math.max(0,value));
 let bus=mediaBuses37.get(el);
 if(!bus){
  // Some phone browsers ignore the volume property on media elements.
  // Connect only same-origin audio to a running, unlocked context.
  if(ac?.state==='running'&&ac.createMediaElementSource){
   try{
    const gain=ac.createGain();gain.gain.value=value;
    gain.connect(ac.destination);
    const source=ac.createMediaElementSource(el);
    source.connect(gain);el.volume=1;
    bus={source,gain};mediaBuses37.set(el,bus)
   }catch{}
  }
  if(!bus){el.volume=value;return}
 }
 ramp37(bus.gain.gain,value,seconds)
}
const score37={
 base:music.volume,
 get volume(){return this.base},
 set volume(value){this.base=value;this.refresh()},
 refresh(seconds=.012){mediaLevel37(music,this.base*(guideSpeaking27?.17:1),seconds)}
};
function effectsOut37(){
 if(!fxBus37||fxBus37.context!==ac){
  fxBus37=ac.createGain();fxBus37.gain.value=guideSpeaking27?.29:1;fxBus37.connect(ac.destination)
 }
 return fxBus37
}
function speechMix37(active){
 if(guideSpeaking27===active)return;
 guideSpeaking27=active;
 const tau=active?.014:.13;
 score37.refresh(tau);
 if(fxBus37)ramp37(fxBus37.gain,active?.29:1,tau);
 const call=liveCall36;
 if(call?.clip)call.clip.volume=call.level*(active?.29:1)
}

// Stop pending sounds as well as active sources. Suspending the context
// alone would replay queued hoofbeats and coin effects on the next Resume.
const playingFX11=new Set();
let soundEpoch11=0;
function scheduleFX11(src){
 playingFX11.add(src);
 src.addEventListener('ended',()=>playingFX11.delete(src),{once:true})
}
function stopEffects11(){
 ++soundEpoch11;stopCall36();
 for(const src of playingFX11){try{src.stop();src.disconnect()}catch{}}
 playingFX11.clear()
}
function canSound11(lesson){
 if(muted||!p.fx||document.hidden||window.pauseMenu23||state==='paused'||state==='reading')return false;
 // Only a deliberate power tap in the open lesson can sound over a dialog.
 return lesson?!!(lesson.isConnected&&globalThis.story31?.active):!globalThis.story31?.active
}
// Same playback path for every character. Maximum 100 ms stereo RMS
// is about -23 dBFS per recording at 75% effects, before other sounds.
const calls36=[
 [['sounds/5.41',.66],['sounds/6.20',.52],['sounds/7.11',.50],['sounds/3.55',.33]],
 [['zip',.54]], [['croak',.86]], [['clop',.61]]
];
let callSerial36=0,barkIndex36=0,liveCall36=null,lastCall36=null;
function stopCall36(){
 ++callSerial36;lastCall36=null;
 const last=liveCall36;liveCall36=null;
 if(!last)return;
 try{
  if(last.clip)last.clip.pause();
  else{
   const t=ac.currentTime;
   last.gain.gain.setTargetAtTime(.0001,t,.006);last.src.stop(t+.024)
  }
 }catch{}
}
function callBuffer36(name){
 if(!ac?.decodeAudioData)return Promise.resolve(null);
 if(!samples[name])samples[name]=fetch(name+'.mp3')
  .then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()})
  .then(bytes=>ac.decodeAudioData(bytes))
  .catch(()=>{delete samples[name];return null});
 return samples[name]
}
function warmRunner36(i){
 if(!canSound11()||!ac?.decodeAudioData)return;
 for(const [name] of calls36[i]||[])callBuffer36(name)
}
function sample(i,rate=1,event='select',lesson=null){
 if(!canSound11(lesson)||!calls36[i])return;
 const now=performance.now(),last=lastCall36;
 // Throttle repeats, but never let a footstep, streak or jump swallow
 // an impact, power, new selection or victory.
 if(last&&last.i===i&&last.epoch===soundEpoch11){
  const gap=now-last.at;
  if(event===last.event&&gap<(event==='double'?650:200))return;
  if(gap<350&&['streak','block','double'].includes(event))return
 }
 stopCall36();
 lastCall36={i,event,at:now,epoch:soundEpoch11};
 const serial=callSerial36,epoch=soundEpoch11;
 const win=event==='win'||event==='record'||event==='frenzy';
 const [name,level]=calls36[i][i===0?(win?3:barkIndex36++%3):0];
 const current=()=>serial===callSerial36&&epoch===soundEpoch11&&canSound11(lesson);
 // Keep the original cadence of Sirius's recordings.
 const speed=i===0?1:rate;
 function fallback(){
  if(!current())return;
  try{
   if(performance.now()-now>350){effect(540,760,.09,.06);return}
   const clip=new Audio(name+'.mp3');
   clip.volume=level*p.fx/100*(guideSpeaking27?.29:1);clip.playbackRate=speed;
   liveCall36={clip,level:level*p.fx/100};
   clip.onplaying=()=>{if(!current()||performance.now()-now>450)clip.pause()};
   clip.play()?.catch(()=>{if(current())effect(540,760,.09,.06)})
  }catch{if(current())effect(540,760,.09,.06)}
 }
 if(!ac?.decodeAudioData||ac.state!=='running'){fallback();return}
 callBuffer36(name).then(buffer=>{
  if(!current())return;
  if(!buffer||ac.state!=='running'||performance.now()-now>350){fallback();return}
  const src=ac.createBufferSource(),gain=ac.createGain();
  src.buffer=buffer;src.playbackRate.value=speed;gain.gain.value=level*p.fx/100;
  src.connect(gain);gain.connect(effectsOut37());scheduleFX11(src);
  liveCall36={src,gain};
  src.onended=()=>{if(liveCall36?.src===src)liveCall36=null;src.disconnect();gain.disconnect()};
  src.start()
 }).catch(fallback)
}
function pulse(n){if(p.rumble&&navigator.vibrate)try{navigator.vibrate(n)}catch{}}
function voice(event,i=cast.indexOf(g?.runner||profile.runner),detune=rand(.985,1.015)){
 const base=[392,523.25,329.63,196][i],wave=['triangle','triangle','sine','sine'][i],a=base*detune;
 if(event==='coin'){
  let n=g.chain+1,f=392*[1,1.12246,1.25992,1.49831,1.68179,2][(n-1)%6]*[1,1.5,1,.5][i];
  effect(i===2?f*.56:f*1.015,f,.2,.066,wave);
  effect(f*[2.01,3,2.6,4.02][i],f*2,.11,.026,'sine',.009);
  if(n%50>=40&&n%50<50)effect(670+25*(n%50-40),940,.12,.024,'sine',.03);if(n>=10)effect(f/2,f/2,.18,.032,'triangle',.022);
  if([5,10,15,20,30,50].includes(n%60))for(let j=0;j<(n>=30?4:2);j++)effect(392*2**(j%2),392*2**(j%2),.185,.038,wave,.057*(j+1));
  if(n%3===1)pulse(6);return
 }
 if(event==='hit'){if(!muted){score37.volume=Math.min(score37.volume,v.volume*.0028);clearTimeout(voice.recover);voice.recover=setTimeout(()=>{if(!muted&&state==='run')scoreMusic()},480)}sample(i,.82,'hit');effect(a,a*.33,.24,.105,wave);pulse(34);return}
 if(event==='land'||event==='foot'){effect(a*.7,a*.22,i===3?.135:.085,event==='land'?.065:.023,wave);if(event==='land')pulse(9);return}
 if(event==='win'||event==='path'){
  if(event==='win')sample(i,1.05,'win');
  [392,493.88,587.33,784].forEach((f,j)=>effect(f,f,.28,.061,wave,.088*(event==='path'?3-j:j)));return
 }
 if(event==='power'||event==='double'){sample(i,event==='double'?1.23:1,event);pulse([10,38,10])}
 let f=a*(event==='double'?1.32:.93);effect(f*.78,f*[1.45,2.1,1.65,1.18][i],.17,.074,wave);if(i===2||i===3)effect(f*.6,f,.13,.052,wave,.09)
}
// Leave space for the individual habitat and its short action sounds.

function scoreGain27(){
 if(g?.side!=null)return .0031;
 return g?.frenzy ? .006 : .005
}
function scoreMusic(){
 clearInterval(mixTimer);
 cue=musicTrack11();
 if(titleActive()&&!muted){titleMusic();return}
 if(!g||state!=='run'||muted||!v.volume||document.hidden||globalThis.story31?.active){music.pause();return}
 const next=g.side!=null?'secret':mode==='step'?'sounds/dusk':mode==='cup'?'sounds/music-race-10':theme();
 function fade(){
  if(state!=='run'||window.pauseMenu23||document.hidden||muted||!v.volume)return;
  if(next!==cue){cue=next;music.src=next+'.mp3';score37.volume=.01}
  music.loop=true;if(music.paused)music.play().catch(()=>{});
  mixTimer=setInterval(()=>{const target=v.volume*scoreGain27();score37.volume=Math.min(target,score37.volume+.036);if(score37.volume>=target||state!=='run')clearInterval(mixTimer)},55)
 }
 if(next!==cue&&!music.paused){let t=0;mixTimer=setInterval(()=>{score37.volume=Math.max(0,score37.volume-.055);if(++t>=10||score37.volume<.01){clearInterval(mixTimer);fade()}},38)}else fade()
}

function showMenu(){state='menu';if(music.paused||cue==='win')titleMusic();$('modal').scrollTop=0}
const homeB=['menu',svg('home'),'round',()=>home()];
const button=(id,name,fn)=>[id,name,'primary',fn];
function page(title,content,buttons=[homeB,button('ok','Back',home)]){
 showMenu();modal(title,content,buttons)
}
function link(id,fn){$(id).onclick=()=>{click();fn()}}
function tile(id,pic,title,desc,active=false){
 pic=artPathRC(pic);
 return '<button id="'+id+'" class="tile '+(active?'active':'')+'"><img src="'+pic+'" alt=""><span><b>'+title+'</b><small>'+desc+'</small></span></button>'
}
function modes(){
 page('Pick a trail',tile('endless','track.webp','Adventure Run','Endless · 12 places · 6 secrets',mode==='run')+tile('race','finish.webp','Big Barnyard Dash','1,200 m · '+(runnerTime23(profile.runner)?'Best '+preciseTime17(runnerTime23(profile.runner)):'Checkpoints every 300 m'),mode==='cup')+tile('quests','tortoise.webp','Tortoise’s Challenges',won()+' of 20 medals',mode==='trial')+tile('slow','maple.webp','One Step Challenge',available(3)?'Tortoise · 400 m · No clock':'Unlock Tortoise to play',mode==='step'),[homeB,['routes','Map','wood',mapPage],button('rules','How to play',help)]);
 link('slow',()=>{if(!available(3))return runners(3);profile.runner=cast[3];save();choose('step')});link('endless',()=>choose('run'));link('race',()=>choose('cup'));link('quests',challenges)
}
function choose(m){mode=m;v.mode=m;storeV();start()}
function challenges(){
 page('Tortoise’s Challenges','<div class="quest"><img src="tortoise.webp" alt=""><div><b>One step. Then another.</b><br>'+won()+' / 20 medals</div></div><div class="list">'+trials.map(([t],i)=>'<button id="trial'+i+'"><span>'+ (i+1)+'. '+t+'</span><em class="rank r'+v.medals[i]+'">'+(medals[v.medals[i]]&&v.medals[i]?medals[v.medals[i]]:'Play')+'</em></button>').join('')+'</div>',[homeB,button('pickMode','Back to farm',()=>home())]);
 trials.forEach((t,i)=>link('trial'+i,()=>detail(i)))
}
function detail(i){
 let [a,b,c,d]=trials[i];
 page(a,'<img class="vista" src="'+backgrounds[c[0]]+'.webp" alt=""><p>'+b+'.</p><p class="note">'+d+' m · '+c.map(k=>names[k]).filter((x,i,a)=>x!==a[i-1]).join(' • ')+'</p>'+challengeNotes24(i),[['back','Back','wood',challenges],button('accept','Start',()=>{runKind6='';relay6=null;v.trial=i;choose('trial')})]);
 // page() first takes a history snapshot of the receipt or challenge
 // list underneath. Back → Replay must use that original course.
 mission=i;globalThis.academy31?.brief?.('trial',i)
}
function book(first=false){
 const begin=[0,6,12,18,26,32,36],lo=begin[album],hi=begin[album+1];
 page('Art collection','<div class="flip"><button id="prev" aria-label="Previous collection">‹</button><span>'+groups[album]+'<small>'+cardsWon()+' / 36 found</small></span><button id="next" aria-label="Next collection">›</button></div><div class="deck '+(hi-lo===8?'eight':'')+'">'+atlas.slice(lo,hi).map((id,k)=>'<button aria-label="'+(card(lo+k)[0]?captions[lo+k]:'Locked card '+(lo+k+1))+'" id="card'+k+'">'+(card(lo+k)[0]?'<img src="cards/'+id+'.webp" alt="">':'<span>?</span>')+'</button>').join('')+'</div><p class="note">Tap a card to see how to earn it.</p>',[homeB,['map','Map','wood',mapPage],button('nextSet','Next set',()=>flip(1))]);
 function flip(n){album=(album+n+6)%6;book()}
 link('prev',()=>flip(-1));link('next',()=>flip(1));
 for(let i=lo;i<hi;i++)link('card'+(i-lo),()=>{let [on,how]=card(i);
 page(on?captions[i]:'A hidden picture',(on?'<img class="artcard" src="cards/'+atlas[i]+'.webp" alt="'+captions[i]+'"><p>'+flavor[album]+'</p>':'<img class="portrait" src="tortoise.webp" alt="">')+'<p class="note">Card '+(i+1)+' · '+['Common','Common','Uncommon','Uncommon','Rare','Legendary'][album]+' · Book '+Math.floor(atlas[i]/100)+'</p><p>'+how+'</p>',[homeB,button('return','Storybook',()=>book())])
 })
}
function settings(){
 page('Settings','<div class="list"><button id="quiet">Sound <b>'+(muted?'Off':'On')+'</b></button><label>Music <input aria-label="Music volume" type="range" id="volume" value="'+v.volume+'"></label><label>Effects <input type="range" id="fx" aria-label="Effects volume" value="'+p.fx+'"></label><button id="rumble">Haptics <b>'+(navigator.vibrate?p.rumble?"On":"Off":"Unavailable")+'</b></button><button id="forkAssist">Trail countdown hints <b>'+(v.forkAssist?'On':'Off')+'</b></button><button id="calm">Reduce motion <b>'+(v.calm?'On':'Off')+'</b></button><button id="easy">Little Paws <b>'+(v.gentle?'On':'Off')+'</b></button><button id="sky">Title sky <b>'+['Day','Sunset','Moonlight'][v.skin]+'</b></button></div><p class="note">Little Paws slows Adventure and Challenges with longer recovery. Its distance records are separate. Find 6 and 12 cards for more skies. Progress stays in this browser. Each farm save has its own progress.</p>',[homeB,button('how','How to play',help)]);
 $('fx').oninput=e=>{p.fx=+e.target.value;save()};$('fx').onchange=()=>voice('jump');link('rumble',()=>{if(navigator.vibrate){p.rumble=!p.rumble;pulse(15);save();settings()}});link('quiet',()=>{mute();settings()});$('volume').oninput=e=>{v.volume=Number(e.target.value);score37.volume=v.volume*.004;storeV()};
 for(let k of ['calm','easy','sky','forkAssist'])link(k,()=>{if(k==='forkAssist')v.forkAssist=!v.forkAssist;else if(k==='sky')v.skin=(v.skin+1)%(cardsWon()>=12?3:cardsWon()>=6?2:1);else {let key=k==='calm'?k:'gentle';v[key]=!v[key]}reduced=v.calm;storeV();decorate();settings()})
}
function decorate(){
 $('title').className='sky'+v.skin;document.body.classList.toggle('calm',!!v.calm);
 renderHome()
}

function size(){
 let w=innerWidth,h=innerHeight;
 // During rotations a webview can collapse to zero. Keep the previous
 // projection until the viewport recovers, or initialize a safe first frame.
 if(!Number.isFinite(w+h)||w<96||h<96||w>5*h||h>5*w){
  if(W>0&&H>0&&ground>0)return;
  w=375;h=667
 }
 ratio=Math.min(2,devicePixelRatio>0?devicePixelRatio:1,Math.sqrt(1550000/(w*h)));
 const bw=Math.max(1,Math.round(w*ratio)),bh=Math.max(1,Math.round(h*ratio));
 if(canvas.width!==bw)canvas.width=bw;
 if(canvas.height!==bh)canvas.height=bh;
 // Pull the portrait camera back without changing the simulation, collision
 // radii or animation. Keep the full stride visible at the left edge.
 const narrow=clamp((1.32-w/h)/.56,0,1);
 W=Math.max(650+140*narrow,600*w/h);H=W*h/w;
 ground=Math.round(H*(H>850?.763:.835));px=Math.min(W*.226,300)-35*narrow;
 if(w<=h)ground=Math.min(ground,H-(78+Math.max(0,parseFloat(getComputedStyle($('app')).getPropertyValue('--insetBottom25'))||0))*H/h);
 // Keep even the farthest visible hazard above the 45 px touch buttons.
 // Project the bottom inset into course coordinates only when resizing.
 if(w>h&&h<=555){
  const inset=typeof getComputedStyle==='function'?parseFloat(getComputedStyle($('app')).getPropertyValue?.('--insetBottom25'))||0:0;
  ground=clamp(Math.floor(H*(1-(49+Math.max(w<=460?12:6,inset))/h)),Math.ceil(H*.45),ground)
 }
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);if(g&&ready)draw()
}
function unlock(){try{ac=ac||window.cover21?.audioContext||new (window.AudioContext||window.webkitAudioContext)();if(!muted&&!document.hidden&&(ac.state==='suspended'||ac.state==='interrupted'))ac.resume()?.catch?.(()=>{})}catch{}}
function soundState(){
 if(!muted)unlock();
 needTap=false;if(muted){silenceGame11();if(ac?.state==='running')ac.suspend?.()?.catch?.(()=>{})}
 else if(!p.fx)stopEffects11();
 $('sound').innerHTML=svg(muted?'muted':'speaker');$('sound').setAttribute('aria-label',muted?'Turn sound on':'Mute sound');
 scoreMusic()
}
let activeSound=0;function effect(f,end,time,volume=.07,wave='sine',delay=0){
 if(!canSound11()||ac?.state!=='running')return;if(activeSound>=(volume<.04?8:14))return;volume*=p.fx/100;activeSound++;
 let t=ac.currentTime+delay,o=ac.createOscillator(),a=ac.createGain();o.type=wave;
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+time);
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(volume,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+time);
 o.connect(a);a.connect(effectsOut37());scheduleFX11(o);o.onended=()=>{activeSound=Math.max(0,activeSound-1);try{o.disconnect();a.disconnect()}catch{}};o.start(t);o.stop(t+time+.01)
}
function click(){unlock();effect(430,740,.1)}
function mute(){muted=!muted;remember('frogMute',+muted);soundState();if(!muted)click()}
$('sound').onclick=mute;
if(!document.fullscreenEnabled)$('wide').hidden=true;
$('wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('wide').hidden=true}};
// The title has its own low-cost wind simulation. It sleeps during gameplay.
function autumn(){
 const title=$('title'),field=$('leaves'),lens=$('lens');
 const colors=['#e67b16','#b53616','#dc4916','#ffb622','#d98a13','#9d411a'];
 const leaves=[];
 const leaf='<image href="maple.webp" x="-25" y="-25" width="50" height="50"/>';
 const heart='<path fill="#ee4434" stroke="#ffedbe" stroke-width="3" d="M0 20 Q-32 0 -18 -13 Q-9 -22 0 -10 Q9 -22 18 -13 Q32 0 0 20Z"/>';
 let frameId=0,last=0,x=0,y=0,tx=0,ty=0,wind=0;
 function spawn(i){
  let el=document.createElementNS('http://www.w3.org/2000/svg','svg');
  el.setAttribute('viewBox','-25 -25 50 50');field.appendChild(el);
  const size=i<5?rand(7,14):i<11?rand(15,23):rand(26,39);
  el.style.cssText='position:absolute;left:0;top:0;width:'+size+'px;height:'+size+'px;color:'+colors[i%6]+';will-change:transform';
  el.innerHTML=leaf;
  leaves.push({el,size,x:Math.random()*innerWidth,y:Math.random()*innerHeight,p:rand(0,7),v:rand(.8,1.3),vx:0,vy:0})
 }
 for(let i=0;i<14;i++)spawn(i);
 function render(t){
  frameId=0;
  if(state!=='home'||document.hidden||reduced||$('hub6'))return;
  const dt=Math.min((t-last)/1000,.05);last=t;
  x+=(tx-x)*dt*3;y+=(ty-y)*dt*3;wind*=Math.exp(-dt*1.8);
  lens.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1.026+.007*Math.sin(t*.00055))+')';
  const w=innerWidth,h=innerHeight,face=w/h>1.25?.69:.5;
  for(const a of leaves){
   a.p+=dt*a.v;a.vx*=Math.exp(-dt*1.6);a.vy*=Math.exp(-dt*2);
   a.x+=dt*(a.vx+wind+a.size*(-1.3+2*Math.sin(a.p)));a.y+=dt*(a.vy+18+a.size*1.8*a.v);
   if(a.y>h+35){a.y=-45;a.x=rand(0,w+70)}
   if(a.x< -50)a.x=w+26;if(a.x>w+80)a.x=-30;
   let d=Math.hypot((a.x-w*face)/(w*.21),(a.y-h*(w/h>1.25?.46:.54))/(h*.21));
   a.el.style.opacity=Math.min(.91,Math.max(.055,d-.4));
   a.el.style.transform='translate3d('+a.x+'px,'+a.y+'px,0) rotate('+(a.p*111)+'deg) scaleX('+Math.cos(a.p*2)+')'
  }
  frameId=requestAnimationFrame(render)
 }
 function wake(){if(!frameId&&!reduced&&state==='home'&&!$('hub6'))frameId=requestAnimationFrame(render)}
 title.addEventListener('pointermove',e=>{
  if(reduced||state!=='home'||e.target?.closest?.('#hub6'))return;
  tx=(.5-e.clientX/innerWidth)*innerWidth*.019;ty=(.5-e.clientY/innerHeight)*innerHeight*.019;
  wind=clamp(wind+(e.movementX||0)*1.1,-310,310);
  for(const a of leaves)if(Math.hypot(a.x-e.clientX,a.y-e.clientY)<115){a.vy=-92;a.vx=clamp((e.movementX||0)*12,-330,330)}
 });
 title.addEventListener('pointerleave',()=>{tx=ty=0});
 title.addEventListener('click',e=>{
  if(state!=='home'||e.target.closest('button,#hub6'))return;
  unlock();const w=innerWidth,h=innerHeight,wide=w/h>1.25;
  const dog=Math.hypot((e.clientX/w-(wide?.69:.5))/(wide?.19:.27),(e.clientY/h-(wide?.48:.56))/(wide?.43:.24))<1;
  if(dog){effect(480,840,.13,.052);effect(660,1150,.2,.038,'sine',.1)}
  if(reduced)return;
  wind=e.clientX>w/2?-240:240;
  for(let i=0;i<(dog?5:9);i++){
   const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
   el.setAttribute('viewBox','-25 -25 50 50');el.innerHTML=dog?heart:leaf;
   el.style.cssText='position:absolute;left:'+e.clientX+'px;top:'+e.clientY+'px;width:30px;height:30px;color:'+colors[i%6];
   field.appendChild(el);
   let dx=rand(-120,120),dy=rand(65,185);
   el.animate([{transform:'translate(-50%,-50%) scale(.3)'},{transform:'translate('+dx*.55+'px,-'+dy*.75+'px) rotate('+dx*(dog?.12:1.6)+'deg)',opacity:1,offset:.48},{transform:'translate('+dx+'px,'+(dog?-dy:35)+'px) rotate('+dx*(dog?.22:3)+'deg) scale(.6)',opacity:0}],{duration:rand(840,1550),easing:'ease-out'}).onfinish=()=>el.remove()
  }
 });
 document.addEventListener('visibilitychange',wake);
 return wake
}
const wakeAutumn=autumn();

function showHUD(){
 const wasDialog=!$('modal').hidden;
 wakeAutumn();
 $('settings').hidden=state!=='home';$('points').hidden=state==='home';decorate();
 $('runner').hidden=state!=='home';$('dash').hidden=true;$('place').hidden=state!=='run';updateRunner();
 $('title').hidden=state!=='home';$('best').hidden=state!=='home';$('hud').hidden=state==='home';
 $('hold').hidden=state!=='run';$('wide').hidden=!document.fullscreenEnabled||state!=='home';$('bestVal').textContent=best+' m';
 $('modal').hidden=true;$('tip').hidden=$('toast').hidden=true;soundState();
 if(wasDialog)requestAnimationFrame(()=>{
  if(!$('modal').hidden||state==='cover'||state==='reading')return;
  const dest=state==='run'?canvas:backTo?.isConnected&&!backTo.closest?.('[hidden],[inert]')?backTo:($('worldScene7')||$('start'));
  dest?.focus?.({preventScroll:true})
 })
}
function modal(heading,body,actions){
 backTo=document.activeElement;$('modal').scrollTop=0;
 $('panel').innerHTML='<h2 id="heading">'+heading+'</h2>'+body+'<div class="choices">'+actions.map(([key,label,style])=>'<button id="'+key+'" class="'+style+'" '+(key==='menu'?'aria-label="Home"':'')+'>'+label+'</button>').join('')+'</div>';
 $('modal').hidden=false;for(let [key,,,fn] of actions)$(key).onclick=e=>{phoneTiming06?.action(key,e);click();fn()};const first=$('panel').querySelector('.primary')||$('panel').querySelector('button');
 // The story results footer gets focus after its final controls exist.
 if(state!=='over'||!g?.played23||runKind6==='relay'||!window.cover21)first?.focus({preventScroll:true})
}
function home(){$('raceLine').hidden=true;$('fork').hidden=true;storeV();$('author').pause();if(g)remember('frogBestV1',best);state='home';g=null;showHUD();$('start').disabled=!ready}
function help(){
 const rows=[[artPathRC('frog-run.png'),'Jump over obstacles.','Tap or press Space. Tap again in the air for a double jump.'],['coin.webp','Save up 12 paw coins.','Tap the ability button or press D. Each friend has a different power. Frog can use Leap from the ground or after a double jump.'],['pad.webp','Try a different route.','Stay low on lily pads. Tap the trail sign or press S to choose. Keep running to stay on the main path.'],['carrot.webp','Keep your streak.','Carrots restore hearts. Grab 50 pickups without a hit or a long gap for a golden frenzy.']];
 page('How to play',rows.map(([img,a,b])=>'<div class="rule"><img src="'+img+'" alt=""><div><b>'+a+'</b> '+b+'</div></div>').join(''),[homeB,button('go','Adventure',()=>choose('run'))])
}
const preciseTime17=t=>Math.floor(Math.round(t*100)/6000)+'∶'+((Math.round(t*100)%6000)/100).toFixed(2).padStart(5,'0');
const time=t=>Math.floor(t/60)+'∶'+String(Math.floor(t)%60).padStart(2,'0')+'.'+Math.floor(t*10)%10;
function pause(){
 if(state!=='run')return;sleepGameRC();g.buffer=0;g.queued=false;g.shortHop=false;clearJump23();g.shortBuffer23=false;state='paused';$('raceLine').hidden=true;$('fork').hidden=true;clearInterval(mixTimer);remember('frogBestV1',best);award();storeV();music.pause();$('hold').hidden=$('dash').hidden=true;
 modal('Taking a breather','<img class="portrait" src="'+avatar(g.runner)+'" alt=""><div class="result">'+Math.floor(g.m)+' m</div><p>'+g.coins+' coins · '+g.score+' points</p><p class="note">'+(mode==='trial'?trials[mission][1]:mode==='cup'?'Finish in 1,200 m · '+time(g.time):count(v.secrets)+' / 6 trails · '+cardsWon()+' / 36 cards')+'</p>'+(window.pause19?.()||''),[homeB,button('resume','Resume',resume)])
}
function resume(){
 state='run';$('modal').hidden=true;$('hold').hidden=false;g.wait=.75;last=performance.now();soundState();wakeGame11()
}
function resolveScore24(){
 award();
 if(g.played23===false)return;
 let m=Math.floor(g.m),title='Good run, '+g.runner+'!',result=m+' m',pic=avatar(g.runner),note=g.clean+' clean '+(g.clean===1?'section':'sections');
 if(mode==='trial'){
  const [a,b]=trials[mission],rank=trialRank20(mission,g);
  if(rank&&mission===8&&g.runner==='Blaze')p.speed=1;
  v.medals[mission]=Math.max(v.medals[mission],rank);title=a;result=medals[rank];pic='tortoise.webp';note=rank?'Best medal · '+medals[v.medals[mission]]:b
 }else if(mode==='cup'){
  title=medals[raceRank(g.runner,g.time)]+' finish!';pic=avatar(g.runner);result=preciseTime17(g.time);
  if(!g.hits&&g.runner==='Frog')p.clean=1;
  if(!g.hits&&g.runner===cast[3])p.safe=1;
  if(g.runner==='Blaze'&&Math.round(g.time*100)<Math.round(blazeGoal26*100))p.fast=1;
  v.wins++;note='Gold · '+goldJumps20+' precision jumps and under '+preciseTime17(thresholds[g.runner][0])+(g.best17?' · Previous best '+preciseTime17(g.best17):'')
 }else if(mode==='step'){p.step=true;title='One step, then another';note='The trail is yours.';result='400 m';pic='tortoise.webp'}else v.score=Math.max(v.score,g.score);
 evaluate();
 let record=g.record9=finishRecord();if(record&&mode==='run')title=g.previousDistance23?'New personal best!':'First run, '+g.runner+'!';let n=cardsWon()-g.beforeCards;
 g.scorecard24={title,result,pic,note,n}
}
function end(){
 music.playbackRate=1;state='over';$('raceLine').hidden=true;$('fork').hidden=true;clearInterval(mixTimer);remember('frogBestV1',best);music.pause();$('hold').hidden=$('tip').hidden=$('toast').hidden=$('dash').hidden=true;
 if(g.played23===false)return;
 const {title,result,pic,note,n}=g.scorecard24;
 if(g.goalMet23&&!(mode==='trial'&&g.nonRanked&&runKind6==='relay')){voice('win');if(!muted&&v.volume&&!document.hidden){cue='win';music.src='win.mp3';music.loop=false;score37.volume=v.volume*.005;music.play().catch(()=>{})}}
 let rewards=g.prizes.map(p=>'<b class="prize">'+p+'</b>').join('')+(n>0?'<button class="earned" id="newCards">Art gallery  +'+n+' →</button>':'');
 if(rewards){
  const label=[g.prizes.length?g.prizes.length+' new ribbon'+(g.prizes.length===1?'':'s'):'',n>0?n+' new picture'+(n===1?'':'s'):''].filter(Boolean).join(' · ');
  rewards='<details class="extras20"><summary>'+label+'</summary>'+rewards+'</details>'
 }
 let actions=[homeB,['swapRunner','Change runner','wood',()=>{home();runners()}]];
 if(mode==='trial')actions[1]=['browse','Challenges','wood',challenges];
 actions.unshift(button('replay','Again',start));
 modal(title,(mode==='cup'||mode==='step'?'<img class="vista final" src="finish.webp" alt="The autumn farm"><p>One step, then another, and do not stop.</p>':'<img class="portrait" src="'+pic+'" alt="">')+'<div class="result">'+result+'</div><div class="details"><img src="coin.webp" alt="">'+g.coins+' coins · '+g.score+' points</div><p class="note">'+note+'</p>'+rewards,actions);
 if(n>0)link('newCards',()=>{let first=atlas.findIndex((id,i)=>card(i)[0]&&!g.started[i]);album=first<18?Math.floor(first/6):first<26?3:first<32?4:5;book(true)})
}
// Race medals depend on time and precision, never score. Use the existing
// score slot so the goal cannot cover the road, jump cue or ghost split.
// All cutoffs use the finish judge's rounded hundredths. These are targets,
// not a forecast. A checkpoint restores its own count and applies +5 s.
function raceTarget08(s){
 const [gold,silver]=thresholds[s.runner],clock=Math.round(s.time*100);
 const jumps=s.perfect9||0;
 let goldOpen=clock<Math.round(gold*100);
 if(goldOpen&&jumps<goldJumps20&&(s.built+1)*100>=s.limit){
  // Once the finish is loaded, do not ask for more precision jumps than
  // crossings still on the course. Paired obstacles count at the tail.
  let possible=jumps;
  for(const o of s.items){
   if(o.dead||o.pair||o.scored||o.pass17?.invalid||o.pass17?.bounce20||o.pass17?.extra>1)continue;
   if(!['hay','log','crate','pool'].includes(o.kind))continue;
   if(o.x-s.scroll+FrogTrail14.offset(o)<-FrogTrail14.radius(o))continue;
   if(++possible>=goldJumps20)break
  }
  goldOpen=possible>=goldJumps20
 }
 if(goldOpen&&jumps<goldJumps20){
  const mark=jumps+'/'+goldJumps20;
  return {label:'Precision '+mark,lesson:'Gold · '+mark+' precision jumps'}
 }
 const cutoff=goldOpen?gold:silver,best=Math.round((s.best17||0)*100);
 // A returning runner who has already beaten the medal cutoff gets a
 // personal time to chase. Fall back to the medal if that time slips by.
 if(best<Math.round(cutoff*100)&&clock<best)return {label:'Beat '+preciseTime17(s.best17)};
 if(clock<Math.round(cutoff*100))return {label:(goldOpen?'Gold':'Silver')+' < '+preciseTime17(cutoff)};
 return {label:'Cross the ribbon'}
}
// A first timed race has no personal ghost. The silver marker follows
// the route's accelerating pace, so it does not sprint away on the start
// line. The medal judge still uses the real clock and exact cutoffs.
function silverSplit26(m,runner){
 const a=Math.min(m,155/.19);
 const travel=Math.log1p(a*.19/335)/.19+(m-a)/490;
 const total=Math.log(490/335)/.19+(1200-155/.19)/490;
 return travel*thresholds[runner][1]/total
}
function silverMarker26(t,runner){
 const total=Math.log(490/335)/.19+(1200-155/.19)/490;
 const travel=clamp(t/thresholds[runner][1],0,1)*total,cap=Math.log(490/335)/.19;
 return travel<cap?335*Math.expm1(travel*.19)/.19:155/.19+490*(travel-cap)
}
// Recompute after advance() at the ribbon, even between normal HUD ticks.
function challengeStats26(){
 // Practice and Family Relay share a course, but neither awards a medal.
 if(g.nonRanked)return runKind6Safe21()?(g.practiceClear23?'Cleared ✓ '+Math.min(3,g.clears20)+'/3 · Finish':'Jump over a bale'):g.score+' pts';
 // Counters can exceed a target. Show the actual total and avoid fractions
 // such as 3/2 hearts. Some counters are initialized after the first HUD tick.
 const goal=(n=0,target,unit)=>n>target?n+' '+unit+' ✓':n+'/'+target+' '+unit;
 switch(mission){
  case 0:case 6:case 16:return g.hits?'Hit':'No hits';
  case 1:return goal(g.clean,3,'clean');
  case 2:return g.dashes?'Power used':'No power';
  case 3:return goal(g.pondClears20,2,'bales')+' · '+goal(g.pads,10,'pads');
  case 4:return goal(g.lights,3,'lights');
  case 5:case 13:return goal(g.babies+g.follow,mission===5?5:6,'ducks');
  case 7:return g.shortcuts?'Detour':'Main trail';
  case 8:return g.hits+(g.hits===1?' hit':' hits')+(g.hits<=1?' · Max 1':' · Over limit');
  case 9:return goal(g.hp,2,'hearts');
  case 10:return g.clears20?'Cleared!':'Jump a bale';
  case 11:return goal(g.leafCount,3,'piles')+(g.hits?' · Hit':' · Clean');
  case 12:return (g.pondClears20?'Bale ✓':'0/1 bale')+' · '+goal(g.pads,6,'pads');
  case 14:return goal(g.rails20,2,'rails')+' · '+goal(g.clean,2,'clean');
  case 15:return goal(g.carrots,4,'carrots');
  case 17:return goal(g.starCount,5,'stars');
  case 18:return goal(g.coins,18,'coins');
  case 19:return g.dashes?'Power used':goal(g.clean,4,'clean')
 }
}
function statusBar(){
 sign();if(g.transition)return;
 const bank=g.side!=null,allowed=powerAllowed24(),showPower=allowed||bank&&!rehearsal28,dash=$('dash');
 const powerName=bank?(g.charge===12?'Saved':g.charge+'/12'):!allowed?'Powers off':actionLabels36[cast.indexOf(g.runner)];
 if(dash.textContent!==powerName)dash.textContent=powerName;
 const scene=g.zone,local=g.m%100,can=allowed&&g.charge===12&&!g.boost&&g.wait<=0;
 const rate=g.frenzy?1.065:mode==='cup'&&g.m>=1100?1.04:1;if(music.playbackRate!==rate)music.playbackRate=rate;
 const pace=mode==='cup'?pace17():'';
 const raceTarget=mode==='cup'?raceTarget08(g):null;
 // During the closing stretch keep the road clear. The clock and best
 // comparison share one slot. First-time racers see distance remaining.
 const closing=mode==='cup'&&g.m>=1100;
 const remaining=Math.max(0,Math.ceil(g.limit-g.m));
 const finalApproach=mode==='trial'&&remaining<=(mission===0?15:6);
 let place=finalApproach?'Finish · '+remaining+' m left':closing?time(g.time)+' · '+(pace||remaining+' m left'):pace?time(g.time)+' · '+pace:g.side!=null?sideNames[g.side]+' · '+g.sideLoot+'/8':mode==='step'?'One Step · '+Math.ceil(g.limit-g.m)+' m left':(scene===8?'Fence Line':scene===3?'Veggie Patch':scene===9?'Hollow':names[scene])+' · '+(mode==='trial'?Math.ceil(g.limit-g.m)+' m left':mode==='cup'?time(g.time):'Lap '+(1+Math.floor(g.chapter/12)));
 // The distance and records both use whole metres. A tie still needs one more.
 // Keep the trail name and star count while off the main path.
 let chase='';
 if(mode==='run'&&!g.assisted&&g.side==null){
  const target=g.rematch07||g.previousDistance23,delta=Math.floor(g.m)-target;
  if(target&&(g.rematch07||delta>=-35&&delta<20)){
   const name=g.rematch07?'last run':'best';
   if(delta<=0)place=(1-delta)+' m to beat '+name;
   else if(window.activePlay23?.()){place=delta+' m past '+name;chase='ahead'}
  }
 }
 if($('place').dataset.chase!==chase)$('place').dataset.chase=chase;
 if($('place').textContent!==place)$('place').textContent=place;
 let tip=g.boost?skills[cast.indexOf(g.runner)].split(' · ')[0]+' · '+Math.ceil(g.boost)+'s':g.frenzy?'Frenzy!  '+Math.ceil(g.frenzy)+'s':g.side!=null?'Catch the golden stars':local<36?hints[scene]:g.m>43&&g.m<67?'Tap twice to jump higher':'';
 // The Meadow's optional eight-coin sprint is not the challenge objective.
 if(mode==='trial'&&scene===11&&!g.boost&&!g.frenzy&&local<36){
  tip=mission===8?(g.hits>1?'Keep practicing to the ribbon':g.hits?'One hit taken. Dodge the rest!':'Dodge the hay as you sprint.'):
   mission===18&&g.coins<18?'Follow the paw coins to the ribbon':''
 }
 if(g.chapter===0&&scene===0&&!g.first&&local<36)tip='';
 if(g.fork&&!g.fork.dead&&g.side==null&&g.fork.x-g.scroll<3100&&g.fork.x>=g.scroll)tip=g.fork.chosen?tasks[g.fork.gate]:g.fork.x-g.scroll<760?'Tap the sign to turn · run on to pass':'Trail ahead · '+sideNames[g.fork.gate];
 if(g.side!=null)tip=g.trail27?.next===8?'Back to the farm ahead':tasks[g.side];
 if(mode!=='trial'&&can&&g.wait<=0&&g.side==null&&(!tip||mode==='cup')&&g.dashes===0&&!g.frenzy){
  tip=['Leap high, even after two jumps','Sprint on an open stretch','Snatch a line of treats','Guard through a hazard'][cast.indexOf(g.runner)]
 }
 // Show the next medal requirement in a quiet part of each stretch.
 if((mode==='trial'||mode==='cup')&&!tip&&local>=48&&local<76&&!closing&&!finalApproach&&!g.nonRanked){
  if(raceTarget?.lesson){
   tip=raceTarget.lesson
  }else if(mode==='trial'&&powerAllowed24()){
   const rank=g.medal07,rule=g.challenge24;
   if(rank&&g.coins<rule.silver)tip='Silver · '+g.coins+'/'+rule.silver+' paw coins';
   else if(rank>=2&&!g.hits&&g.inputs20<=rule.jumps){
    const skill=challengeSkill24(rule,g);
    if(skill.got<skill.need)tip='Gold · '+skill.got+'/'+skill.label(skill.need);
    else if(g.coins<rule.gold)tip='Gold · '+g.coins+'/'+rule.gold+' paw coins'
   }
  }
 }
 if(closing||finalApproach)tip='';
 if(mode==='step'){
  tip=local<34?['Jump or guard in two 100 m stretches','One step. Then another.','Land on the rails.','Keep going. You’re nearly home.'][g.chapter]||'':'';
  if(g.chapter<3&&count(g.steps23||0)===1&&(g.steps23&(1<<g.chapter)))tip='Jump again in the next 100 m'
 }
 if(!allowed&&!bank){
  tip=local<36||g.time<8?'Save your strength. Jump over the hay.':'';
  if(tip&&scene===7)tip='Hop over the mud or run through it.';
  if(tip&&scene===8)tip='Run under the rails or land on top.'
 }
 if(mode==='trial'&&g.time<3)tip=trials[mission][1];if(runKind6==='practice')tip='';
 if(mode==='run'&&!tip&&g.side==null&&!g.boost&&!g.frenzy&&g.chapter>=3){
  const high=g.items.find(o=>o.arc7?.high23&&!o.dead&&o.x>g.scroll&&o.x-g.scroll<1.95*(g.velocity||g.speed));
  if(high&&g.jumps<=1)tip='High coins · hold your jump'
 }
 const amount=Math.round((g.boost?g.boost/g.duration:g.charge/12)*100);
 if(dash.hidden===showPower)dash.hidden=!showPower;
 if($('progress').hidden===showPower)$('progress').hidden=!showPower;
 const disabled=!can;if(dash.disabled!==disabled)dash.disabled=disabled;
 if(amount!==g.powerPct20){g.powerPct20=amount;dash.style.setProperty('--charge',amount+'%')}
 const line=$('raceLine');
 const stretch30=closing?(window.raceDay30?.ahead()?'record':'finish'):'';
 if(stretch30){if(line.dataset.stretch30!==stretch30)line.dataset.stretch30=stretch30}
 else if(line.dataset.stretch30)delete line.dataset.stretch30;
 if(line.hidden!==(mode==='run'))line.hidden=mode==='run';
 if(!line.hidden)line.firstElementChild.style.width=(100*g.m/g.limit).toFixed(2)+'%';
 const marker=mode==='cup'&&!g.ghost&&!g.best17&&window.silverVisible26?.();
 if(marker)line.style.setProperty('--silver26',(silverMarker26(g.time,g.runner)/12).toFixed(2)+'%');
 if(!!marker!==line.hasAttribute('data-silver'))line.toggleAttribute('data-silver',!!marker);
 if($('tip').hidden===!!tip)$('tip').hidden=!tip;
 if($('tip').textContent!==tip)$('tip').textContent=tip;
 let stats=g.score+' pts'+(g.chain>=5?' · ×'+g.mult:'');
 if(mode==='trial')stats=challengeStats26();
 // Briefly show points and the current multiplier alongside the fuller
 // medal lesson. Frenzy keeps first claim on this slot, as before.
 if(raceTarget&&tip!==raceTarget.lesson)stats=raceTarget.label;
 if(mode==='step'){
  const steps=count(g.steps23||0);
  stats=steps>=2?'Two steps ✓':'Jump or guard · '+steps+'/2';
 }
 let heat='';if(mode==='cup'||mode==='run'){
  const left=50-g.chain%50;
  if(g.frenzy)stats='Frenzy · '+Math.ceil(g.frenzy)+'s';
  else if(left<=10)stats=left+' to Frenzy';
  heat=g.frenzy?'gold':left<=5?'hot':left<=10?'warm':'';
 }
 const clock9=g.chain>=5?clamp(1-(g.time-g.lastPick)/chainWindow9(),0,1):0;
 if($('points').dataset.heat!==heat)$('points').dataset.heat=heat;
 const clock=Math.round(clock9*100);
 if(clock!==g.clockPct20){g.clockPct20=clock;$('points').style.setProperty('--chain',clock+'%')}
 if($('points').textContent!==stats)$('points').textContent=stats;
 const meter=g.boost?g.boost/g.duration:g.charge/12;
 if(meter!==g.meter){g.meter=meter;$('fill').style.width=meter*100+'%';$('fill').style.background=can?'#aaff31':g.boost?'#79edff':'linear-gradient(#fff488,#fea100)'}
}

function toast(msg,t=1.5){
 $('toast').textContent=msg;$('toast').hidden=false;g.message=t
}
// Rematches carry only the course seed and distance through the normal start.
// A detached results button can never launch into another run, farm or mode.
function canRematch07(previous){
 return !!previous&&previous===g&&state==='over'&&mode==='run'&&previous.slot07===slot6&&
  previous.runner===profile.runner&&previous.played23&&!previous.assisted&&!v.gentle&&Math.floor(previous.m)>0
}
function start(previous07){
 if(!ready)return;const again17=state==='over';
 // Restart from the pause confirmation keeps the original finish as
 // the target. The unfinished attempt has neither a score nor a new rival.
 const restart=previous07&&previous07===g&&state==='menu'&&mode==='run'&&
  g.rematch07&&g.slot07===slot6&&g.runner===profile.runner&&!g.assisted&&!v.gentle;
 const rival=restart||canRematch07(previous07)?previous07:null;
 unlock();state='run';stopCall36();warmRunner36(cast.indexOf(profile.runner));if(music.paused)music.currentTime=0;
 g={again17,challenge24:mode==='trial'?challengeRule24(mission):null,seed20:mode==='run'?Math.random()*4294967296>>>0:0,rails20:0,pondClears20:0,clears20:0,inputs20:0,practice25:runKind6Safe21(),assisted:runKind6Safe21()||v.gentle&&mode!=='cup',jInput:0,prizes:[],old:best,m:0,scroll:0,speed:335,time:0,runCycle:0,hp:3,coins:0,y:0,v:0,jumps:0,buffer:0,wait:again17?(mode==='cup'?.65:.48):1.0,hit:0,shake:0,flash:0,boost:0,charge:0,runner:profile.runner,unlocked:false,built:-1,set:0,routes:[mainRoute],prev:0,zone:0,slip:0,follow:0,retries:0,pads:0,babies:0,hits:0,dashes:0,score:0,chain:0,mult:1,frenzy:0,side:null,shortcuts:0,sparkLife:0,entry:0,check:{perfect9:0,perfect24:0,arcs9:0,chapter:0,coins:0,score:0,clean:0},beforeCards:cardsWon(),started:atlas.map((_,i)=>card(i)[0]),lights:0,carrots:0,hurt:false,clean:0,lap:0,items:[],fx:[],message:0,chapter:0,dust:0,first:true};
 g.courseTime26=0;
 if(rival){g.seed20=rival.seed20;g.rematch07=restart?rival.rematch07:Math.floor(rival.m)}
 $('author').pause();g.zone=g.prev=route(0);g.limit=mode==='trial'?trials[mission][3]:mode==='cup'?1200:mode==='step'?400:Infinity;
 g.pace26=paceAt26(g,mode);
 if(mode==='trial'&&[6,9].includes(mission))g.hp=1;
 showHUD();hud();statusBar();
 if(g.zone===0)for(let k=0;k<3;k++)g.items.push({x:330+k*68,y:55,kind:'coin'});
 size();
 populate();last=performance.now();wakeGame11();effect(250,760,.25,.07,'triangle')
}
function hud(){
 const m=Math.floor(g.m)+' m',coins=String(g.coins);
 if($('distance').textContent!==m)$('distance').textContent=m;
 if($('coinVal').textContent!==coins)$('coinVal').textContent=coins;
 if(g.shownHp20===g.hp)return;
 const hearts=$('lives');
 if(!hearts.firstElementChild)hearts.innerHTML=('<span>'+svg('heart')+'</span>').repeat(3);
 for(let j=0;j<3;j++)hearts.children[j]?.classList?.toggle('lost',j>=g.hp);
 hearts.setAttribute('aria-label',g.hp+' heart'+(g.hp===1?'':'s')+' remaining');g.shownHp20=g.hp
}
function route(n){
 if(mode==='step')return [4,9,8,5][n]??5;
 if(mode==='trial')return trials[mission][2][n]??5;
 if(mode==='cup')return mainRoute[n]??5;
 let r=Math.floor(n/12);
 if(!g.routes[r]){
  let mid=mainRoute.slice(1,11);
  for(let i=9;i>0;i--){let j=Math.floor(patternNoise20(r,i)*(i+1));[mid[i],mid[j]]=[mid[j],mid[i]]}
  g.routes[r]=[0,...mid,5];delete g.routes[r-3]
 }
 return g.routes[r][n%12]
}
function advance(){
 const active=window.activePlay23?.()??true;
 if(mode==='trial'){
  g.visited24=(g.visited24||0)|(1<<g.zone);
  if(!g.hurt&&(g.zone===0||g.zone===5))g.ribbons24=(g.ribbons24||0)|(1<<g.zone)
 }
 if(!g.hurt){if(active&&!g.zone&&g.runner==='Frog')p.barn=1;g.clean++;if(active&&(g.zone===0||g.zone===5))ribbon()}

 if(g.zone===6&&g.follow){g.babies+=g.follow;if(active)v.babies+=g.follow;bonus('Home safe!  +'+g.follow);g.follow=0}
 g.previousHurt9=g.hurt;g.hurt=false;g.chapter++;g.set=0;g.prev=g.zone;g.zone=route(g.chapter);g.entry=g.coins;
 if(g.chapter*100<g.limit){if(active)v.seen|=1<<g.zone;scoreMusic()}
 if(mode==='cup'&&g.chapter%3===0&&g.chapter<12){
  g.check={perfect9:g.perfect9||0,perfect24:g.perfect24||0,arcs9:g.arcs9||0,chapter:g.chapter,score:g.score,coins:g.coins,clean:g.clean};bonus('Checkpoint  ·  '+(g.chapter*100)+' m')
 }
 if(active&&g.m<g.limit){storeV();award()}burst(120,130,20,'#fffba6',225)
}
// Course randomness is independent of sound, particle count, motion settings
// and how far ahead the screen happens to populate. Timed courses stay fixed.
function patternNoise20(section,lane){
 let x=g.seed20^Math.imul(section+1,0x45d9f3b)^Math.imul(lane+11,0x9e3779b1);
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296
}
function phrase20(section){
 if(mode!=='run'||g.assisted)return 0;
 // Every third section gives a shorter phrase. At later distances, alternate
 // an early pair with a long landing or a late pair after a longer approach.
 if(section<3||section%3===2)return 0;
 const variant=patternNoise20(section,3)>.5?1:2;
 if(section<6)return 1;
 return section>=18&&patternNoise20(section,7)<(section>=25?.72:.40)?3:variant
}
// Leave a full landing window around both double jumps, even at Blaze's
// pace near the last carrot. Timed races and Adventure retain their positions.
function gardenLine24(){
 return g.challenge24?.high==='carrot'?[440,1070,1700,2330,2960]:[610,1200,1740,2290,2830]
}
// Same controls and physical limits for every runner. Only standard racing
// changes the lines. The established assist, walk and training routes stay intact.
function fullLine29(){
 return (mode==='run'||mode==='cup')&&!g.assisted
}
function challengeLine29(){
 return mode==='trial'&&!g.assisted&&!g.practice25&&runKind6!=='relay'
}
function orchardLine29(phrase){
 return fullLine29()?[1040,phrase===2?2070:1900]:[1010,2140]
}
function extra(section,base,item,pick,row,obstacle,arc,spring,phrase,wide){
 const race=fullLine29(),challenge=challengeLine29();
 const z=route(section),gate=gateZones.indexOf(z);
 const walking=mode==='step'?245:(335+Math.min(155,section*19))*(g.assisted?.82:1);
 if(section*100>=g.limit)return;

 g.items.push({kind:'friend',art:friends[z],x:base+280,z});
 if(z===3){const [a,,b]=gardenLine24();pick(a,326,'basket');pick(b,305,'basket')}
 if(z===4)for(const x of orchardLine29(phrase))pick(x,52,'apple');
 if(z===6){
  for(let x of [480,1420,2370]){pick(x,45,'baby');row(x,225,2)}
  // Each pool is bracketed by a ground-level duckling rescue. Vary the
  // gaps, never the count. The second leg shifts its crossing to the left.
  const water=race?[890,1940,2780]:challenge&&section%2?[870,1810,2740]:[940,1880,2810];
  for(const x of water){
   item('pool',x,race?190:phrase===3?188:151,50);FrogTrail14.shape(g.items.at(-1),walking);arc(x,phrase===2?216:198,1)
  }
 }
 if(z===7){
  for(let x of [440,1510,2500]){item('puddle',x,224,63);row(x,53);row(x,231,2)}
  // A precise landing between mud patch and obstacle recovers full speed.
  const crates=race?[910,1880,2790]:challenge?[930,1990,2820]:[986,2020,2870];
  for(const x of crates){
   if(race&&x===1880)wide(x);else obstacle('crate',x);
   arc(x,phrase>=2&&x===1880?274:202,1)
  }
 }
 if(z===8){
  // First Steps uses only half of Fence Line. Keep both optional rail
  // landings, then leave the final 15 m unobstructed for the ribbon.
  const short=mode==='trial'&&mission===0;
  for(let i=0;i<(short?2:4);i++){
   const x=short?390+i*475:race?535+i*675:580+i*630,h=i%2?205:116;
   item('rail',x,short?432:race?415:485,h);if(mode==='trial'&&mission===14)g.items.at(-1).railGoal20=true;
   if(challenge&&mission===14&&h===116){
    // The marked low rail carries you safely over the bale. Let its
    // landing cue lead this crossing and keep both ground coins visible.
    obstacle('hay',x);g.items.at(-1).underRail29=true;
    pick(x-211,50);pick(x+211,50)
   }else row(x,50,2);
   row(x,h+52,5)
  }
  // Inter-rail hay leaves the upper route open and the ground route readable.
  if(race){
   // First two gaps are exposed. The last rail has a clear run to the fork.
   obstacle('hay',873);obstacle('crate',1548);if(phrase!==1)obstacle('hay',2223)
  }else if(challenge&&[2,7,19].includes(mission)){
   obstacle('hay',895);if(mission===2)obstacle('crate',2155)
  }
 }
 if(z===9){
  const line=race?[550,phrase===1?1350:1560,2380]:[695,1810];
  for(const x of line){wide(x+39);arc(x+40,223);row(x+545)}
  if(!race)row(2540,185)
 }
 if(z===10){
  const night=race?[535,phrase===1?1330:1490,2300]:challenge&&section%2?[560,1520,2270]:[640,1450,2260];
  for(const x of night){
   if(race&&x===2300)wide(x);else obstacle('hay',x);
   arc(x,213,1);pick(x+322,64,'star')
  }
 }
 if(z===11){
  // At speed a low three-coin line between bales rewards a quick landing.
  // The same three coins form a crown on the alternate Meadow route.
  const meadow=race?[435,1295,2135,2950]:challenge&&section%2?[580,1320,2410]:[580,1470,2480];
  for(const x of meadow){
   obstacle('hay',x);arc(x,race&&x===1295?274:215,race?1:2);
   const reward=x+Math.min(393,3070-x);
   if(phrase===2&&x===1295)arc(reward,320,1);else row(reward)
  }
 }
 if(gate>=0&&(mode==='run'||mode==='trial'&&mission===7)){
  let x=z===8?2900:z===1?3010:2930;
  if(z===2)x=2780;
  if(g.challenge24?.shortcuts!==false)g.items.push({kind:'gate',x:x+base,y:z===8?337:345,gate});
  if(z!==2){pick(x-217,153);pick(x-127,264);row(x,52,2)}
 }
 if(mode==='cup'&&[2,5,8].includes(section))item('flag',3110,66,148)
}
const trinkets=['pad','tortoise','hay','maple','pond-frog-jump','coin'];
const tasks=[
 'Ride each pad. Tap again in the air.',
 'Tap for low rings. Hold for high rings.',
 'Land on each rafter. Jump off for a star.',
 'Run through leaves. Jump on the gust.',
 'Catch a firefly to light each star.',
 'Float up. Tap twice for the high stars.'
];
const trailZones=[2,9,0,4,1,10];
// One livery per fork. The invitation and the track marker share the same
// landmark, palette and silhouette even if sound or animation is disabled.
const forkLook29=[
 ['#084551','#1cafa5','#aff8eb','pond','Pond'],
 ['#163c2a','#539743','#e6fa99','hollow','Hollow'],
 ['#582c12','#c5802b','#ffe8a5','track','Hayloft'],
 ['#652219','#e76a26','#ffd592','orchard','Autumn'],
 ['#062936','#14737b','#f4fc9c','woods','Fireflies'],
 ['#211f51','#655cc3','#d6e9ff','moon','Moonlight']
];
// The tiny emblems are drawn in a 64-unit circle. Keep them independent of
// network requests and crisp at the smallest landscape control size.
const forkEmblem29=[
 '<ellipse cx="32" cy="46" rx="27" ry="8" fill="#92f4ef"/><ellipse cx="32" cy="45" rx="23" ry="6" fill="#046978"/><path fill="#85d754" d="M8 39Q26 34 48 36L39 41H57Q39 57 8 39Z"/><path fill="#fd649a" d="M32 41Q12 42 7 22Q17 21 32 32Q46 20 57 22Q54 41 32 41Z"/><path fill="#ffd3dd" d="M32 41Q16 30 32 9Q48 30 32 41Z"/><path fill="#fff8da" d="M32 41Q18 39 15 15Q26 20 32 37Q36 20 49 15Q49 36 32 41Z"/><ellipse fill="#ffe171" cx="32" cy="37" rx="7" ry="4"/>',
 '<path fill="#ffe9b7" d="M20 30L37 25Q35 40 43 48Q35 55 25 51Q28 42 20 30Z"/><ellipse fill="#b65b36" cx="25" cy="30" rx="17" ry="7"/><path fill="#fc6738" stroke="#ffd68c" stroke-width="2" d="M6 34Q2 18 18 10Q34 6 47 22Q48 26 42 26Q25 26 10 35Z"/><g fill="#fff6cf"><circle cx="17" cy="21" r="4"/><circle cx="30" cy="16" r="3"/><circle cx="36" cy="22" r="1.8"/></g><path fill="#c8ec65" d="M10 49L20 48L16 38L30 50L40 45L53 33L49 44L57 42Q45 63 10 49Z"/>',
 '<path d="M25 16V10A7 7 0 1 1 39 10V16M18 25L21 49H43L46 25Z" fill="#ffbd39" stroke="#592114" stroke-width="4"/><path fill="#fffbd6" d="M32 47Q21 43 31 28Q44 43 32 47Z"/><path fill="#803724" stroke="#ffd478" stroke-width="2.5" d="M15 24V20L25 13H39L49 20V24ZM15 54L21 47H43L49 54Z"/><path d="M18 25L44 46M45 25L20 46" fill="none" stroke="#893d20" stroke-width="2"/>',
 '<g transform="rotate(20 32 32)"><path d="M32 5L39 18L44 13L42 30L51 22L53 27L61 27L57 37L60 39L44 46L46 51L32 49L19 51L20 46L4 38L7 36L4 26L12 28L14 22L23 30L21 13L27 17Z" fill="#ff772c" stroke="#ffdd78" stroke-width="2"/><path d="M32 9V48L18 50L20 46L4 38L8 37L4 28L13 29L15 24L24 33L22 16L27 19Z" fill="#e84820"/><path d="M32 19V58M32 41L16 33M32 41L49 33" stroke="#fff6b3" stroke-width="2.4" fill="none"/></g>',
 '<g transform="rotate(34 32 32)"><ellipse fill="#ffff9b" cx="32" cy="43" rx="10" ry="14"/><ellipse fill="#ffffff" cx="32" cy="47" rx="6" ry="7"/><path fill="#172f3b" d="M26 21L38 21L42 36Q32 31 22 36Z"/><path d="M32 21Q22 8 24 6M32 21Q41 8 40 6" fill="none" stroke="#fff9a1" stroke-width="2.5"/><path fill="#a0efea" stroke="#fffdda" stroke-width="2" d="M31 22Q2 9 10 40Q18 48 31 22ZM33 22Q62 9 54 40Q46 48 33 22Z"/><circle cx="32" cy="18" r="7" fill="#17313c"/></g>',
 '<path fill="#ffde81" d="M39 8A24 24 0 1 0 55 41A22 22 0 0 1 39 8"/><path fill="#fff6c4" d="M39 8A23 23 0 0 0 15 44Q31 62 55 41A22 22 0 0 1 39 8"/><path fill="#fffdeb" d="M44 10L47 20L57 24L47 27L44 36L41 27L32 24L41 20Z"/>'
];
// This is a doorway, never a second set of jumpable platforms. It points to
// the same destination and carries the same choice mark as the thumb control.
function drawFork29(o,x,y){
 const [base,tint,light,scene]=forkLook29[o.gate];
 const t=reduced?0:g.time,ink='#5b3014',gold='#ffcb53';
 ctx.translate(x,y+13);ctx.shadowBlur=0;
 function shine(a,b,r){
  ctx.beginPath();ctx.moveTo(a,b-r);
  ctx.quadraticCurveTo(a+1,b-1,a+r*.8,b);ctx.quadraticCurveTo(a+1,b+1,a,b+r);
  ctx.quadraticCurveTo(a-1,b+1,a-r*.8,b);ctx.quadraticCurveTo(a-1,b-1,a,b-r);
  ctx.fillStyle='#fffad9';ctx.fill()
 }
 for(let i=0;i<10;i++){
  const u=((i+.5)/10+t*.2)%1;
  const a=-236+212*u,b=181-122*u-15*Math.sin(4*u),r=(i%3===1?11:5)*Math.sin(Math.PI*u);
  trailGlow27(a,b,r*2.4+2,light+'cf');
  shine(a,b,r)
 }
 trailGlow27(0,0,133,tint+'d6');
 ctx.beginPath();ctx.moveTo(-51,61);ctx.lineTo(-51,-12);
 ctx.arc(0,-12,51,Math.PI,2*Math.PI);ctx.lineTo(51,61);ctx.closePath();
 ctx.lineJoin='round';
 for(const [w,c] of [[18,ink],[13,gold],[8,'#fff6be'],[5,tint]]){
  ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
 }
 ctx.save();ctx.clip();ctx.fillStyle=base;ctx.fillRect(-51,-65,102,126);
 if(hasArt23(scene)){
  const im=art[scene],w=126*im.naturalWidth/im.naturalHeight;
  ctx.globalAlpha=.78;ctx.drawImage(im,-w/2,-65,w,126);ctx.globalAlpha=1
 }
 const veil=ctx.createLinearGradient(0,-50,0,61);
 veil.addColorStop(0,tint+'50');veil.addColorStop(1,base+'ef');
 ctx.fillStyle=veil;ctx.fillRect(-51,-65,102,126);
 trailGlow27(0,14,54,light+'f0');
 const badge=badgeImage29(o.gate);
 if(badge)ctx.drawImage(badge,-40,-28,80,80);
 else picture(trinkets[o.gate],0,43,78,62);
 ctx.restore();
 trailOval27(0,-55,24,24,0,'#fff5be',ink,4);
 trailOval27(0,-55,21,21,0,o.chosen?'#b6ffad':gold);
 ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=o.chosen?'#164832':ink;
 ctx.beginPath();
 if(o.chosen){ctx.moveTo(-11,-54);ctx.lineTo(-4,-47);ctx.lineTo(12,-64)}
 else{ctx.moveTo(-9,-46);ctx.lineTo(9,-64);ctx.lineTo(-7,-64);ctx.moveTo(9,-64);ctx.lineTo(9,-48)}
 ctx.stroke();
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3+t*.7;
  shine(73*Math.cos(a),83*Math.sin(a),7+5*Math.sin(i+4*t))
 }
}
function forkChime29(id,chosen){
 // A short timbre cue, sent through the standard effects bus so mute,
 // pagehide and paused states cancel the whole sound, including its tail.
 const notes=[
  [[460,1140,.14],[720,1680,.17],[1050,1860,.14]],
  [[630,550,.22],[921,860,.28],[1230,1180,.31]],
  [[176,85,.14],[328,156,.18],[868,812,.25]],
  [[210,435,.27],[515,820,.23],[741,1060,.26]],
  [[1410,1560,.13],[2010,2180,.12],[1630,1720,.2]],
  [[729,725,.52],[1458,1450,.48],[2190,2175,.46]]
 ][id];
 notes.forEach(([a,b,d],i)=>effect(a,b*(chosen?1.2:1),d,(i===0?.052:.036)*(id===4?.7:1),id===2?'triangle':'sine',i*(chosen?.055:.088)))
}
// Place the control wholly below the road, using the existing camera and
// thumb positions. No layout reads on subsequent physics ticks.
function dockFork29(btn,id){
 const jump=getComputedStyle($('jump14')),dash=getComputedStyle($('dash'));
 const bottom=parseFloat(jump.bottom)||12;
 const deck=Math.floor(innerHeight*(1-ground/H));
 const usable=deck-bottom-4,stack=usable-Math.max(parseFloat(jump.minHeight),parseFloat(dash.minHeight))-10;
 const left=parseFloat(jump.left)||14,right=parseFloat(dash.right)||14;
 const full=stack>=46&&innerWidth<645;
 const gap=Math.max(left+Math.max(parseFloat(jump.width)||0,109),right+Math.max(parseFloat(dash.width)||0,106))+12;
 const width=Math.floor(Math.min(386,innerWidth-2*(full?Math.max(left,right):gap)));
 const height=Math.min(full?82:78,Math.max(44,full?stack:usable));
 const short=width<286,mini=width<190,tiny=width<132;
 const title=tiny?'Trail':mini?forkLook29[id][4]:short?sideNames[id].replace('The Forgotten ',''):sideNames[id];
 const large=document.body.classList.contains('large21');
 btn.style.setProperty('--size29',height+'px');
 btn.style.width=Math.max(48,width)+'px';
 btn.style.bottom=(full?deck-height-4:bottom+Math.max(0,Math.floor((usable-height)/2)))+'px';
 btn.style.setProperty('--font29',Math.min(large?25:23,Math.round(height*.36),Math.max(13,(width-(mini?0:height*1.75)-28)/(title.length*.54)))+'px');
 btn.dataset.dock=tiny?'tiny':mini?'mini':short?'short':height<60?'slim':'full';
 btn.querySelector('.forkName29').textContent=title
}
function dressFork29(btn,id){
 badgeImage29(id);
 const [base,tint,light,scene]=forkLook29[id];
 btn.style.setProperty('--base29',base);
 btn.style.setProperty('--tint29',tint);
 btn.style.setProperty('--light29',light);
 btn.style.setProperty('--scene29','url('+scene+'.webp)');
 btn.innerHTML='<span class="forkView29" aria-hidden="true"><svg viewBox="0 0 64 64">'+forkEmblem29[id]+'</svg></span>'+
  '<span class="forkText29"><span class="forkName29"></span><small><span class="forkAction29"></span><span class="forkTime29"></span></small></span>'+
  '<svg class="forkRing29" aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="none" stroke="#150f2077" stroke-width="4"/><circle class="forkArc29" cx="24" cy="24" r="21" fill="none" pathLength="100" stroke="#fff4b8" stroke-width="4" transform="rotate(-90,24,24)"/><circle class="forkOrb29" cx="24" cy="24" r="16"/><path class="forkMark29" d="M16 32L31 17M18 17H31V30" fill="none" stroke="#522d11" stroke-linejoin="round" stroke-linecap="round" stroke-width="4"/></svg>'+
  '<span class="forkGlimmer29" aria-hidden="true"><em></em><em></em><em></em><em></em></span>';
 btn.setAttribute('aria-description',tasks[id]+' Win eight stars for gold.');
 btn.setAttribute('aria-keyshortcuts','S');
 btn.dataset.gate=id;btn.dataset.key="";
 dockFork29(btn,id)
}
function sign(){
 const btn=$('fork');
 if(!g?.transition&&$('app').hasAttribute('data-fork-wipe'))$('app').removeAttribute('data-fork-wipe');
 if(!g||state!=='run'||g.side!=null||g.transition||g.wait){btn.hidden=true;return}
 const o=g.items.find(a=>a.kind==='gate'&&!a.dead&&a.gate===gateZones.indexOf(g.zone)&&a.x>=g.scroll);
 if(!o||!o.signaled&&o.x-g.scroll>Math.min(3100,(g.velocity||g.speed)*8.2)){btn.hidden=true;return}
 const x=o.x-g.scroll,chosen=!!o.chosen,id=o.gate;
 if(!o.signaled){o.lead9=x;o.signaled=true;forkChime29(id,false);pulse(12)}
 if(btn.hidden||g.fork!==o||btn.dataset.gate!==String(id)){
  dressFork29(btn,id);btn.hidden=false
 }
 g.fork=o;
 const key=id+':'+chosen,seconds=Math.ceil(x/Math.max(1,g.velocity||g.speed));
 if(btn.dataset.key!==key){
  btn.dataset.key=key;
  btn.setAttribute('aria-pressed',String(chosen));
  btn.querySelector('.forkMark29').setAttribute('d',chosen?'M15 24L21 30L33 18':'M16 32L31 17M18 17H31V30');
  btn.dataset.time=''
 }
 const timer=seconds+':'+v.forkAssist;
 if(btn.dataset.time!==timer){
  btn.dataset.time=timer;
  const compact=['tiny','short','mini'].includes(btn.dataset.dock);
  btn.querySelector('.forkAction29').textContent=chosen?(compact?'Cancel':'Tap to cancel'):(compact?'Take':'Take the trail');
  btn.querySelector('.forkTime29').textContent=(v.forkAssist||chosen)&&!compact?'  ·  '+seconds+'s':'';
  btn.setAttribute('aria-label',(chosen?'Cancel ':'Choose ')+sideNames[id]+', '+seconds+' seconds left')
 }
 const arc=Math.ceil(clamp(x/Math.max(1,o.lead9||x)*100,0,100));
 if(btn.dataset.arc!==String(arc)){btn.dataset.arc=arc;btn.style.setProperty('--arc29',arc+' 100')}
}
function selectPath(){
 if(state!=='run'||$('fork').hidden||!g.fork)return;
 paintDirty07=true;const o=g.fork;
 o.chosen=!o.chosen;
 if(o.chosen)forkChime29(o.gate,true);else voice('land');
 pulse(10);sign();
 if(typeof feedback6==='function')feedback6(o.chosen?tasks[o.gate]:'Main trail selected','neutral',1.6)
}
addEventListener('resize',()=>{
 const btn=$('fork');
 if(!btn.hidden&&g?.fork){btn.hidden=true;sign()}
});
$('fork').onclick=selectPath;
function cross(id,out=false){
 $('app').setAttribute('data-fork-wipe','');
 g.line29=0;g.glint29=null;g.flow17=g.stumble17=0;g.transition={id,out,t:0,swapped:false,earned:g.trail27?.earned||0};$('tip').hidden=$('dash').hidden=$('fork').hidden=$('toast').hidden=true;g.message=0;
 g.fork=null;voice(out?'win':'path');pulse([15,45,14])
}
function travel(dt){
 let a=g.transition;a.t+=dt;if(!reduced)g.runCycle+=dt*1.75;
 if(a.t>=1.0&&!a.swapped){a.swapped=true;if(a.out)exitSide();else enterSide(a.id);if(g.runner===cast[1])window.run7.blaze.ready(g);else if(cast.indexOf(g.runner)>=2)window.run7.friends.plant(g)}
 if(a.t>=2.7){g.transition=null;statusBar()}
}
// The wipe covers exactly the existing scene handoff. Both halves use the
// same screen-space emblem. Nothing here advances the clock or the RNG.
// Decode each local badge once, at the first invitation. The illustrated
// trinket remains available in browsers that restrict SVG image sources.
const forkImages29=[];
function badgeImage29(id){
 if(!forkImages29[id]){
  const badge=new Image();
  badge.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
   '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 64 64">'+forkEmblem29[id]+'</svg>');
  forkImages29[id]=badge
 }
 const im=forkImages29[id];
 return im.complete&&im.naturalWidth?im:null
}
function ray29(x,y,r,color){
 ctx.save();ctx.translate(x,y);ctx.fillStyle=color;
 ctx.beginPath();
 for(let n=0;n<4;n++){
  ctx.moveTo(0,-r);ctx.quadraticCurveTo(0,0,r*.77,0);
  ctx.lineTo(0,0);ctx.closePath();ctx.rotate(Math.PI/2)
 }
 ctx.fill();ctx.restore()
}
function seal29(x,y,r,fill,stroke,width=2){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function curtain(){
 const a=g.transition;if(!a)return;
 const {t,id:i,out}=a,[base,tint,highlight]=forkLook29[i];
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const opacity=ease(t/.34)*ease((2.7-t)/.52),clock=reduced?0:t;
 const cx=W*.5,cy=H*.50,unit=Math.min(W/735,H/564,1.85);
 ctx.save();
 // Let the incoming illustration show around the edges, with a brief
 // opaque interval at the point where the new ground is installed.
 const edge=Math.hypot(W,H)*.5;
 ctx.globalAlpha=opacity*(.38+.62*ease((.35-Math.abs(t-1))/.28));
 ctx.fillStyle=base;ctx.fillRect(0,0,W,H);
 ctx.globalAlpha=opacity;
 const light=ctx.createRadialGradient(cx,cy,0,cx,cy,edge);
 light.addColorStop(0,tint+'e8');light.addColorStop(.65,base+'99');light.addColorStop(1,'#0f1119cc');
 ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
 ctx.translate(cx,cy);ctx.scale(unit,unit);
 // A moving constellation, with clear air around the two text lines.
 for(let k=0;k<32;k++){
  const f=(k*.618+clock*.22)%1,theta=k*2.4+clock*.085;
  const x=(187+330*f)*Math.sin(theta),y=(181+305*f)*Math.cos(theta);
  ctx.globalAlpha=opacity*Math.sin(Math.PI*f);
  if(i===3&&k%3===0){ctx.save();ctx.translate(x,y);ctx.rotate(theta+clock);picture('maple',0,13,35);ctx.restore()}
  else if(i===0){seal29(x,y,4+10*f,'#b4ffe917',highlight+'91');seal29(x-2,y-3,2,highlight)}
  else{if(i===4)trailGlow27(x,y,34,highlight+'9c');ray29(x,y,5+8*f,highlight)}
 }
 ctx.globalAlpha=opacity;
 const rise=reduced?0:24*(1-ease(t/.42))-14*(1-ease((2.7-t)/.45));
 ctx.translate(0,rise);
 // Hand-set title and instructions, fitted with the actual loaded font.
 function line(text,y,size,font,color,limit){
  ctx.font='bold '+size+'px '+font;
  const width=ctx.measureText(text).width;
  if(width>limit)ctx.font='bold '+(size*limit/width)+'px '+font;
  ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=5;ctx.strokeStyle=base;ctx.strokeText(text,0,y+2);
  ctx.fillStyle=color;ctx.fillText(text,0,y)
 }
 const cySeal=-109,score=g.sideLoot||0;
 trailGlow27(0,cySeal,140,highlight+'77');
 seal29(0,cySeal,81,'#573515','#ffdf8b',4);
 seal29(0,cySeal-2,74,base,'#c58e39',3);
 seal29(0,cySeal-2,65,tint,'#ffeab1',2);
 const emblem=badgeImage29(i);
 if(out&&score===8)star(0,cySeal,54,'#ffdf66');
 else if(emblem)ctx.drawImage(emblem,-59,cySeal-61,118,118);
 else if(hasArt23(trinkets[i]))picture(trinkets[i],0,cySeal+47,108,101);
 else star(0,cySeal,49,highlight);
 for(const s of [-1,1]){
  ctx.beginPath();ctx.moveTo(s*95,cySeal);ctx.lineTo(s*234,cySeal);ctx.lineWidth=2;ctx.strokeStyle='#ffd87a';ctx.stroke();
  ray29(s*248,cySeal,13,highlight);ray29(s*272,cySeal,6,highlight)
 }
 line(out?(score===8?'Golden keepsake!':'Back to the farm'):sideNames[i],19,58,'Georgia,serif','#fff3ca',667);
 line(out?score+' of 8 stars   ·   +'+score*150+' points':tasks[i],85,35,'Farm,sans-serif',highlight,648);
 for(let j=0;j<8;j++){
  const won=out&&!!(a.earned&1<<j),x=51*(j-3.5);
  const glint=reduced?0:Math.max(0,1-Math.abs(t-.5-j*.11)*5);
  if(won||glint)trailGlow27(x,151,34,won?'#ffdc6499':highlight+'51');
  star(x,151,19+glint*4,won?'#ffdc54':base);
  ctx.lineWidth=2.3;ctx.strokeStyle=won?'#fff4b9':'#ffe89c';ctx.stroke()
 }
 ctx.restore()
}
// Route activation belongs to the actual pad, rail, leaves or first light.
// A cue is advice, never a gate. Muting or hiding it changes no hit tests.
function armTrail27(o){
 const t=g.trail27,q=t?.targets[o.key27];
 if(!q||q.armed||q.i!==t.next)return;
 q.armed=true;window.trailSound27?.('ready',t.id,q.i)
}
function trailJump27(){
 const t=g.trail27,q=t.targets[t.next];
 if(!q)return;
 const eta=(q.x-g.scroll)/t.speed;
 for(const move of q.moves)if(!move.used&&eta<=move.at+.42&&eta>=move.at-.26){
  move.used=true;break
 }
 // Make both rafter jumps use the same arc as a quick tap. A longer press
 // must not carry the runner past the next board before the landing cue.
 if(t.id===2&&g.jumps===1)g.v=650;
 if(t.id===0&&q.armed&&g.jumps===2)q.launched=true;
 if(t.id===2&&q.armed&&g.jumps===1&&Math.abs(g.launchY20-q.trigger.h)<2)q.launched=true;
 if(t.id===3&&q.armed&&g.jumps===1&&!q.launched){
  // The pile opens a single-use updraft. The landing and the next pile
  // are always independent, even on a buffered tap.
  q.launched=true;g.v=870;t.lift=true;
  burst(0,53,12,'#ef9329',149)
 }
}
function trailHeight27(q){
 // The orbit is tied to distance. It passes its authored height at the
 // scoring plane, including after rotation, pause or a switch of speed.
 return q.y+(q.sway||0)*Math.sin((q.x-g.scroll)*.014)
}
function trailContact27(o,x){
 const t=g.trail27,q=t.targets[o.trail27];
 if(q.i!==t.next)return false;
 const rx=g.assisted?59:49-q.i*3,ry=g.assisted?65:57-q.i*3;
 if(x< -rx){
  t.missed|=1<<q.i;t.next++;
  dropChain();spark('Next time!');
  window.trailSound27?.('miss',t.id,q.i);
  return false
 }
 if(x>rx||Math.abs(trailHeight27(q)-g.y-49)>ry)return false;
 if((t.id===0||t.id===2||t.id===3)&&!q.launched)return false;
 if((t.id===1||t.id===2)&&(!g.manualJump23||g.jumps!==1))return false;
 if(t.id===5&&q.y>300&&g.jumps<2)return false;
 if(t.id===4&&!q.armed)return false;
 t.earned|=1<<q.i;t.next++;
 return true
}
function enterSide(id){
 g.keep={items:g.items,scroll:g.scroll,zone:g.zone,prev:g.prev,boost:g.boost,duration:g.duration,slip:g.slip,speed:g.speed,velocity:g.velocity};
 g.manualJump23=false;g.shortBuffer23=false;g.side=id;g.hit=0;g.shortcuts++;g.super=false;g.items=[];g.scroll=0;g.zone=trailZones[id];g.prev=g.zone;g.y=g.v=g.jumps=g.boost=g.slip=g.buffer=0;g.fx=[];g.sideLoot=0;
 g.trail27=FrogTrail14.buildTrail(id,g.assisted,paceFactor26);g.items=g.trail27.items;
 g.meter=null;g.pace26=g.trail27.factor;g.velocity=g.trail27.speed*g.pace26;
 g.shortHop=g.padFlight20=false;g.descent25=1;
 v.secrets|=1<<id;storeV();evaluate();scoreMusic()
}
function exitSide(){
 let id=g.side;if(g.sideLoot===8){p.gold|=1<<id;if(!id&&g.runner===cast[2])p.pond=1}
 if(g.runner===cast[3])p.paths++;
 g.manualJump23=false;g.shortBuffer23=false;Object.assign(g,g.keep);g.meter=null;g.keep=null;g.side=null;g.trail27=null;g.shortHop=g.padFlight20=false;g.descent25=1;g.pace26=paceAt26(g,mode);g.y=g.v=g.jumps=g.buffer=0;g.fx=[];g.hit=1.8;g.items=g.items.filter(o=>o.x>g.scroll+Math.max(260,(g.speed||320)/g.pace26*.85));
 g.score+=g.sideLoot*150;evaluate();scoreMusic()
}

// Grade only a completed crossing. Measure the whole swept interval, including
// both halves of a wide bale. A boosted collision can never score a clearance.
// Only consecutive, manually centred clearances build this effect. It
// never feeds into score, charge, medals, the jump solver or velocity.
function notePrecision29(r,tier){
 if(r.side!=null||r.nonRanked||r.assisted||mode==='step')return;
 if(tier<2||!r.manualJump23){r.line29=0;r.glint29=null;return}
 r.line29=(r.line29||0)+1;
 r.glint29={at:r.time,level:r.line29,perfect:tier===3};
 if(r.line29===3||r.line29===5){
  effect(500,r.line29===3?1175:1590,.17,.032,'triangle',.06);
  if(r.line29===5)effect(1420,2060,.23,.019,'sine',.16)
 }
}
function paintPrecision29(y){
 const q=g.glint29;
 if(!q||g.side!=null||g.transition||g.wait||state!=='run')return;
 const age=g.time-q.at,level=q.level;
 if(age<0||age>1.15||(!q.perfect&&level<3))return;
 const color=level>=5?'#abffed':'#ffde64';
 ctx.save();ctx.translate(px,y-62);
 if(!reduced&&level>=3&&!g.boost&&!g.super){
  const span=level>=5?192:140;
  ctx.globalAlpha=.85*clamp((1.15-age)*2,0,1);
  const tail=ctx.createLinearGradient(-span,0,-35,0);
  tail.addColorStop(0,color+'00');tail.addColorStop(.61,color+'88');tail.addColorStop(1,'#fffadc');
  ctx.fillStyle=tail;
  for(let j=0;j<(level>=5?3:2);j++){
   const v=j*18-14,dy=clamp(g.v*.045,-35,35)+8*Math.cos(age*11+j);
   ctx.beginPath();ctx.moveTo(-42,v-6);ctx.quadraticCurveTo(-115,v-4,-span,v+dy);
   ctx.quadraticCurveTo(-115,v+12,-42,v+6);ctx.fill()
  }
 }
 if(age<.58&&(q.perfect||level===3||level===5)){
  ctx.globalAlpha=clamp((.58-age)*4,0,1);
  for(let n=0;n<(reduced?1:3);n++){
   const f=reduced?.2:Math.min(1,age*2.2),s=1-f*.25;
   ctx.save();ctx.translate(-62-f*(26+18*n),-16-38*n+f*(36-38*n));
   ctx.rotate(-.45+n*.28);ctx.scale(s,s);
   seal29(0,3,8,'#7f461b',color,3);
   for(let k=0;k<4;k++)seal29((k-1.5)*7,k===0||k===3?-5:-12,3.1,color);
   ctx.restore()
  }
 }
 ctx.restore()
}
function clearance17(o,x,r,contact){
 if(o.scored||o.dead)return;
 if(Number.isFinite(contact)){
  if(!o.pass17){
   const lead=o.tail&&g.items.find(a=>a.pair&&Math.abs(a.x+78-o.x)<.1);
   o.pass17=lead?lead.pass17||{invalid:true}:{min:Infinity,entry:contact,hits:g.hits};
  }
  const q=o.pass17;
  q.min=Math.min(q.min,contact-o.h*.68);q.exit=contact;
  q.begin20??=g.courseTime26;q.end20=g.courseTime26;
  if(g.padFlight20)q.bounce20=true;
  q.extra=Math.max(q.extra||0,g.jumps);
  if(q.min<0||q.hits!==g.hits)q.invalid=true
 }
 if(x>=-r||!o.pass17)return;
 o.scored=true;
 const q=o.pass17;
 if(q.invalid||o.pair||q.hits!==g.hits||!q.extra)return;
 if(o.kind==='hay'||o.kind==='crate'||o.kind==='log'){
  g.clears20++;
  // An impact can pop a runner into the air. That bounce never passes practice.
  if(g.practice25&&g.practiceTakeoff25&&g.manualJump23&&!q.bounce20)g.practiceClear23=true
 }
 if(o.pondBale20&&!q.bounce20)g.pondClears20++;
 if(!q.bounce20&&g.manualJump23)window.markLine24?.();
 // Use the path's vertical slope through the obstacle. Raw height difference
 // rewards a high-speed dash and penalizes wider obstacles at the same timing.
 const elapsed=q.end20-q.begin20;
 const offset=Math.abs(q.entry-q.exit)*(elapsed>0?.22/Math.max(.075,elapsed):1);
 const single=q.extra===1&&!q.bounce20;
 const tier=q.min<5?0:single&&offset<=14?3:single&&offset<=40?2:q.min>=18?1:0;
 const precise=tier>=2,points=[20,40,75,100][tier]*(precise&&g.preciseLast17?g.mult:1);
 g.preciseLast17=precise;g.score+=points;notePrecision29(g,tier);
 if(tier===3&&g.manualJump23)g.perfect24=(g.perfect24||0)+1;
 if(tier===3&&!reduced)burst(0,g.y+30,7,'#ffda72',90);
 if(tier===1)effect(420,610,.055,.018);
 if(precise){
  g.grace22=(tier===3?.55:.3)/g.pace26;g.perfect9=(g.perfect9||0)+1;if(window.activePlay23?.()??true)v.perfect++;charge(tier===3?2:1);
  effect(720,tier===3?1440:1080,.095,.041,'sine');pulse(tier===3?10:6);
  if(mode==='cup'||mode==='run'&&g.side==null&&!g.assisted)
   g.flow17=Math.max(g.flow17||0,(tier===3?1.15:.7)/g.pace26)
 }
 if(precise||!g.sparkLife||g.sparkLife<0){
  const mark=tier===3&&g.challenge24?.precision&&g.perfect24<=g.challenge24.precision?' · '+g.perfect24+'/'+g.challenge24.precision:
   mode==='cup'&&precise&&g.perfect9<=goldJumps20?' · '+g.perfect9+'/'+goldJumps20:'';
  spark(['Clear','Clean','Precision','Perfect'][tier]+' +'+points+mark)
 }
}
function pace17(){
 if(!g.ghost&&!g.best17&&window.silverVisible26?.()&&g.m>=20){
  const gap=silverSplit26(g.m,g.runner)-g.time;
  if(g.m>=1100||g.m%100<16)return Math.abs(gap)<.1?'On silver pace':Math.abs(gap).toFixed(1)+'s '+(gap>0?'ahead of':'off')+' silver'
 }
 const a=g.ghost;if(!a||a.length<2||g.m<10||g.m<a[0][1]||g.m>a[a.length-1][1])return '';
 let lo=0,hi=a.length-1;
 while(hi-lo>1){let m=(lo+hi)>>1;if(a[m][1]<g.m)lo=m;else hi=m}
 const b=a[lo],c=a[hi],frac=clamp((g.m-b[1])/(c[1]-b[1]||1),0,1);
 if(c[0]-b[0]>1.2)return '';
 const gap=g.time-b[0]-(c[0]-b[0])*frac;
 if(g.m>=1100&&g.finalGap17==null)g.finalGap17=gap;
 if(gap>.15)g.chasing17=true;
 if(gap<-.15&&g.chasing17){g.chasing17=false;if(g.time>(g.passAt17||0)){spark('Ahead!');effect(520,810,.17,.045);g.passAt17=g.time+5}}
 return Math.abs(gap)<.1?'Neck and neck':Math.abs(gap).toFixed(1)+'s '+(gap<0?'ahead':'behind')
}
function streak(o){
 g.lastPick=g.time;g.chain++;if(window.activePlay23?.()??true)v.streak=Math.max(v.streak,g.chain);g.mult=1+[5,10,20,30].filter(n=>g.chain>=n).length;g.score+=10*g.mult;
 if([5,10,20,30].includes(g.chain)){
  // Put the multiplier in the existing feedback slot. Never stack a new
  // layer over a jump prompt or announce every pickup to a screen reader.
  if(g.practice25||mode==='trial')spark(g.chain+' in a row · ×'+g.mult);
  else bonus(g.chain+' in a row  ×'+g.mult)
 }
 if(g.chain%50===0){g.frenzy=g.frenzyDuration26=6/g.pace26;g.startGold17=g.score;burst(0,g.y+55,30,'#ffd64b',215);pulse([12,40,15]);bonus('Golden Paw Frenzy!');effect(440,1760,.45);scoreMusic()}
 if(g.zone===11&&o.kind==='coin'&&g.side==null&&g.coins-g.entry===8){g.score+=500;bonus('Meadow sprint  +500')}
}
function dropChain(hit=false){
 g.chain=hit&&mode!=='step'&&!g.nonRanked?([0,0,0,5,10,20][g.mult]||0):0;
 g.mult=1+[5,10,20,30].filter(n=>g.chain>=n).length;
 g.preciseLast17=false;if(g.chain)g.lastPick=g.time
}
function ay(o,x){return 42+Math.min(465,Math.pow(Math.max(0,x-18)/Math.max(g.speed/g.pace26,320),2)*730)}
function sx(o){return o.x-g.scroll+(o.kind==='baby'?Math.sin(g.courseTime26*3+o.x)*27:0)}
// Only adjust when the visual cue appears. The course, collision bounds,
// movement, clock and medal thresholds must be identical for everyone.
function signalTiming23(miss){
 if(mode!=='cup')return;
 if(miss==='late')g.lateCues23=Math.min(2,(g.lateCues23||0)+1);
 else if(miss==='early')g.lateCues23=0
}
function hit(x){
 if(g.hit||g.boost&&g.runner===cast[3])return;
 g.super=false;
 g.miss23=g.manualJump23&&g.jumps?(g.v<0?'early':'late'):'';
 if(mode==='cup'&&g.lateCues23===2&&!g.jumps&&g.time-(g.land8??-1)<.15)g.miss23='early';
 signalTiming23(g.miss23);
 g.manualJump23=false;g.shortBuffer23=false;
 g.line29=0;g.glint29=null;g.lastImpact9=g.obstacle9;g.hurt=true;g.buffer=0;g.shortHop=false;g.lastCleanJump=false;g.hits++;g.stumble17=(mode==='cup'?.95:mode==='run'?.46:0)/g.pace26;g.impact19=g.time;g.flow17=0;dropChain(true);if(g.frenzy){g.frenzy=0;scoreMusic()}if(mode!=='step'&&!g.nonRanked)g.hp--;g.hit=(g.assisted?3.5:2.05-.58*pressure9(g.m))/g.pace26;g.flash=reduced?0:.12;g.shake=reduced?0:.12;g.v=325;g.jumps=1;g.buffer=0;g.shortHop=false;
 burst(x,30,13,'#ffd68a',168);voice('hit');hud();
 if(g.hp<=0){$('fork').hidden=true;clearInterval(mixTimer);
  if(mode==='cup'){restartGate();return}
  state='fall';$('dash').hidden=true;g.fall=.48;music.pause()
 }
}
function restartGate(){
 let c=g.check;
 Object.assign(g,c,{hp:3,scroll:c.chapter*3200,m:c.chapter*100,items:[],fx:[],built:c.chapter-1,zone:route(c.chapter),prev:route(c.chapter),wait:1.1,v:0,jumps:0,y:0,follow:0,hurt:false,set:0,boost:0,charge:0,slip:0,entry:c.coins});
 g.manualJump23=false;g.shortBuffer23=false;g.trace=g.trace?.filter(a=>a[1]<g.m);g.nextTrace=g.time;g.buffer=0;g.queued=false;g.padFlight20=false;g.stumble17=0;g.hit=1.25;g.super=false;g.shortHop=false;g.time+=5;g.ghostIndex=0;g.retries++;if(g.runner===cast[1])window.run7.blaze.ready(g);else if(cast.indexOf(g.runner)>=2)window.run7.friends.plant(g);g.finishCue17=false;g.finalGap17=null;g.chasing17=false;populate();scoreMusic();hud();toast(g.m+' m · 3 hearts · +5s',2)
}
// Check the interval travelled during this physics step, including fast frames.
function contactHeight10(x,r){
 const dx=Math.max(.001,g.dx9||0);
 if(x>r||x+dx< -r)return Infinity;
 const a=clamp((x+dx-r)/dx,0,1),b=clamp((x+dx+r)/dx,0,1);
 const before=Number.isFinite(g.before)?g.before:g.y;
 return Math.min(before+(g.y-before)*a,before+(g.y-before)*b)
}
function earnedFinish23(){
 if(g.settled24)return g.goalMet23;
 if(mode==='step')return count(g.steps23||0)>=2;
 return window.activePlay23?.()??true
}
function blockHazard36(o,x){
 if(!g.boost||g.runner!==cast[3])return false;
 // Two halves of a wide bale are one crossing. Mark the tail cleared
 // on impact so Guard cannot expire in the middle of the same obstacle.
 if(o.pair){
  const tail=g.items.find(q=>q.tail&&Math.abs(q.x-o.x-78)<.1);
  if(tail)tail.dead=true
 }
 window.markLine24?.();
 g.guards24=(g.guards24||0)+1;g.blocks23=(g.blocks23||0)+1;
 if(window.activePlay23?.()??true)p.blocks++;
 spark('Blocked!');sample(3,.93,'block');
 burst(x,35,16,'#ffcb51',220);effect(290,88,.1);return true
}
function events(o,x){
 if(['coin','carrot','light','baby','basket','star'].includes(o.kind)){
  const target=o.trail27!=null;
  let tongue=!target&&o.key27==null&&g.runner===cast[2]&&g.boost&&x>35&&x<305&&Math.abs(height(o)-g.y-49)<330;
  if(target?trailContact27(o,x):tongue||(g.frenzy&&['coin','star'].includes(o.kind)&&Math.abs(x)<76)||Math.abs(x-5)<(o.peak25?22:60)&&Math.abs(height(o)-g.y-49)<(o.kind==='light'?80:68)){
   if(tongue){g.catches24=(g.catches24||0)+1;g.snatches23=(g.snatches23||0)+1;if(window.activePlay23?.()??true)p.snags++;g.tongue={x,y:height(o),end:g.time+.14};effect(330,120,.095)}
   if(o.kind==='baby'){g.follow++;o.dead=true;bonus('Ducklings  '+g.follow+'/3');effect(650,1100,.12);charge(2)}
   else if(o.kind==='basket'||o.kind==='star'){
    o.dead=true;charge(3);g.score+=100;if(o.kind==='star'){if(window.activePlay23?.()??true)v.stars++;if(g.side!=null)g.sideLoot++}else bonus('Millard’s supplies  +100');
    burst(x,height(o),10,'#ffde34',170);
    if(target&&window.trailSound27)window.trailSound27(g.sideLoot===8?'perfect':'star',g.side,o.trail27);
    else effect(820,1680,.19)
   }else{collect(o);if(o.key27!=null)armTrail27(o)}
   streak(o)
  }
 }else if(o.kind==='gate'){
  if(x<150&&o.chosen&&!o.up){o.up=true;g.manualJump23=false;g.v=800;g.jumps=1}
  if(x<=0){o.dead=true;g.fork=null;if(o.chosen){cross(o.gate);return true}}
 }else if(o.kind==='apple'){
  if(x<=0&&x>=-Math.max(12,g.dx9||0)&&g.y>=112&&g.jumps)o.cleared=true;if(x< -45&&o.cleared&&!o.scored){o.scored=true;if(g.manualJump23)window.markLine24?.();g.score+=40;spark('Clean +40')}
  if(Math.abs(x)<FrogTrail14.radius(o)&&Math.abs(ay(o,x)-g.y-48)<69){o.dead=true;if(!blockHazard36(o,x)){const retries=g.retries;hit(x);burst(x,44,9,'#ee5a32',160);if(g.retries!==retries||state==='fall')return true}}
 }else if(o.kind==='rail'){
  if(Math.abs(x)<o.w*.5&&g.v<=0&&g.y<=o.h+1&&g.before>=o.h-1){
   if(!o.landed20&&g.jumps){
    plantRunner33();
    o.landed20=true;if(o.key27!=null&&g.jumps===1)armTrail27(o);g.rails20++;if(g.manualJump23)window.markLine24?.();g.land=.08;
    if(mode==='trial'&&mission===14)spark(g.rails20===1?'One rail to go!':'Rail landing!');
    voice('land')
   }
   g.y=o.h;g.jumps=0;g.v=0;g.shortHop=false;g.super=false;g.manualJump23=false;if(g.buffer>0)flushJump23()
  }
 }else if(o.kind==='puddle'){
  if(Math.abs(x)<86&&g.y<24){o.dead=true;g.slip=.79/g.pace26;burst(-28,12,13,'#985417',188);effect(235,77,.24);charge(2)}
 }else if(o.kind==='pad'){
  // At walking speed launch from the center of the pad. Bouncing on its
  // leading edge lands on the trailing lip of the pond in One Step.
  const trigger=g.side!=null?52:clamp((g.velocity||g.speed)/g.pace26*1.14-273,0,52);
  if(x<=trigger&&x> -52&&g.y<31&&g.v<=0){o.dead=true;g.manualJump23=false;g.pads++;if(window.activePlay23?.()??true)v.pads++;if((window.activePlay23?.()??true)&&g.runner===cast[2])p.pads++;if(g.side==null&&g.zone===2)trio('Lily pads');g.padFlight20=true;if(o.key27!=null)armTrail27(o);g.v=g.side===0?720:940;g.jumps=1;g.buffer=0;burst(0,12,14,'#93efff',170);effect(250,1100,.24)}
 }else if(o.kind==='pile'){
  if(Math.abs(x)<48&&g.y<42){o.dead=true;if(o.key27!=null)armTrail27(o);burst(2,28,24,'#ff9c30',225);burst(4,36,14,'#ee5621',194);charge(5);effect(570,220,.18,.065,'triangle');if(g.side==null&&g.zone===4)trio('Leaf piles')}
 }else if(o.kind==='ribbon'){
  // A course finish and an Adventure lap have different rules. Keep
  // the existing heart only on Ribbon Hill and the original Practice.
  if(o.finishRC&&!o.heartRC)return false;
  if(x<=0){o.dead=true;if(!o.finishRC&&earnedFinish23()){burst(12,105,35,'#ff5a3d',285);burst(12,105,26,'#ffda54',270);effect(400,1550,.38)}g.lap++;if(!pressure9(g.m)||!(o.x<g.chapter*3200?g.previousHurt9:g.hurt))g.hp=Math.min(3,g.hp+1);hud();if(mode==='run')bonus('Lap '+g.lap+' complete!')}
 }else if(['crate','pool','log','hay'].includes(o.kind)){
  x+=FrogTrail14.offset(o);
  const radius=FrogTrail14.radius(o),contact=contactHeight10(x,radius);
  const inRange=Number.isFinite(contact);
  if(x<=0&&inRange)o.cleared=true;
  if(inRange&&contact<o.h*.68){
   o.dead=true;
   if(!blockHazard36(o,x)){let deaths=g.retries;hit(x);if(g.retries!==deaths||state==='fall')return true}
  }
  clearance17(o,x,radius,contact);
 }
 return false
}
// Plant the leading paws equally on the road, on rails and past the finish.
function plantRunner33(){
 if(g.runner===cast[0])window.run7?.plant?.(g);
 else if(g.runner===cast[1])window.run7.blaze.plant(g)
 else window.run7?.friends?.plant(g)
}
function spark(s){
 const priority=/^(Perfect|Precision|Frenzy|Blocked)/.test(s);
 if(!priority&&g.sparkLife>.28&&g.priority18)return;
 g.priority18=priority;g.spark=s;g.sparkLife=priority?.86:.62
}
// Keep the same course clock in the timed race. Endless ramps in waves.
function pressure9(m){
 if(mode!=='run'||g.assisted||g.nonRanked||g.side!=null)return 0;
 const ramp=clamp((m-150)/1050,0,1);
 // Short release at the end of each 300 m phrase.
 const recovery=clamp((m%300-240)/60,0,1);
 return ramp*(1-.20*Math.sin(Math.PI*recovery)**2)
}
function chainWindow9(){return (4-1.6*pressure9(g.m))/g.pace26}
function runKind6Safe21(){return typeof runKind6!=='undefined'&&runKind6==='practice'}
function updateMotion(dt){
 g.pace26=paceAt26(g,mode);
 g.courseTime26+=dt*g.pace26;
 g.slip=Math.max(0,g.slip-dt);g.sparkLife-=dt;
 if(g.chain&&g.time-g.lastPick>chainWindow9())dropChain();
 if(g.frenzy>0){g.frenzy=Math.max(0,g.frenzy-dt);if(!g.frenzy){scoreMusic();spark('Frenzy +'+(g.score-(g.startGold17??g.score))+' pts')}}
 g.stumble17=Math.max(0,(g.stumble17||0)-dt);g.flow17=Math.max(0,(g.flow17||0)-dt);g.speed=mode==='step'?245:(335+Math.min(155,g.m*.19)+pressure9(g.m)*(30-24*Math.cos(g.m*Math.PI/100)))*(g.assisted&&mode!=='cup'?.82:1)*(g.zone===11?1.13:1)*(g.slip?.78:1)*(g.flow17?(mode==='run'?1.045:1.075):1)*(1-.32*g.stumble17);
 if(runKind6Safe21())g.speed*=.8+.2*clamp((g.m-33)/24,0,1);
 g.speed*=g.pace26;
 // A clean, centered takeoff carries momentum through the next pickup arc.
 if(mode==='run'&&g.side==null&&g.preciseLast17&&g.chain>=5)g.lastPick=Math.min(g.time,g.lastPick+Math.min(dt,g.grace22||0));
 g.grace22=Math.max(0,(g.grace22||0)-dt);
 let velocity=g.side!=null?g.trail27.speed*g.pace26:g.speed*(g.boost&&g.runner==='Blaze'?1.20:1),dx=velocity*dt;
 if(g.boost&&g.side==null)g.extra23=(g.extra23||0)+Math.max(0,velocity-g.speed)*dt/32;
 const old=g.runCycle;
 g.dx9=dx;g.velocity=velocity;g.scroll+=dx;g.runCycle+=dx/(g.runner===cast[3]?194:g.runner===cast[2]?228:153);
 if(g.runner===cast[1]){
  window.run7.blaze.advance(g,dx,dt,Math.floor(old)!==Math.floor(g.runCycle))
 }else if(!g.y){
  const crossed=Math.floor(old)!==Math.floor(g.runCycle);
  if(g.runner===cast[0]&&window.run7?.foot){
   window.run7.foot(g,old,crossed)
  }else if(cast.indexOf(g.runner)>=2){
   window.run7.friends.foot(g,cast.indexOf(g.runner),old,crossed)
  }else if(crossed)voice('foot')
 }
 if(g.side!=null){if(g.scroll>8000){cross(g.side,true);return 0}}
 else{
  g.m=Math.min(g.limit,g.scroll/32);
  if(mode==='run'&&!g.assisted&&Math.floor(g.m)>best&&(window.activePlay23?.()??true)){best=Math.floor(g.m);if(best%10===0)remember('frogBestV1',best)}
  if(g.m<g.limit&&Math.floor(g.m/100)>g.chapter)advance();
 }
 g.land=Math.max(0,(g.land||0)-dt);g.before=g.y;return dx
}

function populate(){
 while((g.built+1)*100<g.limit&&(g.built+1)*3200<g.scroll+W+550){
  const section=++g.built,lap=Math.floor(section/12),base=section*3200;
  const first=g.items.length,finish=g.limit*32;
  const item=(k,x,w,h)=>g.items.push({kind:k,x:x+base,w,h});
  const pick=(x,y,k='coin')=>g.items.push({x:x+base,y,kind:k});
  const row=(x,y=55,n=3)=>{for(let j=0;j<n;j++)pick(x+62*(j-(n-1)/2),y)};
  // Dimensions belong to the course, even when the picture fails to load.
  const obstacle=(k,x)=>{let w=k==='log'?101:k==='crate'?83:95;item(k,x,w,w*(k==='crate'?173/200:172/220))};
  // Leave the introduction and competitive courses fixed. Later Adventure
  // sections vary a single line between a low skim and a held jump. Pads,
  // pools and authored double-jump routes retain their authored heights.
  const arc=(x,y=213,n=2)=>{
   const optional=section>=3&&section%3!==2&&route(section)!==6&&mode==='run'&&!g.assisted&&y>=198&&y<=227&&x>=650&&x<=2360;
   const lane=optional?patternNoise20(section,x):.5;
   const high23=lane>.72;
   if(high23)y=272;else if(lane<.30)y=188;
   // Raise existing coin curves on selected gold routes. The middle
   // coin is above a quick hop but within reach of a centered held jump.
   // Paired logs share a low arc. Keep that forgiving landing route.
   const highArc25=!!(g.challenge24?.highArcs&&!g.practice25&&y<=230&&!g.items.at(-1)?.tail);
   if(highArc25){
    y=285;
    const obstacle=g.items.find(o=>o.x===base+x&&FrogTrail14.info[o.kind]?.type==='hazard');
    if(obstacle)obstacle.highArc25=n
   }
   const arc7={size:2*n+1,got:0,high23,highArc25};
   for(let j=-n;j<=n;j++){
    pick(x+j*(lap?80:65),y-(j/n)**2*(y>260?88:66));g.items.at(-1).arc7=arc7;
    if(highArc25&&!j)g.items.at(-1).peak25=true
   }
  };
  const spring=x=>{item('pad',x,132,49);item('pool',x+197,198,53);g.items.at(-1).bounce14=true;arc(x+(lap?280:208),348)};
  const phrase=phrase20(section),mix=mode==='run'?patternNoise20(section,4)<.5:section%2;
  let lane=10;
  const offset=()=>mode==='run'&&!g.assisted?Math.round((patternNoise20(section,lane++)-.5)*(phrase?90:60)):0;
  // A broad bale has two artwork pieces and a single graded crossing.
  // Centre the coin crown on their seam. Keep a quick tap viable at every pace.
  const wide=x=>{
   const walking=mode==='step'?245:(335+Math.min(155,section*19))*(g.assisted?.82:1);
   for(const d of [-39,39]){
    item('log',x+d,78,62);
    const half=g.items.at(-1);if(d<0)half.pair=true;else half.tail=true;
    FrogTrail14.shape(half,walking)
   }
  };
  const race=fullLine29();
  extra(section,base,item,pick,row,obstacle,arc,spring,phrase,wide);
  switch(route(section)){
   case 0:{
    if(lap)row(342,lap%2?55:220);
    // Repeated laps trade a low, easy line for an optional high arc.
    const high=lap>0&&lap%2===1;
    const a=lap?630+offset():920,b=lap?(phrase===1?1400:1700)+offset():1660,c=lap?2490+offset():2440;
    obstacle(lap?'crate':'hay',a);arc(a,high?295:202);
    if(race)wide(b);else obstacle(mix?'crate':'log',b);
    arc(b,high?205:215,1);
    if(mode==='run'&&section===0){
     pick(2110,54,'carrot');
     if(g.assisted){row(c,55,5);row(2930)}
     else{
      // A safe recovery lane or a complete upper arc before the fork.
      // Relocate three coins, preserving the eight-coin budget.
      row(c,55,3);arc(c,244,1);row(2930,55,2)
     }
    }else{row(b+385);obstacle('hay',c);arc(c,mode==='cup'?218:high?211:307);row(2930)}
    break
   }
   case 1:{
    const a=(phrase===1?495:655)+offset(),b=1590+offset(),c=race&&(!lap||!phrase)?2540:(phrase===2?2480:2300)+offset();
    if(race)wide(a);else obstacle('log',a);
    pick(a,208,'light');pick(a-95,144);pick(a+95,144);
    row(a+465);pick(race&&(!lap||!phrase)?b-130:b,59,'light');
    // On a later lap, choose the low firefly or a double-jump crown.
    if(lap&&phrase){arc(b,326,1);pick(b+222,162)}
    else if(race){obstacle('crate',b+291);arc(b+291,216,1);pick(b-240,54)}
    else row(b,299,4);
    obstacle('log',c);pick(c,310,'light');pick(c-137,197);pick(c+137,197);
    if(lap)row(b+(race&&!phrase?575:390),lap%2?55:212);break
   }
   case 2:
    if(mode==='trial'&&(mission===3||mission===12)){
     // Force a deliberate take-off, then an unobstructed low landing. Keep
     // the full bounce flight shorter than the gap even under Lightning Dash.
     const bale=section%2?410:475;
     obstacle('hay',bale);g.items.at(-1).pondBale20=true;arc(bale,214,1);
     spring(985);spring(1815);spring(2645)
    }else{
     // The last bounce leads straight to Hidden Pond. A short then long
     // landing interval favours touching down on the next pad.
     spring(490+offset());spring((race&&phrase!==2?1375:phrase===2?1540:1460)+offset());spring(2460+offset())
    }
    break;
   case 3:{
    const [first,a,middle,b,end]=gardenLine24();
    let x=(phrase===2?785:first)+offset();obstacle('crate',x);arc(x,210,1);
    for(let p of [a,b]){pick(p,305,'carrot');row(p,54,4)}
    if(race)wide(middle);else obstacle(mix?'log':'hay',middle);
    arc(middle,212,1);
    const last=phrase===1?2590:end;obstacle('crate',last);arc(last,215,1);break
   }
   case 4:{
    const fruit=orchardLine29(phrase);
    for(let x of (race?[460,1480,2350]:[450,1570,2710])){
     item('pile',x,140,84);
     // Show the intended lower lane when collecting leaves is the objective.
     if(mode==='trial'&&mission===11)row(x+97,52,3);
     else row(x,222,4)
    }
    for(const x of fruit)arc(x,217,1);
    if(race){
     // Run through leaves to charge, then leap over the harvesting crate.
     obstacle('crate',2920);arc(2920,212,1)
    }
    break
   }
   case 5:{
    let a=480+offset(),b=1190+offset();
    if(race)wide(a);else obstacle(mix?'log':'crate',a);
    arc(a);spring(b);
    let c=(race?2370:2200)+offset();obstacle(lap&&mix?'crate':'hay',c);arc(c,lap?296:227);row(2750,56,5);
    if(mode==='run')item('ribbon',3192,110,185);
    break
   }
  }
  if(finish<=base+3200){
   // Clip partial sections here and in the supplementary coin pass.
   // Enforce the boundary on data, before cues, collision and drawing.
   for(let i=g.items.length-1;i>=first;i--)if(g.items[i].x>=finish)g.items.splice(i,1);
   g.items.push({kind:'ribbon',x:finish,w:110,h:185,finishRC:true,heartRC:route(section)===5||g.practice25})
  }
 }
}

// Respect the short/held distinction even when a tap is released during the
// countdown or before a buffered landing. No delayed callbacks cross a pause.
function releaseJump(started){
 if(!g||state!=='run')return;
 const held=performance.now()-started;
 if(held<0||held>=165)return;
 if(g.trail27?.lift)return;
 const speed=g.side===1?435:650+55*clamp((held-75)/90,0,1);
 if(g.queued||g.buffer>0){g.shortBuffer23=speed;return}
 if(g.manualJump23&&g.jumps===1&&g.v>0&&!g.padFlight20&&g.impact19!==g.time)g.shortHop=speed
}
function flushJump23(){
 const cap=g.shortBuffer23;
 g.shortBuffer23=false;g.queued=false;g.buffer=0;jump(true);
 if(cap&&g.jumps===1&&g.manualJump23)g.shortHop=cap
}
function landingSoon23(){
 if(g.v>=0)return false;
 const gravity=g.side===5?1020:1420;
 const eta=y=>(g.v+Math.sqrt(g.v*g.v+2*gravity*Math.max(0,g.y-y)))/(gravity*g.pace26);
 const window29=g.side==null&&(fullLine29()||challengeLine29())?.105:.17;
 if(eta(0)<=window29)return true;
 // Count a descending contact with a rail as a landing too. Merely being
 // above the rail does not count if the runner will travel past it first.
 return g.items.some(o=>{if(o.dead||o.kind!=='rail'||o.h>g.y)return false;
  const t=eta(o.h);return t<=window29&&Math.abs(sx(o)-(g.velocity||g.speed)*t)<o.w/2
 })
}
function deliberate23(){
 if(mode==='step')g.steps23=(g.steps23||0)|(1<<g.chapter);
 if(window.activePlay23?.()??true)v.seen|=1<<g.zone
}
function frogLeap17(){
 // One charged leap uses the same button on the ground and in flight.
 // Clear any pending short tap or landing buffer before applying the impulse.
 if(g.runner!==cast[0]||!spendPower24())return;
 g.takeoff24=g.m;g.launchY20=g.y;g.manualJump23=true;g.padFlight20=false;
 g.shortHop=g.shortBuffer23=g.queued=false;g.buffer=0;g.first=false;
 g.jumps=3;g.v=910;g.super=true;jumpNeedsStep07=true;
 statusBar();voice('power');burst(0,g.y,15,'#b4f844',200);
 bonus('Frog Leap!');effect(400,1240,.2)
}
function jump(buffered=false,event){
 if(!buffered&&state==='run'&&!muted&&ac?.state!=='running')unlock();
 const pressed06=event&&phoneTiming06?.press(event);
 if(g?.transition)return;
 if(state!=='run')return;
 if(g.wait>0){
  if(g.wait>jumpWindow07()||g.queued)return;
  g.queued=true;g.shortBuffer23=false;
  phoneTiming06?.queue(pressed06);
  return true
 }

 if(buffered!==true)window.notePress24?.();
 if(g.jumps>=2){
  // Only queue an intentional press immediately before a predicted landing.
  if(g.buffer||!landingSoon23())return;
  g.buffer=.18;g.shortBuffer23=false;
  if(!buffered)phoneTiming06?.queue(pressed06);
  return true
 }
 // A press just after an impact is still a useful timing sample. An
 // unattended collision, a recovery bounce or a second tap cannot count twice.
 if((mode==='cup'||g.practice25)&&g.miss23===''&&g.time-(g.impact19??-1)<(g.practice25?.18:.12)){
  g.miss23='late';signalTiming23('late')
 }
 if(!g.jumps){
  // A deliberate takeoff owns the clearance. An extra tap in flight or
  // experiments after the bale cannot retroactively cancel that jump.
  if(g.practice25)g.practiceTakeoff25=g.calmPress25;
  g.descent25=1;
  if(g.side==null){
   const cue=FrogTrail14.cue(g,{mode});
   // A tap peaks at .45 course seconds. When an early press would
   // clip the far lip, soften only the descent on this first jump.
   // Use the same clearance rule with the visual coach turned off.
   if(cue?.type==='hazard'&&cue.action==='Jump'){
    const margin=(g.assisted||mode==='step'||cue.highArc25||g.lateCues23===2) ? .32 : .35;
    if(cue.leave>.45+margin)g.descent25=clamp((margin/(cue.leave-.45))**2,.19,1)
   }
  }
 }
 g.takeoff24=g.m;g.launchY20=g.y;g.padFlight20=false;g.manualJump23=true;g.inputs20++;deliberate23();g.jumps++;g.v=g.jumps===1?705:635;g.first=false;g.buffer=0;
 if(g.trail27)trailJump27();
 if(pressed06!=null)phoneTiming06.accept(pressed06);
 if(buffered)phoneTiming06?.flush();
 jumpNeedsStep07=paintDirty07=true;
 if(g.jumps===2&&g.runner==='Frog'){g.doubles24=(g.doubles24||0)+1;if(window.activePlay23?.()??true)p.leaps++}voice(g.jumps===1?'jump':'double');
 burst(0,g.y+8,6,'#fff0b3',85);
 if(buffered!==true&&gameTickRC&&frame)armDeadline06(18);
 return true
}
// Active particles never escape the current scene. A bounded pool caps
// overdraw on simultaneous frenzy, landing and pickup frames.
const particlePool20=[],scuffSlots06=new WeakSet();
function burst(x,y,n,color,speed,scuff=false){
 if(reduced)return;
 for(let i=0;i<n&&g.fx.length<108;i++){
  const a=particlePool20.pop()||{};
  if(scuff)scuffSlots06.add(a);else scuffSlots06.delete(a);
  a.x=x;a.y=y;a.vx=rand(-speed,speed);a.vy=rand(35,speed*1.4);
  a.t=a.life=rand(.22,.48);a.r=rand(3,9);a.color=color;g.fx.push(a)
 }
}
function trimParticles20(){
 let n=0;
 for(const particle of g.fx){
  if(particle.t>0)g.fx[n++]=particle;
  else if(particlePool20.length<108)particlePool20.push(particle)
 }
 g.fx.length=n
}
// A drifting star actually moves. Idle bobbing is paint only, so motion
// preferences, particle budgets and frame cadence cannot move a pickup.
function height(o){return o.trail27!=null?trailHeight27(g.trail27.targets[o.trail27]):o.y+(o.drift?45*Math.sin(g.time*2+o.x*.01):0)}
function displayHeight23(o){return height(o)+(reduced||o.trail27!=null||o.key27!=null?0:Math.sin(g.time*4+o.x*.02)*(o.kind==='light'?10:3))}
function charge(n){
 if(g.challenge24?.powers===false||g.boost||g.charge>=12)return;
 g.charge=Math.min(12,g.charge+n);
 if(g.charge===12)effect(420,1070,.2,.07,'triangle')
}
// Spend one full meter before awarding any ability or quest credit.
function spendPower24(){
 if(state!=='run'||!powerAllowed24()||g.transition||g.charge!==12||g.wait>0||g.boost)return false;
 unlock();g.charge=0;g.dashes++;deliberate23();paintDirty07=true;return true
}
function power(){
 if(state!=='run'||!powerAllowed24())return;
 if(g.runner===cast[0])return frogLeap17();
 if(!spendPower24())return;
 if(g.runner===cast[1]&&(window.activePlay23?.()??true))p.dashes++;
 // The sprint covers the same stretch in each comparison build.
 g.duration=[0,2.7/g.pace26,4.5,6][cast.indexOf(g.runner)];
 g.boost=g.duration;burst(12,50,22,'#fff466',260);
 g.snatches23=g.blocks23=0;g.extra23=0;
 voice('power');statusBar()
}
function bonus(msg){
 if(mode==='cup'&&g.m>=1100&&!/unlocked|ribbon/i.test(msg))return;
 if(g.unlocked&&$('toast').textContent==='Blaze unlocked!'&&g.message>0)return;
 toast(msg,1.25)
}
function trio(name){
 if(++g.set===3){if(g.zone===2&&name==='Lily pads'){g.trios24=(g.trios24||0)+1;if(window.activePlay23?.()??true)p.sets++}charge(4);bonus(name+'  3/3');ribbon();burst(5,97,15,'#ffea63',195);effect(700,1640,.28)}
}
function collect(o){
 if((g.manualJump23&&g.takeoff24>=2&&o.y>130)||(g.boost&&g.runner===cast[2]))window.markLine24?.();
 const frog=g.runner==='Frog';o.dead=true;
 if(o.kind==='coin'){
  g.coins++;charge(1);
  const paid=window.bank20?window.bank20(o):Boolean(++p.coins);
  if(frog&&paid)profile.paws++;
  voice('coin');
  if(o.arc7&&++o.arc7.got===o.arc7.size){
   g.arcs9=(g.arcs9||0)+1;g.score+=35;
   if(o.arc7.highArc25){
    g.highArcs25=(g.highArcs25||0)+1;
    spark('High arc +35 · '+g.highArcs25+'/'+g.challenge24.highArcs)
   }else spark('Full arc +35'+(g.arcs9>1?'  ·  '+g.arcs9+' arcs':''));
   effect(775,1200,.11,.028)
  }
 }else if(o.kind==='light'){
  g.lights++;if(window.activePlay23?.()??true){p.flies++;if(frog)profile.lights++;}charge(2);if(g.side==null&&g.zone===1)trio('Fireflies');effect(840,1950,.28,.08);
  if(g.side==null&&g.set<3)bonus('Fireflies  '+g.set+'/3')
 }else{
  g.carrots++;effect(515,1240,.26,.08,'triangle');
  if(g.hp<3){g.hp++;bonus('+1 heart restored')}else if(!powerAllowed24()){bonus('Full hearts')}else{const before=g.charge;charge(6);bonus(g.charge>before?'+'+(g.charge-before)+' power':g.boost?'Power active':'Power full')}if(g.side==null&&g.zone===3&&++g.set===2)ribbon()
 }
 if(frog)queue6()
 burst(o.x-g.scroll,o.y,o.kind==='coin'?6:17,o.kind==='light'?'#e9ff70':'#ffec66',155);hud()
}

function step(dt){
 if(g.transition&&!g.wait){travel(dt);return}
 if(g.wait>0){g.wait=Math.max(0,g.wait-dt);if(!g.wait)g.resume21=false;if(!g.wait&&g.queued)flushJump23();return}
 if(state==='fall'){if(!g.settled24)window.settle24?.();if(g.done){for(let p of g.fx){p.x+=p.vx*dt*.55;p.y+=p.vy*dt*.65;p.vy-=260*dt;p.t-=dt*.33}trimParticles20();
  // Only the character coasts past the ribbon. Distance, time, ghost,
  // pickups and the finish ledger are already final.
  if(!reduced){
   const ease=clamp((g.fall-.05)/(g.goalMet23?1:.28),0,1);
   const dx=Math.min(385,g.velocity||g.speed)*dt*ease;
   g.coastRC=(g.coastRC||0)+dx;
   if(g.runner===cast[1])window.run7.blaze.advance(g,dx,dt,false,true);
   g.runCycle+=dx/(g.runner===cast[3]?194:g.runner===cast[2]?228:153);
   if(cast.indexOf(g.runner)>=2)window.run7.friends.coast(g,cast.indexOf(g.runner),dt);
   if(g.y>0){
    g.v-=1420*dt*g.pace26;g.y=Math.max(0,g.y+g.v*dt*g.pace26);
    if(!g.y){plantRunner33();g.v=0;g.jumps=0;g.super=false;g.land=.08}
   }
   if(cast.indexOf(g.runner)>=2)window.run7.friends.flight(g,dt);
   g.land=Math.max(0,g.land-dt)
  }
 }
 g.fall-=dt;if(g.fall<=0)end();return}
 g.time+=dt;if((profile.ribbons===63||g.frenzy>0||g.chain>=20||g.flow17)&&(g.gold=(g.gold||0)-dt)<=0){burst(-50,g.y+32,2,'#ffdf28',72);g.gold=g.frenzy?.045:g.flow17?.065:.12}g.hit=Math.max(0,g.hit-dt);g.shake=Math.max(0,g.shake-dt);g.flash=Math.max(0,g.flash-dt);
 if(g.message>0&&(g.message-=dt)<=0){g.message=0;$('toast').hidden=true}
 if(g.boost>0){
  g.boost=Math.max(0,g.boost-dt);
  if(!g.boost){
   // Guard ends with its ring. A sprint or catch never grants immunity.
   const extra=Math.floor(g.extra23||0);
   if(g.runner===cast[2]&&g.snatches23)spark(g.snatches23+(g.snatches23===1?' catch':' catches'));
   else if(g.blocks23)spark(g.blocks23+(g.blocks23===1?' block':' blocks'));
   else if(extra>0&&g.runner==='Blaze')spark('Sprint +'+extra+' m')
  }
 }
 let dx=updateMotion(dt);if(!dx)return;if(!muted&&g.hit>0&&g.hit<.35)score37.volume=Math.min(v.volume*.005,score37.volume+.002);
 if($('distance').textContent!==Math.floor(g.m)+' m')$('distance').textContent=Math.floor(g.m)+' m';
 if(g.shortHop){
  if(g.jumps===1&&g.v>0&&!g.padFlight20&&!g.trail27?.lift){
   const cap=g.shortHop===true?650:g.shortHop;
   const travel=Math.max(0,g.y-(g.launchY20||0));
   g.v=travel?Math.min(g.v,Math.sqrt(Math.max(0,cap*cap-(g.side===5?2040:2840)*travel))):Math.min(g.v,cap)
  }
  g.shortHop=false
 }
 const descent=g.jumps===1&&g.manualJump23&&g.v<=0?g.descent25||1:1;
 // Accelerate the arc with the ground. The second-order position
 // correction keeps the 10 ms authored trajectory independent of pace.
 const flight=dt*g.pace26;
 const acceleration=(g.side===5?1020:1420)*descent;
 g.v-=acceleration*flight;
 g.y+=g.v*flight+.5*acceleration*flight*(flight-dt);const top=g.super?353:325;if(g.y>top){g.y=top;g.v=Math.min(0,g.v)}
 if(g.y<=0){
  if(g.jumps){
   const k=cast.indexOf(g.runner),water=g.zone===2||g.zone===6;
   g.land8=g.time;plantRunner33();voice('land');g.lastCleanJump=false;
   const dust=water?'#c7efff':g.zone===7?'#a26335':g.zone===4?'#f6ae42':'#ffe2a0';
   burst(-15,5,[9,6,11,13][k],dust,[107,153,132,84][k]);
   g.land=[.115,.085,.165,.14][k]||.11
  }
  if(g.trail27)g.trail27.lift=false;
  g.y=0;g.v=0;g.padFlight20=false;g.shortHop=false;g.super=false;g.jumps=0;g.manualJump23=false;if(g.buffer>0)flushJump23();
  // Keep the old particle slots and random draws on the course clock.
  // Only the visible scuff follows the rephased foot, below.
  const paw=g.runner===cast[0],hop=g.runner===cast[2],shell=g.runner===cast[3];
  const scuff=g.runCycle-(paw?.204:hop?.81:shell?.04:.07);
  const push=Math.floor(scuff)!==Math.floor(scuff-dx/(shell?194:hop?228:153));
  if(push&&!reduced&&!g.y){burst(paw?-69:shell?-37:hop?-33:20,paw?20:6,2,[2,6].includes(g.zone)?'#c2f1ff':'#ffedbd',61,!!window.run7?.dust)}
 }
 g.buffer=Math.max(0,g.buffer-dt);if(g.side==null)populate();
 for(let o of g.items){if(o.dead)continue;let x=sx(o);if(x>W+150||x< -300)continue;g.obstacle9=o.kind;if(events(o,x))break}
 if(cast.indexOf(g.runner)>=2)window.run7?.friends?.flight(g,dt);
 if(state!=='run'){if(state==='fall')window.settle24?.();return}
 // Resolve the last swept contact before closing the final section. No more
 // input, animation frames or page events are required to earn the result.
 if(g.side==null&&g.m>=g.limit){
  if(Math.floor(g.m/100)>g.chapter)advance();
  else if(mode==='trial')g.visited24=(g.visited24||0)|(1<<g.zone);
  g.scroll=g.limit*32;
  $('place').textContent='Finish · '+preciseTime17(g.time);
  $('raceLine').firstElementChild.style.width='100%';
  // A perfect last jump can still miss the challenge goal.
  g.sparkLife=0;
  $('feedback6').hidden=true;
  hud();$('tip').hidden=$('toast').hidden=true;
  g.done=true;state='fall';$('fork').hidden=$('dash').hidden=$('hold').hidden=true;
  window.settle24?.();
  $('points').dataset.heat='';
  $('points').textContent=mode==='trial'?challengeStats26():g.score+' pts';
  // Crossing the line is still visible when the medal goal was missed.
  const cheer=earnedFinish23();g.fall=reduced?.25:cheer?1.05:.6;
  if(cheer){burst(10,117,50,'#fbb83d',365);effect(400,1550,.38)}
  return
 }
 let live20=0;for(const o of g.items)if(!o.dead&&o.x-g.scroll>-px-120)g.items[live20++]=o;g.items.length=live20;
 for(let p of g.fx){p.x+=p.vx*dt-dx*.67;p.y+=p.vy*dt;p.vy-=445*dt;p.t-=dt}
 trimParticles20();
 if(mode==='cup'&&g.m>=1100&&!g.finishCue17){
  g.finishCue17=true;$('toast').hidden=true;g.message=0;burst(-15,45,8,'#ffd468',110);effect(300,720,.23,.065);pulse(15)
 }
 // Keep the countdown in sync even at sprint speed between HUD ticks.
 const lastMeter=mode==='trial'&&g.limit-g.m<=15&&Math.floor((g.scroll-dx)/32)!==Math.floor(g.m);
 if(lastMeter||g.time>=(g.nextHud||0)){g.nextHud=g.time+.05;statusBar()}
}
function hasArt23(key){return art[key]?.naturalWidth>2&&art[key].naturalHeight>2}
// Keep every interactive footprint visible if the browser decoded the 2px
// placeholder. These silhouettes use the same bounds as their painted sprites.
function rescueArt23(k,x,y,w,h){
 if((k==='hay'||k==='apple'||k==='crate'||k==='log')&&window.drawHazard14){
  window.drawHazard14(ctx,k,x,y,w,h);return
 }
 ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);
 ctx.lineWidth=4;ctx.strokeStyle='#533416';ctx.fillStyle='#cc842d';
 const oval=(x,y,w,h)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();ctx.stroke()};
 if(k==='pool'||k==='pad'||k==='puddle'){
  const water=k==='pool',pad=k==='pad';
  ctx.fillStyle=water?'#3186aa':pad?'#80b944':'#865232';
  ctx.strokeStyle=water?'#174c69':pad?'#39632d':'#533416';
  oval(0,-50,48,40);ctx.strokeStyle=water?'#c7f4ff':pad?'#eafa96':'#df9d6b';
  ctx.beginPath();ctx.moveTo(-27,-54);ctx.quadraticCurveTo(-12,-34,6,-56);
  ctx.quadraticCurveTo(15,-65,25,-52);ctx.stroke()
 }else if(k==='rail'||k==='post'){
  ctx.fillStyle='#a5662a';ctx.fillRect(-50,-100,100,100);ctx.strokeRect(-48,-98,96,96)
 }else if(k==='pile'){
  for(let j=0;j<6;j++){ctx.fillStyle=['#a63516','#ef8428','#eebf3b'][j%3];oval((j%3-1)*28,-23-(j>2?1:0)*(j===4?43:23),20,20)}
 }else if(k==='baby'){
  ctx.fillStyle='#ffe274';oval(-6,-32,38,26);oval(17,-64,23,23);
  ctx.fillStyle='#ec7228';ctx.fillRect(35,-63,14,9);ctx.fillStyle='#39220f';ctx.fillRect(24,-73,6,7)
 }else if(k==='carrot'){
  ctx.fillStyle='#ea7b25';ctx.beginPath();ctx.moveTo(-33,-6);ctx.lineTo(-5,-76);
  ctx.lineTo(34,-45);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#81a445';oval(31,-73,14,19)
 }else{
  ctx.fillStyle='#e2a143';ctx.fillRect(-48,-84,96,78);ctx.strokeRect(-48,-84,96,78);
  ctx.fillStyle='#825226';ctx.fillRect(-29,-84,6,78);ctx.fillRect(21,-84,6,78)
 }
 ctx.restore()
}
function finishLine8(x,final=false){
 const high=final?147:90,broken=final&&g.done;
 ctx.save();ctx.translate(x,ground);
 const sway=reduced?0:3*Math.sin(g.time*5);
 // The finish is safe to run through. No decorative bales in the lane.
 for(const d of [-88,88]){
  shadow(d,0,30);
  ctx.fillStyle='#693c24';ctx.fillRect(d-5,-high,10,high);
  ctx.fillStyle='#da9e56';ctx.fillRect(d-3,-high,4,high);
  ctx.fillStyle='#74512b';ctx.fillRect(d-9,-7,18,7);
  if(final){
   ctx.save();ctx.translate(d,-high);ctx.scale(Math.sign(d),1);
   ctx.fillStyle='#b94126';ctx.strokeStyle='#7e321f';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(50,4+sway);ctx.lineTo(37,17+sway);ctx.lineTo(50,30+sway);ctx.lineTo(0,29);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#ffedbd';ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);ctx.fill();
   ctx.fillRect(8,5,7,7);ctx.fillRect(15,12,7,7);ctx.fillRect(8,19,7,7);
   ctx.fillRect(22,5,7,7);ctx.fillRect(22,19,7,7);ctx.restore()
  }
 }
 const ribbon=y=>{
  ctx.beginPath();
  if(!broken){ctx.moveTo(-88,y);ctx.quadraticCurveTo(0,y+17+sway,88,y)}
  else{
   // Two tails stay tied to their posts and settle under gravity.
   const drop=reduced?1:clamp((g.coastRC||0)/78,0,1);
   for(const side of [-1,1]){
    ctx.moveTo(side*88,y);
    ctx.quadraticCurveTo(side*(48+47*drop),y+9,side*(8+74*drop),y+11+68*drop)
   }
  }
  ctx.stroke()
 };
 const y=final?-91:24-high;
 ctx.strokeStyle='#8d281a';ctx.lineWidth=15;ribbon(y);
 ctx.strokeStyle='#e54135';ctx.lineWidth=10;ribbon(y);
 ctx.strokeStyle='#ffeac0';ctx.lineWidth=2;ribbon(y-4);
 // Two small sprays of paper streamers rise from the pennants on a win.
 // The finish clock still advances after the race clock has stopped.
 if(broken&&g.goalMet23&&!reduced){
  const t=1.05-g.fall;
  ctx.save();
  for(let i=0;i<24;i++){
   const age=t-(i%4)*.034;
   if(age<=0)continue;
   const side=i%2?1:-1;
   const x=side*88+(i*73%335-91)*age;
   const y=-high-(135+(i*61%239))*age+292*age*age;
   if(y>0)continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(i+age*(8+i%6));
   ctx.globalAlpha=clamp((1.05-t)/.30,0,1);
   ctx.fillStyle=['#fff5b6','#e94229','#ffbd26','#4b9262','#fffbee'][i%5];
   ctx.fillRect(-7,-2.5,14,5*Math.cos(age*9+i));ctx.restore()
  }
  ctx.restore()
 }
 ctx.restore()
}
function shadow(x,y,w,alpha=.26){
 ctx.save();ctx.translate(x,y);ctx.scale(w,w*.19);let grad=ctx.createRadialGradient(0,0,.1,0,0,1);grad.addColorStop(0,'rgba(86,35,4,'+alpha+')');grad.addColorStop(1,'rgba(86,35,4,0)');ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function picture(key,x,y,w,h=w){
 const im=art[key];if(!hasArt23(key)){
  if(['apple','basket','baby','post'].includes(key))rescueArt23(key,x,y,w,h);
  return
 }
 const sc=Math.min(w/im.naturalWidth,h/im.naturalHeight);
 ctx.drawImage(im,x-im.naturalWidth*sc/2,y-im.naturalHeight*sc,im.naturalWidth*sc,im.naturalHeight*sc)
}
function label(msg,x,y,col='#fffadb',size=24){
 ctx.save();ctx.font='bold '+size+'px Farm,sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#65350d';ctx.lineWidth=5;ctx.strokeText(msg,x,y);ctx.fillStyle=col;ctx.fillText(msg,x,y);ctx.restore()
}
function star(x,y,r,c){
 ctx.beginPath();for(let k=0;k<10;k++){let a=k*Math.PI/5,u=k%2?r*.52:r;ctx.lineTo(x+u*Math.sin(a),y-u*Math.cos(a))}
 ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#be6706';ctx.stroke()
}
// Draw the interactive layer in course coordinates, through the same object
// list the contact tests use. Decorative motion stops in reduced motion mode.
function trailGlow27(x,y,r,inner){
 const halo=ctx.createRadialGradient(x,y,2,x,y,r);
 halo.addColorStop(0,inner);halo.addColorStop(1,inner.slice(0,7)+'00');
 ctx.fillStyle=halo;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function trailOval27(x,y,w,h,a,fill,line,width=2){
 ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,Math.PI*2);
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
}
function trailRing27(q){
 // The two rings differ in size, colour and leaf count. The arrows on the
 // tall hoop point up, even if low/high colours look alike.
 const small=q.low,r=small?49:60,stem=small?'#556815':'#783037',gold=small?'#dfff7a':'#ffb256';
 trailOval27(0,0,r,r,0,'#47280a45',stem,13);
 trailOval27(0,0,r,r,0,null,gold,7);
 trailOval27(0,0,r-3,r-3,0,null,'#fff5b1',2.5);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  for(let j=0;j<(small?1:2);j++){
   const a=.44+j*.36,c=Math.cos(a)*r,d=Math.sin(a)*r;
   trailOval27(c+6,d-4,8,17,.53,'#add93a','#425d1e',3);
   trailOval27(c+3,d,3,9,.53,'#e1f665')
  }
  if(!small){
   ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(0,-r-19);ctx.lineTo(13,-r-5);ctx.lineWidth=11;ctx.strokeStyle=stem;ctx.stroke();
   ctx.lineWidth=6;ctx.strokeStyle='#ffe696';ctx.stroke()
  }
  ctx.restore()
 }
 trailOval27(0,r,9,8,0,gold,stem,3);
 trailOval27(-2,r-3,4,3,0,'#fffbd9')
}
function trailStar27(o,x){
 const t=g.trail27,q=t.targets[o.trail27],dim=t.id===4&&!q.armed;
 if(t.missed&1<<q.i)return;
 const y=ground-trailHeight27(q),time=reduced?0:g.time;
 ctx.save();ctx.translate(x,y);
 if(t.id===1)trailRing27(q);
 if(t.id===4&&q.armed){
  for(let j=0;j<7;j++){
   const angle=time*1.6+j*Math.PI*2/7;
   trailOval27(42*Math.cos(angle),42*Math.sin(angle),3,3,0,'#fff896')
  }
 }
 if(t.id===5){
  // Anchor the constellation at the coin centres so the orbit can be read.
  ctx.beginPath();
  for(const dx of [-180,-90,0,90,180]){
   const dy=dx?trailHeight27(q)-q.y+(q.y>300?109:84)*(dx/180)**2:0;
   ctx.lineTo(dx,dy)
  }
  ctx.lineWidth=3;ctx.strokeStyle='#d5efff9a';ctx.stroke();
  trailOval27(0,0,59,19,-.43,null,'#a8dcffb5',3);
  const a=time*2+q.i;
  trailOval27(Math.cos(a)*54+Math.sin(a)*8,-Math.cos(a)*25+Math.sin(a)*17,6,6,0,'#ceffff','#588ecf')
 }
 const pulse=reduced?1:1+.045*Math.sin(time*4+q.x);
 ctx.scale(pulse,pulse);ctx.lineJoin='round';
 trailGlow27(0,0,dim?54:69,dim?'#9ad6fc90':'#ffdd34d5');
 const fill=ctx.createLinearGradient(0,-21,0,23);
 fill.addColorStop(0,dim?'#80bbce':'#fffedd');
 fill.addColorStop(.43,dim?'#35768a':'#ffed50');fill.addColorStop(1,dim?'#18465e':'#ff9810');
 star(0,0,29,fill);ctx.strokeStyle=dim?'#153455':'#934000';ctx.lineWidth=6;ctx.stroke();
 ctx.strokeStyle=dim?'#b6f4fc':'#fff6a3';ctx.lineWidth=2.5;ctx.stroke();
 if(!dim)trailOval27(-3,-9,3.7,8,.46,'#fffce6');
 ctx.restore()
}
function trailFirefly27(o,x){
 const q=g.trail27.targets[o.key27],y=ground-o.y,tx=px+q.x-g.scroll,ty=ground-q.y;
 const time=reduced?0:g.time;
 ctx.save();ctx.translate(x,y);
 const n=Math.round((tx-x)/30);
 for(let j=1;j<n;j++){
  const u=j/n;
  trailOval27((tx-x)*u,(ty-y)*u-24*Math.sin(u*Math.PI),3,3,0,'#fffb97cc')
 }
 trailGlow27(0,0,79,'#efff69e5');
 for(const side of [-1,1]){
  const f=Math.cos(time*16);
  trailOval27(side*17,-16+4*f,9,18,side*(.97+f*.18),'#d5fff2db','#256a71',2.5)
 }
 trailOval27(0,-13,11,10,0,'#393226','#292b39');
 trailOval27(0,4,18,17,0,'#fffb41','#96520b',3);
 trailOval27(-3,0,10,9,0,'#ffffcc');ctx.restore()
}
function trailSpring27(o,x){
 const time=reduced?0:g.time,water=o.kind==='pad';
 ctx.save();ctx.translate(x,ground);
 if(water){
  trailOval27(0,-1,97,16,0,'#27aece9f','#baf9ff',3);
  for(let i=0;i<5;i++){
   const dy=(time*.68+i/5)%1;
   trailOval27(Math.cos(i*2.2)*49,-27-dy*76,5,6,0,'#90ecfecc','#fff')
  }
 }else{
  ctx.lineCap='round';
  for(let i=0;i<3;i++){
   const dx=20*i-15,dy=-22*i;
   ctx.beginPath();ctx.moveTo(dx-25,dy-40);ctx.bezierCurveTo(dx+93,dy-71,dx+17,dy-127,dx+123,dy-146);
   ctx.strokeStyle='#fff5b99c';ctx.lineWidth=3;ctx.stroke()
  }
  for(let i=0;i<5;i++){
   const n=(time*.63+i*.2)%1;
   const dx=109*n+Math.cos(i*2.2+n*7)*36,dy=-38-n*137;
   const angle=3*n+i*1.8;
   trailOval27(dx,dy,6,12,angle,i%2?'#ed5816':'#ffc12e','#993611');
   trailOval27(dx,dy,1,10,angle,'#ffe99c')
  }
 }
 ctx.restore()
}
function trailBunting27(o,x,y){
 const w=(o.w-38)/5;
 ctx.save();ctx.translate(x-o.w/2+19,y+18);ctx.lineJoin='round';
 for(let i=0;i<5;i++){
  const u=w*(i+.5),d=i%2?25:34;
  ctx.beginPath();ctx.moveTo(u-w*.39,0);ctx.lineTo(u,d);ctx.lineTo(u+w*.39,0);ctx.closePath();
  ctx.fillStyle=o.landed20?'#e4ef7b':i%2?'#f4ac23':'#b63f21';ctx.fill();
  ctx.strokeStyle='#763f1d';ctx.lineWidth=2;ctx.stroke();
  trailOval27(u,9,3,3,0,'#fff6a2')
 }
 ctx.restore()
}
// The orange track and the square bale share a midtone. Follow the edges
// of the painted bale with two bindings so even a small silhouette reads.
function baleTwine37(x,y,w,h){
 ctx.save();ctx.translate(x-w*.5,y);ctx.scale(w/100,h/100);
 ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(2,22);ctx.lineTo(29,2);ctx.lineTo(92,9);ctx.lineTo(98,14);
 ctx.lineTo(97,73);ctx.lineTo(71,98);ctx.lineTo(4,89);ctx.closePath();
 ctx.strokeStyle='#733a13d9';ctx.lineWidth=3;ctx.stroke();
 ctx.beginPath();ctx.moveTo(4,23);ctx.lineTo(72,31);ctx.lineTo(95,13);
 ctx.strokeStyle='#ffe391b8';ctx.lineWidth=2.6;ctx.stroke();
 for(const u of [18,55]){
  const bend=u===18?-3:2,knot=46+u*.24;
  ctx.beginPath();ctx.moveTo(u,89+u*.12);
  ctx.quadraticCurveTo(u+2*bend,52,u,22+u*.12);ctx.lineTo(u+24,4+u*.075);
  ctx.strokeStyle='#753914';ctx.lineWidth=4;ctx.stroke();
  ctx.strokeStyle='#efb75e';ctx.lineWidth=1.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(u+bend-6,knot+4);ctx.lineTo(u+bend,knot-1);ctx.lineTo(u+bend+4,knot+7);
  ctx.strokeStyle='#753914';ctx.lineWidth=2.5;ctx.stroke()
 }
 ctx.restore()
}
// Keep the water's dark lip and its reflections inside the original oval.
// Mud has one warm ripple. Water catches the sky on two broken crests.
function waterLip37(x,y,w,h){
 const t=reduced?0:g.time;
 ctx.save();ctx.translate(x,y+h*.5);ctx.lineCap='round';
 ctx.strokeStyle='#14505e';ctx.lineWidth=3.5;
 ctx.beginPath();ctx.ellipse(0,0,w*.49,h*.48,0,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='#d4fcff';ctx.lineWidth=3;
 ctx.beginPath();ctx.ellipse(0,0,w*.47,h*.435,0,.73,2.1);ctx.stroke();
 for(let j=0;j<2;j++){
  const dx=w*(j?.19:-.16),dy=h*(j?.175:-.196);
  ctx.strokeStyle=j?'#e5fffe':'#c2f3ff';
  ctx.beginPath();ctx.ellipse(dx,dy,w*(j?.084:.152)+3*Math.sin(t*3+j),5,0,j?3.46:.24,j?6.16:2.66);ctx.stroke()
 }
 ctx.restore()
}
function ornament(o,x){
 if(o.trail27!=null){trailStar27(o,x);return true}
 if(o.key27!=null){
  if(o.kind==='light'){trailFirefly27(o,x);return true}
  if(o.kind==='pad'||o.kind==='pile'){trailSpring27(o,x);return false}
 }
 const t=reduced?0:g.time,k=o.kind;
 if(k==='post'){picture('post',x,ground-36,42,72);label('•',x,ground-82,'#ffe6a2',18)}else if(k==='exit'){finishLine8(x);label('Home ›',x,ground-123,'#fff7dd',27)}
 else if(k==='friend'){
  let y=ground-52;shadow(x,y,51,.23);
  picture(o.art,x,y,94,82);
  if(o.z===9||o.z===10)label(o.z===9?'One step. Then another.':'Keep going!',x,y-98,'#fff8bb',20);
  if(o.z===2){shadow(x+74,y,24);picture(o.art,x+74,y-(reduced?0:Math.max(0,Math.sin(t*3))*40),48)}
 }else if(k==='rail'){
  const y=ground-o.h,spacing=(o.w-32)/4;
  for(let j=-2;j<=2;j++){
   shadow(x+j*spacing,ground+3,22,.4);
   if(hasArt23('post'))ctx.drawImage(art.post,x+j*spacing-8,y+13,16,Math.max(36,ground-y-10));
   else rescueArt23('post',x+j*spacing,ground,16,o.h-14)
  }
  if(o.key27!=null)trailBunting27(o,x,y);
  if(hasArt23('rail'))ctx.drawImage(art.rail,x-o.w/2,y,o.w,22);else rescueArt23('rail',x,y+22,o.w,22);
  ctx.save();
  ctx.fillStyle='#643a1c';ctx.fillRect(x-o.w/2,y+18,o.w,4);
  ctx.fillStyle=o.railGoal20?'#fff2a0':'#ffd787';ctx.fillRect(x-o.w/2,y,o.w,4);
  for(let j=-2;j<=2;j++){
   const u=x+j*spacing;
   ctx.fillStyle='#603920';ctx.beginPath();ctx.arc(u,y+11,3.5,0,7);ctx.fill();
   ctx.fillStyle='#ffdba1';ctx.fillRect(u-2,y+9,2.5,2)
  }
  // The runner can pass underneath. Shade only a real supported stance,
  // and clip the contact and short landing glint to the plank itself.
  if(g.y===o.h&&!g.jumps&&Math.abs(x-px)<=o.w/2&&!g.done){
   ctx.beginPath();ctx.rect(x-o.w/2,y,o.w,18);ctx.clip();
   shadow(px,y+2,72,.54);
   if(!reduced&&g.land>0){
    ctx.globalAlpha=Math.min(1,g.land/.08);
    ctx.fillStyle='#fffcd2';ctx.fillRect(px-65,y,130,5)
   }
  }
  ctx.restore()
 }else if(k==='gate'||k==='star'){
  let y=ground-displayHeight23(o);
  ctx.save();ctx.shadowColor='#ffe342';ctx.shadowBlur=17;
  if(k==='gate'){
   drawFork29(o,x,y);
   ctx.restore();return true
  }
  if(g.side===4){ctx.shadowColor='#faff65';ctx.shadowBlur=34}star(x,y,k==='gate'?30:21,k==='gate'?'#ffb516':'#fff786');ctx.restore()
 }else if(k==='flag'){
  ctx.fillStyle='#7a421d';ctx.fillRect(x,ground-159,7,159);ctx.fillStyle='#ee3825';ctx.fillRect(x+7,ground-155,74,38);label('SAVE',x+45,ground-130,'white',18)
 }else if(k==='apple'){
  let y=ground-ay(o,x-px);shadow(x,ground,43);picture(k,x,y+30,62);
  if(hasArt23(k)){
   const h=62*art[k].naturalHeight/art[k].naturalWidth;
   baleTwine37(x,y+30-h,62,h)
  }
  if(x>px+89&&x<px+520)label('↓',x,ground-40,'#ffeb74',31)
 }else if(k==='basket'||k==='baby'){
  picture(k,x,ground-displayHeight23(o)+31+(k==='baby'?Math.sin(t*12)*4:0),k==='baby'?70:82,68)
 }else if(k==='puddle'){
  if(hasArt23(k))picture(k,x,ground+6,222,62);else rescueArt23(k,x,ground+6,222,62);
  ctx.save();ctx.strokeStyle='#b17c4b';ctx.lineWidth=3;ctx.beginPath();
  ctx.ellipse(x,ground-25,106,29,0,.2,3);ctx.stroke();
  ctx.strokeStyle='#ffc78799';ctx.lineWidth=2;ctx.beginPath();
  ctx.ellipse(x+16,ground-12,22+6*Math.sin(t*4),5,.06,.15,4.65);ctx.stroke();ctx.restore()
 }
 else return false;
 return true
}
// The next landscape is introduced at the existing 100 m marker. The
// outlined arrow and fixed post keep it distinct from floating collectibles.
const sectionInk29=['#984522','#0e4d55','#156578','#33592e','#933311','#922334',
 '#15596a','#78452b','#5d3828','#27451e','#363468','#326031'];
function waypost29(x,y,id){
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#4b2d20';ctx.fillRect(-9,-220,18,212);
 ctx.fillStyle='#bb713b';ctx.fillRect(-5,-202,10,190);
 ctx.fillStyle='#f2b064';ctx.fillRect(-5,-202,3,190);
 ctx.fillStyle='#774629';ctx.fillRect(-5,-202,10,20);
 ctx.translate(0,-216);
 ctx.beginPath();ctx.moveTo(-116,-24);ctx.lineTo(98,-24);ctx.lineTo(124,0);
 ctx.lineTo(98,24);ctx.lineTo(-116,24);ctx.closePath();
 ctx.lineJoin='round';ctx.lineWidth=13;ctx.strokeStyle='#4a291b';ctx.stroke();
 ctx.lineWidth=6;ctx.strokeStyle='#ffd47c';ctx.stroke();
 ctx.fillStyle=sectionInk29[id];ctx.fill();
 for(const dx of [-104,97])seal29(dx,0,4,'#ffdd85','#593318',2);
 ctx.fillStyle='#fff6cd';ctx.font='bold 22px Farm,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(names[id],-4,1,181);
 picture(friends[id],0,-26,74);
 ctx.restore()
}
function layers(front){
 const t=reduced?0:g.time;
 ctx.save();
 if(!front){
  let pos=px+((g.chapter+1)*3200-g.scroll);
  if(g.side==null&&pos<W+180&&g.chapter*100+100<g.limit){
   const into=route(g.chapter+1);
   if([2,6].includes(into)){
    for(let j=-3;j<=3;j++){ctx.fillStyle='#82451d';ctx.fillRect(pos+j*42-20,ground+7,40,15);ctx.fillStyle='#ffc36e';ctx.fillRect(pos+j*42-20,ground+7,40,4)}
   }
   shadow(pos,ground-12,32,.26);
   if(!g.assisted&&!g.nonRanked&&mode!=='step')waypost29(pos,ground,into);
   else{
    ctx.fillStyle='#613f2a';ctx.fillRect(pos-7,ground-189,14,178);ctx.fillStyle='#b6773f';ctx.fillRect(pos-4,ground-189,6,176);
    ctx.fillStyle='#593c25';ctx.fillRect(pos-112,ground-207,224,43);
    ctx.fillStyle='#86552e';ctx.fillRect(pos-109,ground-204,218,36);
    label(names[into]+' ›',pos,ground-178,'#fff2ba',22);
    if([1,9].includes(into))picture('pond-frog-jump',pos,ground-205,74)
    if([0,3,7,8,11].includes(into))picture('hen',pos,ground-205,63)
   }
  }
 }else{
  for(let j=0;j<g.follow;j++)picture('baby',px-69-j*27,ground+3-Math.abs(Math.sin(t*10+j))*14,40)
  if(g.sparkLife>0&&!g.message&&(mode!=='cup'||g.m<1100||g.priority18&&g.m<1185)){
    const size=Math.min(g.priority18?24:21,W/(g.spark.length*.68+1));
    const margin=Math.min(W/2,10+size*g.spark.length*.33);
    const lift=reduced?0:((g.priority18?.86:.62)-g.sparkLife)*38;
    label(g.spark,Math.max(margin,Math.min(W-margin,px+15)),Math.max(H*.27,ground-g.y-145-lift),g.priority18?'#fff69c':'#fffbe6',size);
  }
  if(g.side!=null&&!g.transition)secretPainting27.tracker();
 }
 ctx.restore()
}

// The verge passes just below the camera. Its blades never enter the
// collision lane. Bake four small clumps once, independent of race RNG.
let grasses26;
function paintVerge26(){
 const space=H-ground;
 if(reduced||space<42)return;
 if(!grasses26){
  grasses26=Array.from({length:4},(_,k)=>{
   const im=document.createElement('canvas');im.width=272;im.height=128;
   const c=im.getContext('2d');if(!c)return null;
   c.translate(136,128);c.scale(2,2);
   const hues=k%2?['#664124','#9c561f','#cb7a22','#f2a632','#ffd974']:['#624b1e','#7d641b','#a79524','#e6ba36','#ffe28f'];
   for(let j=0;j<3;j++){
    for(let i=0;i<14;i++){
     const a=(i*7.91+k*12.07+j*2.39),x=i*6-39+j*2;
     const tip=x+17*Math.cos(a)+x*.27;
     const y=-(1.12-Math.abs(x)*.012)*(38+16*Math.sin(a)-j*9);
     const w=3.8+.95*Math.sin(a*2);
     c.fillStyle=hues[j+(i+k)%2];
     c.beginPath();c.moveTo(x-w,1);
     c.quadraticCurveTo(x-3,y*.64,tip,y);
     c.quadraticCurveTo(x+5,y*.52,x+w,1);c.fill();
     c.strokeStyle=hues[j+2];c.lineWidth=.95;
     c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+3,y*.63,tip,y);c.stroke()
    }
   }
   if(k===2||k===3)for(let j=0;j<3;j++){
    const x=(j-1)*18+3,y=[-40,-54,-36][j];
    c.strokeStyle='#946019';c.lineWidth=1.6;c.beginPath();c.moveTo(x-4,0);c.quadraticCurveTo(x+5,-23,x,y);c.stroke();
    c.fillStyle=k===2?'#fffade':'#ffcb54';c.beginPath();
    for(let i=0;i<5;i++){let a=i*1.257;c.moveTo(x,y);c.ellipse(x+4*Math.cos(a),y+4*Math.sin(a),4,2.3,a,0,7)}
    c.fill();c.fillStyle='#d9781b';c.beginPath();c.arc(x,y,2.6,0,7);c.fill()
   }
   return im
  })
 }
 ctx.save();
 const scale=clamp(space/163,.35,1.65);
 for(let layer=0;layer<2;layer++){
  const pos=g.scroll*(layer?1.36:1.12),gap=159+layer*83;
  for(let i=Math.floor((pos-220)/gap);i*gap<pos+W+220;i++){
   const seed=Math.imul(i+7561+layer*153,0x9e3779b1)>>>0;
   const x=i*gap-pos+(seed%107),im=grasses26[(seed>>>14)%4];
   const h=scale*((layer?56:32)+((seed>>>9)%21));
   if(!im||x< -h*1.1||x>W+h*1.1)continue;
   ctx.globalAlpha=layer?.94:.68;
   ctx.drawImage(im,x-h*1.0625,H-h+1,h*2.125,h)
  }
 }
 ctx.restore()
}

// A distance-locked puff starts precisely as the rear foot pushes off.
// Keep the contact flecks on top and let the softer dust fall behind.
function toePuff26(){
 if(reduced||g.y||g.wait||state!=='run'||g.transition||g.land>0)return;
 const k=cast.indexOf(g.runner),phase=k===1?window.run7.blaze.phase(g):k?window.run7.friends.phase(g):window.run7.phase(g);
 const d=phase-[.18,.12,.326,.04][k],u=(d-Math.floor(d))/.61;
 if(u>=1)return;
 const water=g.zone===2||g.zone===6;
 const strength=clamp(((g.velocity||g.speed)-200)/450,.18,1);
 ctx.save();ctx.translate(px-[65,49,49,60][k]-u*72,ground-4-u*17);
 for(let i=0;i<4;i++){
  const r=2.8+u*(13+i*2),s=i%2?-1:1;
  ctx.globalAlpha=(.39+strength*.3)*(1-u)*(1-i*.1);
  ctx.fillStyle=water?'#c6f6ff':g.zone===7?'#c48951':i%2?'#fee4aa':'#fff3c7';
  ctx.beginPath();ctx.ellipse(-u*i*11,s*u*i*4,r*1.24,r*.9,0,0,7);ctx.fill()
 }
 ctx.restore()
}

// A speed cue must never move the sprite or change the apparent gap to a bale.
// The wake lives behind the feet. The other strokes stay at the screen edge,
// beneath pickups in paint order, and fade out before the power ends.
function dashWake26(){
 if(reduced||!g.boost||g.wait||g.transition||g.done||g.runner!==cast[1])return;
 const age=g.duration-g.boost;
 const force=clamp(g.boost/.32,0,1),rush=clamp(1-age/.45,0,1);
 ctx.save();ctx.lineCap='round';
 const start=px-64,y=ground-g.y;
 for(let j=0;j<5;j++){
  const t=(g.scroll/(154+11*j)+j*.31)%1,h=y-18-j*13;
  const x=start-8-40*t,len=51+(j%3)*23+rush*24;
  ctx.strokeStyle=j%2?'#fff8d4':j===2?'#abefff':'#ffd352';
  ctx.globalAlpha=force*(.42+.47*Math.sin(t*Math.PI));
  ctx.lineWidth=2.4+j%3;
  ctx.beginPath();ctx.moveTo(x,h);ctx.quadraticCurveTo(x-len*.5,h+6*Math.sin(t*6+j),x-len,h-5);ctx.stroke()
 }
 for(let j=0;j<6;j++){
  const t=(g.scroll/(224+21*j)+j*.33)%1,dir=j%2?1:-1;
  const y=ground*(.30+j*.08),x=(dir===1?0:W)+dir*W*.15*(1-t);
  ctx.globalAlpha=force*(.32+.3*rush)*Math.sin(t*Math.PI);
  ctx.strokeStyle='#fff6c6';ctx.lineWidth=2+j%2;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-dir*(56+80*rush),y+3);ctx.stroke()
 }
 ctx.restore()
}

// Use the existing landing clock. A shallow ripple spreads at the ponds,
// while a low pair of tapered dust strokes settles behind the rear feet.
function touchdown37(){
 if(reduced||g.y||g.wait||g.transition||state!=='run'||g.land8==null)return;
 const age=g.time-g.land8,u=age/.22;
 if(u<0||u>=1)return;
 const water=g.zone===2||g.zone===6;
 ctx.save();ctx.translate(px-age*(g.velocity||g.speed),ground+3);
 ctx.globalAlpha=.87*(1-u);
 if(water){
  ctx.lineWidth=3.5;ctx.strokeStyle='#d4ffff';
  ctx.beginPath();ctx.ellipse(0,0,23+58*u,4+10*u,0,.05,Math.PI-.12);ctx.stroke()
 }else{
  ctx.fillStyle=g.zone===7?'#dfb077':'#ffe6aa';
  for(let i=0;i<2;i++){
   const x=-24-i*13-25*u,y=i*6;
   ctx.beginPath();ctx.moveTo(x+44,y+2);
   ctx.quadraticCurveTo(x+10,y+5,x-27-22*u,y-6-18*u);
   ctx.quadraticCurveTo(x+10,y-4,x+44,y+2);ctx.fill()
  }
 }
 ctx.restore()
}
// Frog's painted wake bends with his actual vertical speed. Stop at the
// takeoff surface and keep the whole effect behind the collision lane.
function leapWake37(){
 if(reduced||!g.super||g.wait||g.transition||state!=='run')return;
 const lift=Math.max(0,g.y-(g.launchY20||0));
 const rise=clamp(g.v/740,-1,1),length=clamp(lift/87,0,1);
 if(!length)return;
 ctx.save();ctx.translate(px-41,ground-g.y-45);ctx.globalAlpha=.8*length;
 for(let i=0;i<3;i++){
  const x=-(i===1?96:79)*length,y=(i-1)*15;
  const tail=Math.min(lift,64*rise+12)+y*1.35;
  ctx.fillStyle=i===1?'#fff4ac':'#a8fdd6';
  ctx.beginPath();ctx.moveTo(0,y-4);
  ctx.quadraticCurveTo(x*.61,y+26*rise-3,x,tail);
  ctx.quadraticCurveTo(x*.62,y+26*rise+6,0,y+4);ctx.fill()
 }
 ctx.restore()
}
// The outline lasts for the full Guard. Its bright rim tells how much
// protection remains without needing to glance away at a small meter.
function shellGuard37(){
 const f=reduced?1:clamp(g.boost/g.duration,0,1);
 ctx.save();ctx.lineCap='round';
 ctx.beginPath();ctx.ellipse(0,-51,89,61,0,0,Math.PI*2);
 ctx.fillStyle='#ffeb8630';ctx.fill();
 ctx.strokeStyle='#744426ab';ctx.lineWidth=8;ctx.stroke();
 ctx.strokeStyle='#ffd862';ctx.lineWidth=3;ctx.stroke();
 ctx.beginPath();ctx.ellipse(0,-51,89,61,0,-Math.PI/2,Math.PI*(2*f-.5));
 ctx.strokeStyle='#fffcbd';ctx.lineWidth=6;ctx.stroke();
 ctx.beginPath();ctx.ellipse(0,-51,79,52,0,3.65,4.32);
 ctx.strokeStyle='#fffbd6cf';ctx.lineWidth=3;ctx.stroke();
 ctx.restore()
}
// The secret-trail panoramas live in a separate 600-unit illustration space.
// Only the current scene is retained. The collision plane, object coordinates
// and random stream all belong to the race and must be left alone.
const secretPainting27=(()=>{
 let set=null,seed=0;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
 const choose=a=>a[Math.floor(rnd()*a.length)];
 function paintSheet(w,h,density,brush){
  const tex=document.createElement('canvas');
  tex.width=Math.ceil(w*density);tex.height=Math.ceil(h*density);
  const pen=tex.getContext('2d');if(!pen)return null;
  pen.scale(tex.width/w,tex.height/h);brush(pen);
  return tex
 }
 function wash(c,y,b,...colors){
  const v=c.createLinearGradient(0,y,0,b);
  colors.forEach((hex,i)=>v.addColorStop(i/(colors.length-1),hex));
  return v
 }
 function oval(c,x,y,a,b,fill,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);
  c.fillStyle=fill;c.fill()
 }
 function glow(c,x,y,r,hex){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,hex);g.addColorStop(1,hex.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function line(c,x,y,a,b,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function beam(c,x,y,w,drift,len,color){
  c.fillStyle=wash(c,y,y+len,color,color.slice(0,7)+'00');
  c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);
  c.lineTo(x+drift+1.35*w,y+len);c.lineTo(x+drift-.35*w,y+len);
  c.closePath();c.fill()
 }
 function plate(c,key,w,h){
  const im=hasArt23(key)?art[key]:art.track;
  const cut=Math.min(im.naturalHeight,im.naturalWidth*h/w*1.45);
  c.drawImage(im,0,im.naturalHeight-cut,im.naturalWidth,cut,0,0,w,h)
 }
 // Layer a little of the painted trail's grain into the hand-drawn shapes.
 function grain(c,w,h,a){
  if(!hasArt23('road'))return;
  c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=a;
  c.drawImage(art.road,0,55,art.road.naturalWidth,370,0,0,w,h);
  c.restore()
 }
 function reed(c,x,y,h,dark){
  c.save();c.translate(x,y);c.scale(h/100,h/100);
  const [low,high]=dark?['#0e4749','#408760']:['#356832','#a5bc54'];
  for(let j=0;j<11;j++){
   const tip=(rnd()-.5)*114,b=-47-rnd()*43+Math.abs(tip)*.5;
   c.fillStyle=wash(c,0,b,low,j%2?high:'#5b923a');
   c.beginPath();c.moveTo(-5,1);c.quadraticCurveTo(tip*.23,b*.72,tip,b);c.quadraticCurveTo(tip*.3,b*.59,5,1);c.fill()
  }
  c.lineCap='round';
  for(let i=0;i<3;i++){
   const a=(i-1)*.19,b=-68-rnd()*39;
   c.save();c.rotate(a);
   line(c,0,0,0,b-3,low,1.6);
   line(c,0,b+20,0,b+1,dark?'#663120':'#9a4321',6);
   line(c,-1.3,b+17,-1.3,b+1,'#f5af4566',2);
   c.restore()
  }
  c.restore()
 }
 function pond(c,w){
  plate(c,'pond',w,423);
  c.fillStyle=wash(c,0,392,'#187db894','#c2fcff27','#ffe4a71a');
  c.fillRect(0,0,w,406);
  glow(c,w*.62,227,182,'#ffffb88a');
  // Reflect the bank beneath the waterline in one pass. Ripples break up
  // the still reflection. Moving highlights are painted over them later.
  c.fillStyle=wash(c,394,600,'#b7ead1','#41bcc1','#177a92');c.fillRect(0,394,w,206);
  c.save();c.translate(0,395);c.scale(1,-.72);c.globalAlpha=.23;
  const unit=c.canvas.height/600;
  c.drawImage(c.canvas,0,123*unit,c.canvas.width,270*unit,-5,-270,w+9,270);
  c.restore();
  for(let i=0;i<w*.43;i++){
   const x=rnd()*w,y=395+rnd()*170;
   oval(c,x,y,2+rnd()*27,.35+rnd(),choose(['#93ecdd42','#fffff263','#0778983c']))
  }
  for(let j=0;j<3;j++){
   const x=w*(.07+j*.37);
   for(let i=0;i<9;i++){
    const a=x+rnd()*93,y=406+rnd()*13;
    oval(c,a,y+2,31,2,'#15454359');reed(c,a,y,25+rnd()*55,false)
   }
  }
  for(let i=0;i<13;i++){
   const x=rnd()*w,y=427+rnd()*44;
   oval(c,x,y+3,13,3,'#164c634f');oval(c,x,y,11,3.5,'#578939');
   oval(c,x-4,y-1,6,1,'#bdd67e');
   if(i%3===0)for(let j=-2;j<3;j++)oval(c,x+j*2,y-3,1.7,4.6,j%2?'#ffb4c4':'#ffe9f1',j*.58)
  }
  grain(c,w,510,.12)
 }
 function fungi(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  glow(c,0,-18,38,'#ffb15166');
  c.fillStyle=wash(c,-19,0,'#ffd292','#ffedc5','#ac6841');
  c.beginPath();c.moveTo(-3,-19);c.quadraticCurveTo(-1,-12,-7,-1);
  c.quadraticCurveTo(-2,3,6,0);c.lineTo(4,-18);c.fill();
  oval(c,0,-17,16,3,'#ffd78e');
  c.beginPath();c.moveTo(-17,-17);c.bezierCurveTo(-15,-36,8,-44,17,-17);
  c.quadraticCurveTo(0,-21,-17,-17);
  c.fillStyle=wash(c,-35,-16,'#f9ab39','#e54f1d','#98280c');c.fill();
  for(const [a,b] of [[-10,-24],[-3,-30],[3,-23],[8,-27]])oval(c,a,b,1.8,1.5,'#ffecd5');
  c.restore()
 }
 function root(c,x,y,width,depth,bark){
  c.save();c.translate(x,y);c.scale(width/95,depth/525);
  const grad=c.createLinearGradient(-48,0,52,0);
  grad.addColorStop(0,bark?'#331f18':'#1d3b30');grad.addColorStop(.52,bark?'#58402c':'#44623d');grad.addColorStop(1,bark?'#2a1f20':'#182e2a');
  c.fillStyle=grad;c.beginPath();c.moveTo(-110,0);
  c.bezierCurveTo(-126,260,17,342,-100,529);c.quadraticCurveTo(-59,538,0,515);
  c.quadraticCurveTo(108,538,114,515);c.bezierCurveTo(-15,480,22,376,49,233);
  c.quadraticCurveTo(57,129,128,0);c.closePath();c.fill();
  for(let i=0;i<15;i++){
   let a=(rnd()-.5)*71;
   c.strokeStyle=i%2?'#faba5b1c':'#16181142';c.lineWidth=1+rnd()*4;
   c.beginPath();c.moveTo(a*2,0);c.bezierCurveTo(a*1.1,215,a*.34,295,a*.55,387);
   c.quadraticCurveTo(a*.28,472,a*2,520);c.stroke()
  }
  c.restore()
 }
 function hollow(c,w){
  plate(c,'hollow',w,515);
  c.fillStyle=wash(c,0,524,'#073d33db','#33865144','#f7da823d','#32674177');c.fillRect(0,0,w,525);
  c.fillStyle='#173e2d';c.fillRect(0,507,w,92);
  for(let j=0;j<3;j++){
   const x=w*(.22+.31*j);glow(c,x,258,205,'#fff5b1b2');
   beam(c,x,104,55,-78,439,'#fffac78a')
  }
  const n=Math.max(2,Math.round(w/398)),gap=w/n;
  for(let j=0;j<=n;j++){
   const x=gap*j+12;
   root(c,x,0,92,505,true);
   // Forked roots arch over the windows of daylight.
   for(let d of [-1,1]){
    c.beginPath();c.moveTo(x-6,402);c.quadraticCurveTo(x+38*d,218,x+gap*.58*d,202);
    c.lineTo(x+gap*.6*d,0);c.lineTo(x,0);c.fillStyle=wash(c,0,360,'#1b291d','#563121','#392820');c.fill()
   }
  }
  // Knots and tree rings break up the shadow of the arching roots.
  for(let i=0;i<w/9;i++){
   const x=rnd()*w,sign=i%2?1:-1;
   c.strokeStyle=i%3?'#edb97e15':'#11070024';c.lineWidth=.7+rnd()*3;
   c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+8*sign,117,x-11*sign,167,x+12*sign,203);c.stroke()
  }
  for(let j=0;j<=n;j++)for(let i=0;i<4;i++){
   const x=gap*j+6;
   c.strokeStyle=i%2?'#e19f5f22':'#1b0d0736';c.lineWidth=1+rnd()*3;
   c.beginPath();c.ellipse(x,216,4+i*4,16+i*7,-.14,0,7);c.stroke()
  }
  for(let i=0;i<w*.38;i++){
   const x=rnd()*w,y=183+51*Math.pow(Math.cos((x-12)*Math.PI/gap),6)+rnd()*32;
   oval(c,x,y,5+rnd()*37,9+rnd()*29,choose(['#193b29','#204d30','#355b2a','#4c692d']))
  }
  for(let j=0;j<w/75;j++){
   const x=rnd()*w,h=37+rnd()*100;
   c.beginPath();c.moveTo(x,207);c.quadraticCurveTo(x+12,220,x,207+h);
   c.strokeStyle='#355837';c.lineWidth=2;c.stroke();
   for(let i=0;i<8;i++)oval(c,x+5+(i%2?5:-4),215+h*i/8,6,3.1,choose(['#365a28','#60813b','#8e9d45']),i%2?1.01:2.32)
  }
  for(let i=0;i<w/14;i++){
   const x=rnd()*w,y=rnd()*42+484;
   oval(c,x,y,58,34,choose(['#2e602c','#437b2c','#538538','#84923f']))
  }
  // A little family in the distant moss, beside the far trees.
  if(hasArt23('tortoise')){
   const x=gap*(Math.floor(n/2)+.32),y=450;
   c.save();c.globalAlpha=.81;
   oval(c,x+13,y,68,7,'#1532137a');
   c.drawImage(art.tortoise,x-45,y-43,64,43);
   c.drawImage(art.tortoise,x+18,y-27,40,27);
   c.drawImage(art.tortoise,x+59,y-21,31,21);
   c.restore()
  }
  for(let i=0;i<w/6;i++){
   const x=rnd()*w,y=474+rnd()*48;
   oval(c,x,y,3+rnd()*9,2+rnd()*3,choose(['#7da83678','#1d432653','#b5bc4b6f']),rnd()*3)
  }
  for(let j=0;j<=n;j++)for(let i=0;i<4;i++)fungi(c,j*gap-40+rnd()*111,464+rnd()*26,.65+rnd()*.84);
  grain(c,w,552,.38)
 }
 function hayloft(c,w){
  const n=Math.max(2,Math.ceil(w/410)),gap=w/n;
  c.fillStyle=wash(c,0,545,'#371e23','#7a3720','#a95825','#632f21');c.fillRect(0,0,w,600);
  for(let i=0;i<w;i+=33){
   c.globalAlpha=.18;c.drawImage(art.post,i,0,34,520);c.globalAlpha=1;
   line(c,i,0,i,530,'#ffe0a64d',2);line(c,i-2,0,i-2,530,'#3a160b9b',2)
  }
  for(let i=0;i<n;i++){
   const x=(i+.5)*gap,u=gap*.297,d=Math.min(88,u);
   c.save();c.translate(x,0);
   // Each dormer looks onto a different painting of the farm.
   c.beginPath();c.moveTo(-u,388);c.lineTo(-u,238);c.bezierCurveTo(-u,238-1.38*d,u,238-1.38*d,u,238);
   c.lineTo(u,388);c.closePath();
   c.lineWidth=41;c.strokeStyle='#472119';c.stroke();
   c.lineWidth=30;c.strokeStyle='#a55425';c.stroke();
   c.lineWidth=23;c.strokeStyle='#703319';c.stroke();
   c.lineWidth=11;c.strokeStyle='#ffb044';c.stroke();
   c.save();c.clip();
   const im=art[['meadow','finish','track','orchard'][i%4]];
   c.drawImage(im,-u,228-d,u*2,170+d);
   c.fillStyle=wash(c,188,380,'#ffe2828c','#ffda653d');c.fillRect(-u,127,u*2,274);
   line(c,0,110,0,393,'#87512e',10);line(c,-u,257,u,257,'#87512e',9);
   line(c,5,110,5,393,'#ffdc925f',3);line(c,-u,261,u,261,'#ffdc9277',3);
   c.restore();
   c.fillStyle='#532815';c.fillRect(-u-27,387,u*2+54,18);
   c.fillStyle='#ffa837';c.fillRect(-u-27,386,u*2+54,4);
   c.restore()
  }
  // Trusses, braces, ties and oak pegs.
  for(let j=0;j<=n;j++){
   const x=j*gap;
   for(const sign of [-1,1]){
    line(c,x,228,x+sign*gap*.38,38,'#512621',31);line(c,x,218,x+sign*gap*.38,25,'#8c4324',16)
   }
   c.fillStyle='#431c13';c.fillRect(x-24,0,48,548);
   c.globalAlpha=.32;c.drawImage(art.post,x-23,0,45,529);c.globalAlpha=1;
   c.fillStyle='#f49037';c.fillRect(x+20,0,3,513);
   for(const y of [100,228,376])oval(c,x,y,7,7,'#442318');
   if(j<n){
    glow(c,x+.44*gap,229,156,'#ffef9e9b');
    for(let i=0;i<4;i++)beam(c,x+.24*gap+gap*.12*i,220,6+rnd()*46,102,354,'#ffdd7d5a')
   }
  }
  c.fillStyle='#4b251e';c.fillRect(0,56,w,54);
  c.fillStyle='#c56c31';c.fillRect(0,55,w,9);
  for(let j=0;j<n;j++){
   const x=gap*j+22;
   for(let i=0;i<5;i++){
    const h=16+rnd()*76,a=x+(rnd()-.5)*97;
    oval(c,a,513,60,h,wash(c,513-h,513,'#f8c24a','#b85f24','#673316'));
    for(let k=0;k<48;k++){
     const dx=(rnd()-.5)*102,y=520-h*Math.sqrt(1-dx*dx/3600)+rnd()*h*.45;
     line(c,a+dx,y,a+dx+dx*.23,y-2-rnd()*13,choose(['#ffda6e99','#95431088']),1.8)
    }
   }
  }
  grain(c,w,520,.32)
 }
 function autumn(c,w){
  plate(c,'orchard',w,545);
  c.fillStyle=wash(c,0,534,'#7d223457','#ee724c63','#ffcd72a3','#ad44194d');c.fillRect(0,0,w,550);
  c.fillStyle='#b0511d';c.fillRect(0,524,w,76);
  // Leaves clump in overlapping crimson and honey-coloured masses.
  const n=Math.ceil(w/408),gap=w/n;
  for(let i=0;i<=n;i++){
   const x=gap*i+30;
   root(c,x,0,75,518,true);
   for(let j=0;j<13;j++){
    const a=(rnd()-.5)*430,y=106+rnd()*134;
    c.beginPath();c.moveTo(x,380);c.quadraticCurveTo(x+a*.54,y+122,x+a,y);
    c.strokeStyle='#6d2815';c.lineWidth=5+rnd()*10;c.stroke()
   }
  }
  for(let i=0;i<25*n;i++){
   const x=rnd()*w,y=50+rnd()*163+Math.cos((x-30)*2*Math.PI/gap)*53;
   const r=61+rnd()*76;
   const fills=['#bf3d12','#842219','#db5110','#eb8114','#8e2810'];
   const grad=c.createRadialGradient(x,y,0,x,y,r);
   const hue=choose(fills);grad.addColorStop(0,hue);grad.addColorStop(.71,hue+'ec');grad.addColorStop(1,hue+'00');
   c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);
   for(let j=0;j<28;j++){
    const theta=rnd()*Math.PI*2,m=r*(.41+.48*rnd()),dx=x+Math.cos(theta)*m,dy=y+Math.sin(theta)*m;
    oval(c,dx,dy,3+rnd()*9,2+rnd()*6,choose(['#f5b4208c','#ce460c99','#a52b0b80','#dd4809a6']),theta)
   }
  }
  for(let i=0;i<n;i++){
   const x=(i+.57)*gap;
   glow(c,x,236,212,'#fff59ce0');
   for(let j=0;j<5;j++)beam(c,x+(rnd()-.5)*103,227,5+rnd()*32,-105,329,'#fff09662')
  }
  for(let i=0;i<w/10;i++){
   const x=rnd()*w,y=499+Math.sin(x*.016)*24+rnd()*36;
   oval(c,x,y,45,31,choose(['#974319','#b65812','#dd7916','#efa523']))
  }
  if(hasArt23('maple'))for(let i=0;i<w*.24;i++){
   const x=rnd()*w,y=468+Math.sin(x*.016)*24+rnd()*71;
   c.save();c.translate(x,y);c.rotate(rnd()*Math.PI*2);c.drawImage(art.maple,-12,-8,24,16);c.restore()
  }
  grain(c,w,530,.32)
 }
 function grove(c,w){
  plate(c,'woods',w,546);
  c.fillStyle=wash(c,0,545,'#010d35ee','#251843d4','#03567899','#00293fe0');
  c.fillRect(0,0,w,565);
  c.fillStyle='#184247';c.fillRect(0,545,w,55);
  for(let j=0;j<=w/129;j++){
   const x=j*129+23;
   beam(c,x,164,16+rnd()*60,-49,324,'#71deff22');
   glow(c,x,410,150,'#55d9e238')
  }
  // Thread glowing bluebells along the high canopy, clear of gold pickups.
  const n=Math.max(2,Math.round(w/375)),gap=w/n;
  for(let j=0;j<=n;j++){
   const x=j*gap;
   c.save();c.translate(x,0);
   root(c,0,0,65,524,false);
   c.fillStyle=wash(c,0,520,'#040f30ae','#041d38c7');
   c.beginPath();c.moveTo(-132,0);c.bezierCurveTo(-38,138,-10,268,-74,521);
   c.lineTo(67,522);c.quadraticCurveTo(-16,274,122,0);c.fill();
   for(let sign of [-1,1]){
    for(let i=0;i<3;i++){
     c.strokeStyle=i?'#0a3040':'#101d37';c.lineWidth=i?6:19;
     c.beginPath();c.moveTo(0,305-i*53);c.quadraticCurveTo(sign*56,199-i*57,sign*gap*.5,178-i*40);c.stroke()
    }
   }
   c.restore()
  }
  for(let i=0;i<w*.065;i++){
   const x=rnd()*w,r=Math.sin(x*Math.PI/gap),y=176+32*(1-r*r)+rnd()*21;
   oval(c,x,y-57,52,46,choose(['#111b3f','#052831','#182640']));
   c.strokeStyle='#123145';c.lineWidth=2;c.beginPath();c.moveTo(x,y-47);c.quadraticCurveTo(x+3,y,x,y+5);c.stroke();
   for(let j=0;j<7;j++){
    const a=x+(j%2?5:-5),b=y-45+j*6;
    oval(c,a,b,7,2.9,choose(['#374983','#2d7287','#745ea0','#5371a4']),j%2?.96:2.19)
   }
   if(i%4===0){
    const a=x,b=y+12;
    glow(c,a,b,42,'#16f6e878');
    oval(c,a,b,4,7,'#85fff3');oval(c,a,b+4,1.8,2.3,'#f7ffeb')
   }
  }
  for(let j=0;j<w*.08;j++){
   const x=rnd()*w,y=491+Math.sin(x*.039)*18+rnd()*32;
   oval(c,x,y,26,33,choose(['#133b52','#102b47','#143649','#143c43']))
  }
  grain(c,w,525,.18)
 }
 function meadow(c,w){
  // Paint the sky first so the stars disappear behind the rolling hills.
  plate(c,'moon',w,553);
  c.fillStyle=wash(c,0,526,'#080e33','#1c2761f5','#473d94e8','#7663bcbf','#151449d4');
  c.fillRect(0,0,w,545);
  c.fillStyle='#30295b';c.fillRect(0,545,w,55);
  for(let j=0;j<w*.4;j++){
   const x=rnd()*w,y=rnd()*342;
   oval(c,x,y,.45+rnd(),.45+rnd()*.9,choose(['#d3f2ff79','#fff5d995','#b8dbfc7e']))
  }
  for(let i=0;i<w/216;i++){
   const x=i*216+20,y=189+Math.sin(i*2)*55;
   const points=[[[0,0],[37,9],[63,-21],[92,3],[136,-6],[124,-44]],[[0,-10],[19,13],[62,12],[95,-17],[112,-20],[136,11]],[[0,11],[28,-11],[33,-28],[67,-22],[62,-2],[88,-14],[114,8]]][i%3];
   points.forEach(([a,b],j)=>{
    if(j)line(c,x+a,y+b,x+points[j-1][0],y+points[j-1][1],'#A8DAFF7c',1.05);
    glow(c,x+a,y+b,12,'#80caff93');oval(c,x+a,y+b,2.2,2.2,'#f5f6ff')
   })
  }
  // Two overlapping meadow ridges and little pin-lights in the grass.
  for(let j=0;j<2;j++){
   c.fillStyle=j?'#35345c':'#5a56909f';
   c.beginPath();c.moveTo(0,570);
   for(let x=0;x<=w+20;x+=15){
    const y=482+32*j+Math.sin(x*.012+j*1.9)*18;
    c.lineTo(x,y)
   }
   c.lineTo(w,574);c.fill()
  }
  for(let j=0;j<w*.09;j++)oval(c,rnd()*w,468+rnd()*50,1.3,1,'#daccfc81');
  grain(c,w,552,.14)
 }
 function moon(c){
  glow(c,0,0,105,'#bbe3ff99');
  glow(c,0,0,68,'#deebffb0');
  oval(c,0,0,40,40,wash(c,-41,41,'#fffdf4','#f9f8ea','#b6d5f7'));
  for(const [x,y,r] of [[-18,12,9],[-24,2,4],[-8,19,3],[23,-11,7],[14,-20,4],[10,28,6]]){
   oval(c,x,y,r,r,'#a4c6dd52');oval(c,x+1,y+1,r*.84,r*.84,'#fafbed4f')
  }
 }
 function rush(c,x,y,s,swatch){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let j=0;j<10;j++){
   const a=j*2.43,r=11+10*rnd(),tx=Math.sin(a)*r,h=-14-rnd()*26+Math.abs(tx)*.61;
   c.fillStyle=choose(swatch);
   c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(tx*.19,h*.77,tx,h);c.quadraticCurveTo(tx*.48,h*.72,3,0);c.fill()
  }
  c.restore()
 }
 function blossom(c,x,y,k,color){
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3;oval(c,x+Math.cos(a)*k*.61,y+Math.sin(a)*k*.61,k*.55,k*.28,color,a)
  }
  oval(c,x,y,k*.35,k*.35,'#ffcb5a')
 }
 function thicket(c,w,id){
  const hues=[
   ['#477e32','#759334','#acc65b'],['#597b2a','#657f33','#84a440'],
   ['#f1a037','#faca6b','#b7611d'],['#d44d0d','#f59119','#ffb91d'],
   ['#133c48','#21536c','#288288'],['#443974','#5c5da5','#7f8ac7']
  ][id];
  for(let i=0;i<w/14;i++){
   const x=rnd()*(w-52)+26,y=139-rnd()*14;
   rush(c,x,y,1+rnd(),hues);
   if(id===0&&i%8===0)reed(c,x,y,48+rnd()*37,false);
   if(id===1&&i%15===1)fungi(c,x,y,.83);
   if(id===5&&i%4===0)blossom(c,x,y-26,4+rnd()*4,'#f0ebff');
   if(id===4&&i%3===0){
    glow(c,x,y-30,20,'#2cfde565');blossom(c,x,y-30,5,'#4ba7b9')
   }
  }
 }
 function planks(c,w,y,h,id){
  c.save();
  const stride=w/13;
  c.fillStyle=id===0?'#704321':'#692c19';c.fillRect(0,y,w,h);
  for(let i=0;i<13;i++){
   const x=i*stride;
   c.drawImage(art.post,1,0,art.post.naturalWidth-3,art.post.naturalHeight,x+1,y,stride-2,h);
   c.fillStyle=i%3?'#69351d5e':'#72380b40';c.fillRect(x,y,stride,h);
   c.fillStyle='#ffdb7d91';c.fillRect(x+2,y+1,2,h);
   for(let dy of [12,h-12]){
    oval(c,x+stride*.5,y+dy,2.6,1.8,'#623a25');
    oval(c,x+stride*.5-1,y+dy-.8,1.2,.7,'#f8d992')
   }
  }
  c.fillStyle=id===0?wash(c,y,y+h,'#71421a88','#ffe49a40','#80421b86'):wash(c,y,y+h,'#7c2a0e94','#ff96304d','#65271888');
  c.fillRect(0,y,w,h);
  c.fillStyle='#ffc860';c.fillRect(0,y,w,3);
  c.fillStyle='#402916';c.fillRect(0,y+h,w,9);c.restore()
 }
 function floor(c,w,h,id){
  const palette=[
   ['#469c9b','#197884','#125171'],['#3e612c','#b2aa5d','#77772c','#304728'],
   ['#603321','#9d431b','#74341e'],['#96441c','#f3ab3f','#e59323','#bb4e1a'],
   ['#1b3656','#819caf','#405a86','#1e365e'],['#383a69','#b6bed9','#7578b9','#3b437f']
  ][id];
  const a=id===0||id===2;
  c.fillStyle=wash(c,17,Math.min(h,251),...palette);c.fillRect(0,25,w,h-25);
  if(hasArt23('road')){
   c.save();c.globalCompositeOperation='luminosity';c.globalAlpha=a?.15:.38;
   c.drawImage(art.road,0,4,w,h-4);c.restore()
  }
  if(a)planks(c,w,26,id===0?119:h-23,id);
  if(!a)for(let i=0;i<122;i++){
   const x=rnd()*w,y=50+rnd()*161;
   oval(c,x,y,2+rnd()*11,1+rnd()*2,i%3?'#301b220f':'#fff5c22e',rnd()*.27-.135)
  }
  for(let j=0;j<80;j++){
   const x=rnd()*w,y=134+rnd()*(h-138);
   if(id===0){
    oval(c,x,y+23,2+rnd()*24,1.1,'#cdebe930');
    if(j%19===0)reed(c,x,h+15,56+rnd()*55,true)
   }
   if(id===1&&j%16===1)fungi(c,x,h-8,.75+rnd()*1.5);
   if(id===2)line(c,x,y,x+14+rnd()*27,y-7+rnd()*19,j%2?'#ffa32982':'#ffe27678',2.8);
   if(id===3&&hasArt23('maple')){
    c.save();c.translate(x,y);c.rotate(j*2.11);const s=19+rnd()*34;c.drawImage(art.maple,-s/2,-s*.32,s,s*.64);c.restore()
   }
   if(id===4||id===5){
    const color=id===4?['#112f47','#1a4c5d','#196a72']:['#24336b','#364e7e','#586aa4'];
    rush(c,x,h+7,1.2+rnd()*1.4,color);
    if(j%4===0)blossom(c,x,h-rnd()*44,5+rnd()*7,id===5?'#fdfbfd':'#50cabe')
   }
  }
 }
 function prepare(id){
  // One panorama plus two short repeatable strips. Limit memory even on a
  // high-DPI tablet. Fixed work happens under the scene transition curtain.
  const s=ground/600,view=W/s,w=Math.max(930,view+Math.min(570,view*1.1));
  const d=Math.min(1.65,2048/w,Math.max(.55,canvas.height/H*s));
  const h=104+H-ground,lod=clamp(canvas.height/H,.65,1.28);
  seed=1008+id;
  const back=paintSheet(w,600,d,c=>[pond,hollow,hayloft,autumn,grove,meadow][id](c,w));
  const mid=paintSheet(826,144,lod,c=>thicket(c,826,id));
  const dirt=paintSheet(1040,h,lod,c=>floor(c,1040,h,id));
  return {back,mid,dirt,w,h,view,s,id,width:W,height:H,ground}
 }
 function air(id,view,t,pan,progress){
  // Distant details drift in the illustration's coordinate space. In
  // reduced motion the sky stays fixed, including reflections and glows.
  const w=view+80;
  if(id===0){
   for(let i=0;i<42;i++){
    const x=((i*219.1+2*w-pan*.7)%w)-30;
    const y=401+(i*17.31)%87,twinkle=.5+.5*Math.cos(t*1.8+i);
    oval(ctx,x,y,2+15*twinkle,.57+twinkle*.6,'#ffeaca91')
   }
   window.flockRC?.(ctx,view*(.88-.79*progress),238+7*Math.sin(t*.59),8,t)
  }else if(id===1||id===2){
   for(let i=0;i<w/21;i++){
    const x=((i*117+3*w-pan*1.12+4*Math.sin(i+t))%w)-30;
    const y=164+(i*74)%202+21*Math.sin(i+t*.87);
    oval(ctx,x,y,1.1+.53*Math.cos(i+t),1.14,id===1?'#f8fdc97d':'#ffdc8c94')
   }
  }else if(id===3){
   if(!hasArt23('maple'))return;
   // Two gusts, with leaves travelling on curved paths rather than
   // scrolling down through the lane or covering the leaf-pile targets.
   for(let i=0;i<16;i++){
    const phase=i*2.28+t*1.74,u=((i*.317+t*(i%2?.12:.088))%1),x=view+28-u*(view+52);
    const y=232+u*88+24*Math.sin(phase*.64)+i*3.1;
    const r=i%3===1?12:7;
    ctx.save();ctx.translate(x,y);ctx.rotate(phase);ctx.globalAlpha=.78;
    ctx.drawImage(art.maple,-r,-r*.66,r*2,r*1.32);ctx.restore()
   }
  }else if(id===4){
   for(let i=0;i<32;i++){
    const theta=i*1.82+t*.85,x=((i*137.63+w*3-pan*1.37)%w)-45+13*Math.cos(theta);
    const y=202+(i*61)%152+17*Math.sin(theta),lit=.58+.42*Math.sin(i*.74+t*1.76);
    ctx.globalAlpha=lit;
    if(i%3===0)glow(ctx,x,y,18,'#89ffff88');
    oval(ctx,x,y,1.9,1.5,'#b6fffc')
   }
   ctx.globalAlpha=1
  }else{
   const short=ground*canvas.height/(H*ratio)<(W>H?340:530);
   const moonX=view*(short?.855-.075*progress:.69-.26*progress);
   ctx.save();ctx.translate(moonX,short?279:257);moon(ctx);ctx.restore();
   const f=(t/6)%1;
   if(f>.25||reduced)return;
   const x=view*(.8-2*f),y=160+244*f;
   ctx.globalAlpha=.77*Math.sin(f*Math.PI*4);
   line(ctx,x,y,x+26,y-13,'#fff6d387',1.25);
   oval(ctx,x,y,1.5,1.5,'#fffadd');ctx.globalAlpha=1
  }
 }
 function repeat(sheet,width,y,h,d){
  const start=-(d%width);
  for(let x=start;x<W;x+=width)ctx.drawImage(sheet,x,y,width+.8,h)
 }
 function paint(){
  const id=g.side;
  if(!set||set.id!==id||set.width!==W||set.height!==H||set.ground!==ground)set=prepare(id);
  const {back,mid,dirt,w,h,view,s}=set;
  if(!back||!mid||!dirt)return false;
  const progress=reduced?.39:clamp(g.scroll/8000,0,1),pan=(w-view)*progress;
  ctx.save();ctx.scale(s,s);ctx.drawImage(back,-pan,0,w,600);
  air(id,view,reduced?0:g.time,pan,progress);ctx.restore();
  repeat(mid,826,ground-218,144,reduced?0:g.scroll*.47);
  repeat(dirt,1040,ground-104,h,g.scroll);
  return true
 }
 // A missed target marks only its own slot. Keep the strip below the
 // running surface and outside all jump arcs, even in short landscape.
 function tracker(){
  const earned=g.trail27?.earned??((1<<g.sideLoot)-1),missed=g.trail27?.missed||0;
  const h=H-ground,unit=H*ratio/canvas.height;
  let d=Math.min(W*.0575,35,h/2.14),x=W*.5,y=ground+Math.min(h*.54,78);
  if(W<405*unit){
   if(h-75*unit>=d*1.52)y=Math.min(y,H-75*unit-.67*d);
   else{
    x+=15*unit;
    d=Math.min(d,Math.max(W*.027,(W-232*unit)/8.36))
   }
  }
  ctx.save();ctx.translate(x,y);ctx.scale(d,d);
  ctx.fillStyle='#211a18dc';ctx.strokeStyle='#f4d599c2';ctx.lineWidth=.055;
  ctx.beginPath();ctx.arc(3.54,0,.645,-Math.PI/2,Math.PI/2);
  ctx.arc(-3.54,0,.645,Math.PI/2,Math.PI*1.5);ctx.closePath();ctx.fill();ctx.stroke();
  for(let i=0;i<8;i++){
   const a=i-3.5;
   if(missed&(1<<i)){
    oval(ctx,a,0,.315,.315,'#f2af91');
    line(ctx,a-.13,-.13,a+.13,.13,'#6e2b24',.093);
    line(ctx,a-.13,.13,a+.13,-.13,'#6e2b24',.093)
   }else{
    const filled=earned&(1<<i);
    ctx.beginPath();
    for(let j=0;j<10;j++){
     const theta=j*Math.PI/5,r=j%2?.208:.395;
     ctx.lineTo(a+r*Math.sin(theta),.01-r*Math.cos(theta))
    }
    ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=.056;
    ctx.strokeStyle=filled?'#ffde68':'#fcebd2ad';ctx.fillStyle=filled?'#ffca3d':'#ece9e218';ctx.fill();ctx.stroke()
   }
  }
  ctx.restore()
 }
 return {paint,tracker}
})();

function landscape(){

 if(!(ground>0&&Number.isFinite(W+H+ground)))return;
 if(g.side!=null&&secretPainting27.paint())return;
 let ht=ground/.835,tw=ht*1672/941;
 let places=backgrounds.map(k=>hasArt23(k)?art[k]:art.track);
 function layer(bg){
  // Camera windows over the original page paintings. The existing track stays at a fixed height.
  {
   const i=places.indexOf(bg),im=art.road;
   const h=ground*.858,w=Math.max(W*(reduced?1.08:1.19),h*bg.naturalWidth/bg.naturalHeight);
   const cut=Math.min(bg.naturalHeight,Math.max(i===10?bg.naturalHeight*.72:0,bg.naturalWidth*h/w*1.13));
   const f=g.done?((g.limit%100)/100||1):g.side!=null?g.scroll/8000:i===g.zone?(g.m%100)/100:1;
   const pan=(w-W)*(.03+.91*f);
   ctx.drawImage(bg,0,bg.naturalHeight-cut,bg.naturalWidth,cut,-pan,0,w,h+2);
   // Source-relative scenery pans and dissolves with its own painting.
   if(typeof window!=='undefined')window.paintAirRC?.(i,bg,cut,pan,w,h+2);
   const sy=0;
   if(!hasArt23('road')){ctx.fillStyle='#dca55f';ctx.fillRect(0,h,W,H-h)}
   else for(let a=-(g.scroll*(reduced?.76:1)%tw);a<W;a+=tw)ctx.drawImage(im,0,sy,im.naturalWidth,im.naturalHeight-sy,a,h-(H-h)*.16,tw+1,(H-h)*1.16+1);
   if(i===10){let evening=ctx.createLinearGradient(0,0,0,H);evening.addColorStop(0,'#131952e8');evening.addColorStop(.61,'#2c266b92');evening.addColorStop(.78,'#15174769');ctx.fillStyle=evening;ctx.fillRect(0,0,W,H);ctx.save();ctx.shadowBlur=32;ctx.shadowColor='#ffe9ad';ctx.fillStyle='#fff7d8';ctx.beginPath();ctx.arc(W*.56,ground*.24,Math.min(38,ground*.047),0,7);ctx.fill();ctx.restore();}
   if(typeof window!=='undefined'){
    window.weather7?.(i,g.time);
    window.raceDay30?.air(i,bg,cut,pan,w,h+2)
   }
  }
 }
 if(g.side==null&&g.chapter&&g.m%100<12){
  layer(places[g.prev]);ctx.globalAlpha=g.m%100/12;
 }
 layer(places[g.zone]);ctx.globalAlpha=1;
 // A faster layer of trail markings conveys ground speed.
 for(let k=Math.floor(g.scroll/47);k<(g.scroll+W)/47+2;k++){
  let x=k*47-g.scroll,y=ground+6+Math.sin(k*153.22)*ht*.052;
  ctx.fillStyle=k%3?'#b9691738':'#fff1b885';ctx.beginPath();ctx.ellipse(x,y,4+(k%8),2,0,0,7);ctx.fill()
 }

}
// Local instrumentation uses the exact collision radii and flight equation.
const inspectContacts20=false;
function showContacts20(){
 ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#45fff3';ctx.beginPath();
 const floor=ground-g.y;
 ctx.moveTo(px,floor-78);ctx.lineTo(px,floor);ctx.stroke();
 for(const o of g.items){
  const x=px+sx(o)+FrogTrail14.offset(o);if(o.dead||x<0||x>W)continue;
  const r=FrogTrail14.radius(o);
  if(['crate','pool','hay','log'].includes(o.kind)){
   ctx.strokeStyle='#ff6464';ctx.strokeRect(x-r,ground-o.h*.68,r*2,o.h*.68)
  }else if(['light','carrot','star','coin','baby','basket'].includes(o.kind)){
   const d=o.kind==='light'?80:68;
   ctx.strokeStyle='#fff66e';ctx.strokeRect(x-65,ground-height(o)+49-d,120,2*d)
  }else if(o.kind==='pad'||o.kind==='rail'){
   ctx.strokeStyle='#62ff85';ctx.strokeRect(x-r,ground-(o.kind==='pad'?31:o.h),r*2,3)
  }
 }
 let y=g.y,v=g.v,x=px;ctx.strokeStyle='#45fff3';ctx.beginPath();ctx.moveTo(x,ground-y);
 for(let n=0;n<220&&y>0;n++){
  v-=14.2;y=clamp(y+.01*v,0,g.super?353:325);x+=(g.velocity||g.speed)*.01;
  if(y===325&&!g.super)v=Math.min(0,v);ctx.lineTo(x,ground-y)
 }
 ctx.stroke();ctx.restore()
}
function draw(){
 ctx.save();if(g.shake&&!reduced&&state==='run')ctx.translate(0,Math.sin(g.shake*92)*g.shake*17);
 landscape();window.raceDay30?.stage();if(g.side==null)paintVerge26();dashWake26();leapWake37();layers(false);
 for(let o of g.items){
  let x=px+sx(o);if(x<-270||x>W+270)continue;
  if(o.finishRC){finishLine8(x,true);continue}
  if(o.dead||ornament(o,x))continue;
  if(o.kind==='coin'){
   // Even the widest coin and glint fit in a 27-unit half-width.
   // Also reserve generous shadow bleed at the lowest supported scale.
   if(x< -100||x>W+100)continue;
   const spin=reduced?1:Math.cos(g.time*7+o.x*.009);
   let w=31+9*spin,y=ground-displayHeight23(o);
   if(!reduced&&spin>.84)star(x+12,y-14,5,'#fff4bb');
   if(!reduced&&!g.frenzy&&Math.abs(y-ground+g.y+49)<68&&x>px+60&&x<px+102){
    const pull=(px+102-x)/42;x-=pull*13;y+=(ground-g.y-49-y)*pull*.35
   }
   if(!reduced&&g.frenzy)y+=(ground-g.y-52-y)*clamp(1-(x-px-62)/240,0,1);
   ctx.save();ctx.shadowColor='rgba(75,30,0,.7)';ctx.shadowBlur=3;ctx.shadowOffsetY=2;ctx.drawImage(art.coin,x-w/2,y-20,w,40);ctx.restore()
  }else if(o.kind==='carrot'){
   if(!hasArt23('carrot')){rescueArt23('carrot',x,ground-displayHeight23(o)+36,66,72);continue}
   ctx.save();ctx.shadowBlur=13;ctx.shadowColor='#fff';ctx.drawImage(art.carrot,x-33,ground-displayHeight23(o)-36,66,72);ctx.restore()
  }else if(o.kind==='light'){
   ctx.save();ctx.translate(x,ground-displayHeight23(o));
   const glow=ctx.createRadialGradient(0,0,5,0,0,57);glow.addColorStop(0,'#faff8c');glow.addColorStop(1,'#e2ff0000');ctx.fillStyle=glow;ctx.fillRect(-58,-58,116,116);
   ctx.fillStyle='#faff53';ctx.strokeStyle='#896214';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,16+(reduced?0:Math.cos(g.time*6)*3),0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-3,-3,7,0,7);ctx.fill();
   ctx.restore()
  }else if(o.kind==='ribbon'){
   finishLine8(x)
  }else if(o.kind==='pad'){
   const y=ground-o.h+5;
   ctx.save();ctx.beginPath();ctx.ellipse(x,ground,67+(reduced?0:5*Math.sin(g.time*3)),9,0,0,Math.PI*2);
   ctx.lineWidth=3;ctx.strokeStyle='#caf5ffb8';ctx.stroke();if(hasArt23('pad'))ctx.drawImage(art.pad,x-o.w/2,y,o.w,o.h);else rescueArt23('pad',x,y+o.h,o.w,o.h);ctx.restore()
  }else if((o.kind==='crate'||o.kind==='log')&&window.drawHazard14){
   shadow(x,ground+4,o.w*.72);window.drawHazard14(ctx,o.kind,x,ground+5,o.w,o.h);
  }else{
   shadow(x,ground+2,o.w*.7);
   let y=ground-o.h+5+(o.kind==='pool'?12:0);
   if(!hasArt23(o.kind)){rescueArt23(o.kind,x,y+o.h,o.w,o.h);continue}
   ctx.save();ctx.shadowBlur=5;ctx.shadowColor='#532705';ctx.drawImage(art[o.kind],x-o.w/2,y,o.w,o.h);ctx.restore()
   if(o.kind==='hay')baleTwine37(x,y,o.w,o.h);
   if(o.kind==='pool')waterLip37(x,y,o.w,o.h)
  }
 }

 for(let p of g.fx){if(scuffSlots06.has(p))continue;ctx.globalAlpha=p.t/p.life;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(px+p.x,ground-p.y,p.r,0,7);ctx.fill()}ctx.globalAlpha=1;
 touchdown37();toePuff26();
 if(!reduced&&!g.y&&!g.land&&!g.wait&&g.runner===cast[0]&&state==='run')window.run7.dust(ctx,g,px,ground);
 const runner=cast.indexOf(g.runner),partner=runner>=2?window.run7.friends.frame(g,runner):null;
 const bound=g.runner===cast[1]?window.run7.blaze.frame(g):null;
 if(partner)window.run7.friends.shadow(ctx,g,runner,partner,px+(g.coastRC||0),ground);
 else if(bound)window.run7.blaze.shadow(ctx,g,bound,px+(g.coastRC||0),ground);
 else shadow(px+(g.coastRC||0),ground+4,77-g.y*.09+(reduced?0:(g.land||0)*52),.4-g.y*.00065);
 const stride=g.runCycle*Math.PI*2, dog=g.runner===cast[0],step=dog?window.run7.phase(g)*Math.PI*2:stride;
 const air=dog?window.run7.air(g):g.y;
 const fraction=dog?Math.min(1,air/82):0;
 const gather=dog?1-fraction*fraction*(3-2*fraction):0;
 const lift=!reduced&&dog?gather*window.run7.lift(step):0;
 const y=ground-g.y-lift;
 paintPrecision29(y);
 if(dog&&!reduced&&!air){
  ctx.save();ctx.translate(px+(g.coastRC||0),ground-g.y);
  window.run7.shade(ctx,step);ctx.restore()
 }
 ctx.save();ctx.translate(px+(g.coastRC||0),y);
 if(g.hit&&!(g.boost&&runner===3))ctx.globalAlpha=reduced?.82:.8+.14*Math.cos(g.time*9);
 if(g.flow17&&!g.boost&&!g.super&&!reduced&&!(g.line29>=3)){
  ctx.save();ctx.globalAlpha=Math.min(.75,g.flow17*1.6);ctx.strokeStyle='#ffe39c';ctx.lineWidth=3;ctx.lineCap='round';
  for(let n=0;n<3;n++){ctx.beginPath();ctx.moveTo(-78,-30-n*16);ctx.lineTo(-110-(n%2)*30,-30-n*16);ctx.stroke()}ctx.restore()
 }
 if(g.frenzy&&!reduced&&!(runner===3&&g.boost)){
  ctx.save();ctx.strokeStyle='#ffda5e';ctx.globalAlpha=.67;ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(0,-58,82+10*Math.sin(g.time*7),0,Math.PI*2*g.frenzy/g.frenzyDuration26);ctx.stroke();ctx.restore()
 }
 if(runner===3&&g.boost)shellGuard37();
 if(runner===2&&!g.done&&g.tongue?.end>g.time){
  const reach=reduced?1:Math.min(1,(g.tongue.end-g.time)*14),dy=g.y-g.tongue.y;
  window.run7.friends.tongue(ctx,partner,g.tongue.x,dy,reach);
  const x=partner.lipX+(g.tongue.x-partner.lipX)*reach,y=partner.lipY+(dy-partner.lipY)*reach;
  ctx.save();ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fillStyle='#c04c5d';ctx.fill();
  ctx.strokeStyle='#fff7b2';ctx.lineWidth=2.5;ctx.stroke();ctx.restore()
 }
 if(g.boost||g.super||g.frenzy){ctx.shadowColor=g.super?'#a9fff4':runner===2&&g.boost?'#abff91':'#fff979';ctx.shadowBlur=23}
 if(partner){
  window.run7.friends.paint(ctx,runner,partner)
 }else if(bound)window.run7(138.624,128,step,air,bound);
 else window.run7(137*.969,137,step,air);
 ctx.restore();
 layers(true);window.spray7();curtain();if(inspectContacts20)showContacts20();
 if(!reduced&&g.flash>0&&state==='run'){ctx.fillStyle='rgba(255,93,37,'+g.flash+')';ctx.fillRect(0,0,W,H)}
 if(g.wait>0&&!window.raceDay30?.countdown(countdownText07())){ctx.fillStyle='#57341082';ctx.fillRect(0,0,W,H);ctx.font='bold 44px Farm';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(countdownText07(),W/2,H*.48)}
 ctx.restore()
}
// Caption, button and keyboard/touch acceptance share the same boundary.
function jumpWindow07(){return g.resume21?.23:.28}
function countdownText07(){
 const open=jumpWindow07();
 return g.wait<=open?'Go!':g.resume21?String(Math.ceil((g.wait-open)/.78)):g.time<.01?'Ready?':g.retries&&g.m===g.check.chapter*100?'Back on track':'Ready…'
}
// Optional, page-local measurements. Sample the existing callbacks only.
// A browser frame after a canvas draw is a proxy, not a display timestamp.
const phoneTiming06=typeof location!=='undefined'&&typeof URLSearchParams!=='undefined'&&
 new URLSearchParams(location.search).get('timing')==='1'?createPhoneTiming06():null;
function createPhoneTiming06(){
 const sample=()=>({count:0,worst:0});
 const accepted=sample(),drawn=sample(),next=sample(),ready=sample();
 let presses=0,retries=0,previous=null,intervals=0,elapsed=0,gaps=0,worstGap=0;
 let retryAt=null,waiting=[],submitted=[];
 let queued=0,launched=0,buffered=false;
 function stamp(event){
  const now=performance.now(),t=event?.timeStamp;
  return t>0&&t<=now?t:now
 }
 function observe(stat,start,now){
  stat.count++;stat.worst=Math.max(stat.worst,now-start)
 }
 const show=stat=>stat.count?Math.ceil(stat.worst)+' ms ('+stat.count+')':'—';
 return {
  press(event){if(!document.hidden&&state==='run'){presses++;return stamp(event)}},
  accept(at){
   if(at==null)return;
   observe(accepted,at,performance.now());waiting.push(at)
  },
  queue(at){buffered=at!=null;if(buffered)queued++},
  flush(){if(buffered)launched++;buffered=false},
  action(key,event){
   if(document.hidden||state!=='over')return;
   if(['practiceAgain','dailyAgain','replay'].includes(key)||key==='practiceGo'&&!g.played23){
    retries++;retryAt=stamp(event)
   }
  },
  wake(start){previous=start},
  frame(){
   const now=performance.now();
   if(previous!==null){
    const gap=now-previous;intervals++;elapsed+=gap;
    worstGap=Math.max(worstGap,gap);if(gap>=100)gaps++
   }
   previous=now;
   for(const at of submitted)observe(next,at,now);
   submitted.length=0
  },
  draw(advanced){
   if(retryAt!==null&&state==='run'&&g.wait<=0&&!g.transition){
    observe(ready,retryAt,performance.now());retryAt=null
   }
   // A 120 Hz callback can repaint the old airborne height before the
   // next simulation tick. Count the first physical step of the new jump.
   if(!waiting.length||!advanced)return;
   if(g.y>0){
    const now=performance.now();
    for(const at of waiting){observe(drawn,at,now);submitted.push(at)}
    waiting.length=0
   }else if(!g.manualJump23||!g.jumps)waiting.length=0
  },
  stop(){
   // A pause interrupts a sample. Preserve its original count so an
   // unobserved draw never looks like a successful low-latency tap.
   previous=retryAt=null;buffered=false;waiting.length=submitted.length=0
  },
  report(){
   const fps=elapsed?(intervals*1000/elapsed).toFixed(1)+' fps':'measuring';
   return '<summary>Phone timing · '+fps+'</summary>'+
    '<b>Since opening this page</b><br>Direct presses '+presses+' · immediate jumps '+accepted.count+
    (queued||presses>accepted.count?'<br>Queued '+queued+' · launched '+launched+' · ignored '+(presses-queued-accepted.count):'')+
    '<br>Slowest from press (samples)<br>Accepted '+show(accepted)+
    '<br>Airborne draw '+show(drawn)+'<br>Next browser frame '+show(next)+
    '<br>Gaps ≥100 ms · '+gaps+' · peak '+(intervals?Math.ceil(worstGap)+' ms':'—')+
    '<br>Retries · '+retries+' · slowest to ready '+show(ready)+
    '<br>Browser estimates only. Paused time excluded.'
  }
 }
}
// One native frame owns the clock. A deadline can submit to the canvas
// if timers still run but the compositor delays that frame. It never
// requests another frame or advances the road unattended on a timer.
let gameTickRC,deadline06,heldRoad06=false;
// The canvas retains its last frame. Distinguish an input, scene change
// or countdown label from a native callback with no 10 ms simulation tick.
let paintDirty07=true,jumpNeedsStep07=false,lastCountdown07='',lastPaint07=0;
function clearDeadline06(){
 if(deadline06)clearTimeout(deadline06.id);
 deadline06=null
}
function sleepGameRC(){
 phoneTiming06?.stop();
 clearDeadline06();gameTickRC=null;heldRoad06=false;
 jumpNeedsStep07=false;paintDirty07=true;lastCountdown07='';
 if(frame)cancelAnimationFrame(frame);
 frame=0
}
function activeGame06(){return !document.hidden&&!globalThis.story31?.active&&(state==='run'||state==='fall')}
function armDeadline06(ms){
 const due=performance.now()+ms;
 if(deadline06&&deadline06.due<=due)return;
 clearDeadline06();
 const pending=deadline06={due};
 pending.id=setTimeout(()=>{
  // Already queued callbacks can arrive after pause, restore or a new draw.
  if(deadline06!==pending)return;
  deadline06=null;
  if(!frame||!gameTickRC||!activeGame06()){sleepGameRC();return}
  loop(performance.now(),true)
 },ms)
}
function scheduleDeadline06(){
 if(state==='fall'||g.wait>0)armDeadline06(40);
 // A buffered takeoff, or a high-refresh frame with no physics step yet.
 else if(jumpNeedsStep07||g.manualJump23&&g.y===0&&g.v>0)armDeadline06(18);
 else armDeadline06(200)
}
function requestGameFrame06(){
 gameTickRC=function tick(now){
  if(gameTickRC!==tick)return;
  if(phoneTiming06&&activeGame06())phoneTiming06.frame();
  clearDeadline06();frame=0;
  // A late native timestamp may predate a timer-assisted canvas draw.
  loop(Math.max(last,now))
 };
 frame=requestAnimationFrame(gameTickRC);
 if(frame)scheduleDeadline06()
}
function wakeGame11(){
 if(!frame&&activeGame06()){
  last=performance.now();heldRoad06=false;paintDirty07=true;phoneTiming06?.wake(last);
  requestGameFrame06()
 }
}
// An active race still needs a tap on Resume. Only the already-settled
// celebration may continue automatically, without running the award logic.
function resumeFinishRC(){if(state==='fall')wakeGame11()}
function loop(now,deadline=false){
 if(!activeGame06()){sleepGameRC();return}
 if(g.transition&&state==='run'&&!g.wait&&globalThis.story31?.teachTrail())return;
 const waiting=state==='run'&&g.wait>0;
 const road=state==='run'&&!waiting;
 // Only an accepted press can bring the 200 ms safety deadline forward.
 // Allow one takeoff step after a stall, then wait for presentation. Never
 // spend the player's reaction window on unseen obstacles or catch-up.
 const gap=Math.max(0,now-last);
 const stalled=road&&(heldRoad06||gap>200||deadline&&gap>=50);
 let delta=(stalled?(heldRoad06&&!deadline?0:.01):Math.min(gap/1000,.12))+(g.carry17||0);
 last=now;heldRoad06=deadline&&stalled;
 let advanced=false;
 while(delta>=.01&&(state==='run'||state==='fall')){
  advanced=true;jumpNeedsStep07=false;
  step(.01);delta-=.01;
  if(deadline&&waiting&&!g.wait){delta%=.01;break}
 }
 if(g)g.carry17=delta;
 // Hold the static countdown between changes. Blaze crouches and
 // flicks his ears, so keep his animation live. Refresh for late illustration loads.
 const caption=state==='run'&&g.wait>0?countdownText07():'';
 const moving=advanced&&(!caption||(!reduced&&(g.runner===cast[1]||profile.runner===cast[1])));
 if(paintDirty07||moving||caption!==lastCountdown07||now-lastPaint07>=160){
  draw();
  lastPaint07=now;lastCountdown07=caption;paintDirty07=false;
  phoneTiming06?.draw(advanced)
 }
 if(!activeGame06()){sleepGameRC();return}
 if(!gameTickRC)return;
 if(!deadline)requestGameFrame06();
 else if(waiting||state==='fall'||g.wait>0)scheduleDeadline06()
}
$('start').disabled=true;$('start').onclick=()=>{click();choose('run')};$('mainRace').onclick=()=>{click();choose('cup')};$('mainTrials').onclick=()=>{click();challenges()};$('mainStep').onclick=()=>{click();if(!available(3))return runners(3);profile.runner=cast[3];save();choose('step')};$('mainHelp').onclick=()=>{click();help()};$('hold').onclick=pause;
// One physical press owns a jump, even when another finger touches a different surface.
// Only a press that launched or reserved a jump owns its release.
// A rejected early tap must not shorten a paused or already queued jump.
let heldAt=0,keyJumpAt10=0,jumpPointer11=null,jumpKey23=null,ownsRelease07=false;
function clearJump23(){jumpPointer11=jumpKey23=null;keyJumpAt10=heldAt=0;ownsRelease07=false}
function bindJump23(surface){
 surface.addEventListener('pointerdown',e=>{
  if(state!=='run'||e.button!==0||jumpPointer11!==null||jumpKey23!==null)return;
  // A second thumb may use Jump while holding Dash. Keep extra contacts
  // on the larger canvas from turning a stray touch into a jump.
  if(!e.isPrimary&&(surface===canvas||e.pointerType!=='touch'))return;
  e.preventDefault();jumpPointer11=e.pointerId;heldAt=performance.now();
  try{surface.setPointerCapture(e.pointerId)}catch{}
  ownsRelease07=jump(false,e)===true
 });
 surface.addEventListener('pointerup',e=>{
  if(e.pointerId!==jumpPointer11)return;
  if(ownsRelease07&&state==='run')releaseJump(heldAt);
  clearJump23()
 });
 for(const ev of ['pointercancel','lostpointercapture'])surface.addEventListener(ev,e=>{
  if(e.pointerId===jumpPointer11)clearJump23()
 })
}
bindJump23(canvas);
addEventListener('keydown',e=>{
 if(globalThis.story31?.active)return;
 if(!$('modal').hidden){
  if(e.key==='Tab'){
   const box=$('confirm10'),root=box&&!box.hidden?box:$('panel');
   const nodes=[...root.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not(:disabled):not([type=hidden]),a[href],[tabindex]:not([tabindex="-1"])')]
    .filter(el=>!el.closest('[hidden],[inert]')&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
   if(nodes.length){let i=nodes.indexOf(document.activeElement);
    if(i<0||(!e.shiftKey&&i===nodes.length-1)||(e.shiftKey&&i===0)){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus()}}
   return
  }
  if(e.key==='Escape'){
   e.preventDefault();const confirm=$('confirm10');
   if(confirm&&!confirm.hidden){$('no10').click();$('buy7').focus()}
   else if(state==='paused')resume();else home()
  }
  return
 }
 if(e.repeat)return;
 if(window.hub6Key?.(e))return;
 if(e.key==='Escape'||e.code==='KeyP'){if(state==='run')pause();else if(state==='paused')resume();else if(['menu','help','over','runners'].includes(state))home();return}
 if(e.code==='KeyS'){selectPath();return}
 if(e.code==='KeyD'&&state==='run'){power();return}
 if(e.code==='KeyM'){mute();return}
 if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){
  if(state==='run'){
   if(e.code==='Space'&&e.target?.closest?.('button:not(#jump14)'))return;
   e.preventDefault();if(jumpPointer11!==null||jumpKey23!==null)return;
   jumpKey23=e.code;keyJumpAt10=performance.now();ownsRelease07=jump(false,e)===true
  }else if(state==='home'&&!window.hub6Key&&(document.activeElement===document.body||document.activeElement===$('start'))){e.preventDefault();choose('run')}
 }
});
canvas.addEventListener('contextrestored',size);
addEventListener('resize',size);addEventListener('blur',()=>pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleepGameRC();else resumeFinishRC()});
addEventListener('pagehide',()=>{sleepGameRC();pause();silenceGame11()});
// A late initial pageshow can arrive after Play. Restore the title
// soundtrack only when returning from the browser's page cache.
addEventListener('pageshow',event=>{resumeFinishRC();if(event.persisted&&titleActive())titleMusic()});
$('runner').onclick=()=>{click();runners()};
// Multi-touch gestures do not reliably produce a compatibility click.
$('dash').addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.button===0&&!$('dash').disabled){e.preventDefault();power()}
});
$('dash').onclick=e=>{if(e.detail===0||e.pointerType!=='touch')power()};
link('modes',modes);link('album',journal);link('settings',settings);reduced=v.calm;
// Private Sites requires fresh access checks on every request. Do not try to
// precache hundreds of files there, even if an older worker controls this tab.
window.onlineOnlyRC=globalThis.location?.hostname?.endsWith('.chatgpt.site')===true;
if(!window.onlineOnlyRC&&'serviceWorker' in navigator&&window.isSecureContext){
 const register=()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
 if(window.requestIdleCallback)window.requestIdleCallback(register,{timeout:4000});else setTimeout(register,900)
}
size();home();$('start').disabled=false;
$('assetRetry11').onclick=()=>location.reload();$('assetDismiss11').onclick=()=>{$('assetNotice11').hidden=true};

addEventListener('keyup',e=>{
 if(e.code===jumpKey23){
  if(ownsRelease07&&state==='run')releaseJump(keyJumpAt10);
  clearJump23()
 }
});
