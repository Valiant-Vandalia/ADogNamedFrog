import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../farm-dash/'+name,import.meta.url),'utf8');
const html=read('index.html'), game=read('game.js'), farm=read('v7.js');
function section(source,begin,end){
 const a=source.indexOf(begin),b=source.indexOf(end,a+1);
 assert(a>=0&&b>a,'Missing '+begin);
 return source.slice(a,b)
}

test('Each live counter follows its challenge goal, including combined goals and the hit allowance',()=>{
 const w={runKind6Safe21:()=>w.practice};
 runInNewContext([
  section(game,'const trials=','const medals='),
  section(read('v6.js'),'const extraTrials=','for(const trial of trials)'),
  section(game,'const challengeRule24=', 'function challengeNotes24('),
  section(game,'function challengeStats26()', 'function statusBar()'),
  'globalThis.routes=trials'
 ].join('\n'),w);
 // Give each run the target amount, then fall just short of that goal.
 const goals=[
  [{hits:0},'No hits',{hits:1},'Hit'],
  [{clean:3},'3/3 clean',{clean:2},'2/3 clean'],
  [{m:300},'No power',{dashes:1},'Power used'],
  [{pondClears20:2,pads:10},'2/2 bales · 10/10 pads',{pondClears20:1},'1/2 bales · 10/10 pads'],
  [{lights:3},'3/3 lights',{lights:2},'2/3 lights'],
  [{babies:5},'5/5 ducks',{babies:4},'4/5 ducks'],
  [{hits:0},'No hits',{hits:1},'Hit'],
  [{m:600},'Main trail',{shortcuts:1},'Detour'],
  [{hits:1},'1 hit · Max 1',{hits:2},'2 hits · Over limit'],
  [{hp:2},'2/2 hearts',{hp:1},'1/2 hearts'],
  [{clears20:1},'Cleared!',{clears20:0},'Jump a bale'],
  [{leafCount:3},'3/3 piles · Clean',{hits:1},'3/3 piles · Hit'],
  [{pondClears20:1,pads:6},'Bale ✓ · 6/6 pads',{pads:5},'Bale ✓ · 5/6 pads'],
  [{babies:6},'6/6 ducks',{babies:5},'5/6 ducks'],
  [{rails20:2,clean:2},'2/2 rails · 2/2 clean',{clean:1,hits:1},'2/2 rails · 1/2 clean'],
  [{carrots:4},'4/4 carrots',{carrots:3},'3/4 carrots'],
  [{hits:0},'No hits',{hits:1},'Hit'],
  [{starCount:5},'5/5 stars',{starCount:4},'4/5 stars'],
  [{coins:18},'18/18 coins',{coins:17},'17/18 coins'],
  [{clean:4},'4/4 clean',{dashes:1},'Power used']
 ];
 assert.equal(goals.length,w.routes.length);
 goals.forEach(([pass,success,miss,failure],i)=>{
  w.mission=i;
  const name=w.routes[i][0];
  w.g={done:true,m:w.routes[i][3],inputs20:1,hits:0,follow:0,coins:0,...pass};
  assert.equal(w.challengeObjective24(i,w.g),true,name);
  assert.equal(w.challengeStats26(),success,name);
  Object.assign(w.g,miss);
  assert.equal(w.challengeObjective24(i,w.g),false,name);
  assert.equal(w.challengeStats26(),failure,name)
 });
 const stat=(i,g)=>{w.mission=i;w.g=g;return w.challengeStats26()};
 assert.equal(stat(8,{hits:0,coins:43}),'0 hits · Max 1');
 assert.equal(stat(9,{hp:3}),'3 hearts ✓');
 assert.equal(stat(5,{babies:3,follow:2}),'5/5 ducks');
 assert.equal(stat(17,{}),'0/5 stars');
 assert.equal(stat(11,{}),'0/3 piles · Clean');
 assert.equal(stat(10,{nonRanked:true,score:155}),'155 pts');
 w.practice=true;
 assert.equal(stat(10,{nonRanked:true,practiceClear23:true,clears20:1}),'Cleared ✓ 1/3 · Finish')
});

test('Only direct Play warms mandatory Practice artwork during deferred startup',async()=>{
 const scripts=[...section(html,'<template id="bundle21">','</template>').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const required=scripts.filter(src=>!src.startsWith('voices.js'));
 const code=section(game,'const runnerPlatesRC=', 'let W,H,ground')+'\n'+
  section(html,'async function loadFarm24()', 'const node24=');
 for(const [raceTheme,busy,hidden,expected] of [
  [true,true,false,['track.webp','road.webp','coin.webp','hay.webp']],
  [false,true,false,[]],[true,false,false,[]],[true,true,true,[]]
 ]){
  const files=[],pictures=[],meter={value:0};
  const template={content:{querySelectorAll:()=>scripts.map(src=>({getAttribute:()=>src}))}};
  const document={hidden,createElement:tag=>({tag}),getElementById:id=>id==='bundle21'?template:meter,
   head:{append(el){
    if(el.tag==='script'&&!el.async){files.push(el.src);el.onload()}
   }}};
  const w={document,busy,opening:null,art:{},imageEntry11:()=>({im:{}}),
   window:{cover21:{raceTheme,open(){}},addEventListener(){},removeEventListener(){}},
   loadImage11(src){
    assert.deepEqual(files,[required[0]],'overlap artwork with later scripts');
    pictures.push(src);
    return Promise.reject(Error('an early failure must not block script startup'))
   }};
  runInNewContext(code,w);
  assert.deepEqual(files,[]);
  assert.deepEqual(pictures,[]);
  const attempt=w.boot();
  assert.equal(w.boot(),attempt,'rapid taps share a single startup');
  assert.equal(await attempt,true);
  assert.deepEqual(pictures,expected);
  assert.deepEqual(files,required);
  assert.deepEqual(meter,{value:required.length,max:required.length})
 }
});

test('Returning to the title or game modes retires race controls and stale instructions',()=>{
 const noop=()=>{};
 for(const exit of ['toTitle','returnToGames28']){
  const nodes=new Map();
  const $=id=>{
   if(!nodes.has(id))nodes.set(id,{hidden:false,textContent:'Jump or guard in two stretches',removeAttribute:noop});
   return nodes.get(id)
  };
  const w={$,document:{body:{classList:{add:noop}}},dialog:{},g:{},state:'paused',mode:'step',
   cover:{title:noop},farmWorld:{stop:noop},ambient:{pause:noop},farmStore23:{},
   clearJump23:noop,restoreFarm28:noop,cancelStart20:noop,quietBarks20:noop,dismissCue13:noop,
   flush:()=>true,clear21:noop,setTimeout:noop,clearInterval:noop,mixTimer:0,titleMusic:noop,
   sleepGameRC:noop,silenceGame11:noop,syncAudio:noop,gameModes28:noop};
  runInNewContext(section(farm,'function retireRace37()', 'home=function(){restoreFarm28()')+
   section(farm,'function leaveRun28()', 'function finishLesson28()'),w);
  w[exit]();
  assert.equal(w.g,null);
  for(const id of ['place','points','tip','toast','feedback6','count21']){
   assert.equal($(id).textContent,'',exit+' '+id);
   assert($(id).hidden)
  }
  for(const id of ['raceLine','jump14','coach14','hud','fork','hold','dash'])assert($(id).hidden,exit+' '+id)
 }
});
