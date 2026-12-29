import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const read = name => readFile(new URL('../farm-dash/'+name+'.js',import.meta.url),'utf8');
const paper = await read('barnyard30'), light = await read('weather30');
function farm() {
  let html='';
  const last = {runner:0,mode:'cup',won:true,coins:198,medal:3};
  const d = {lastRun24:last,ward15:{owned:[]},stats:[{coins:198,chain:63,clean:5}]};
  const context={window:{barnAlbumSource30:()=>({d,pages:10})},v:{secrets:1},
    profile:{runner:'Frog'},extra6:{runs:2},cast:['Frog','Blaze','Green Frog','Tortoise'],
    slot6:0,runnerTime23:()=>0,dayId6:()=>0,won:()=>2,count:()=>1,
    avatar:()=>'',trials:[['Test']],homeB:null,daily6:null,relayPage6:null,
    button:()=>{},link:()=>{},page:(_,content)=>{html=content},medals:['Try again','Bronze','Silver','Gold']};
  runInNewContext(paper.replace('window.barn30=Object.freeze({','window.barn30=Object.freeze({sayings,quote,columns,events,eventHosts,remark,'),context);
  return {api:context.window.barn30,context,d,read:()=>html};
}

test('Four friends rotate remarks independently without advancing course randomness',()=>{
  const {api}=farm();
  assert.equal(api.sayings.length,4);
  const lines=new Set();
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    const first=api.quote(i,j);lines.add(first);
    for(let n=0;n<3;n++)lines.add(api.quote(i,j));
    assert.equal(api.quote(i,j),first);
  }
  assert.equal(lines.size,96);
  assert.equal(new Set(api.events).size,20);
  assert.equal(api.eventHosts.length,20);
  assert.ok(api.eventHosts.every(n=>Number.isInteger(n)&&n>=0&&n<4));
  assert.doesNotMatch(paper,/Math\.random|localStorage/);
});

test('Gazette uses the active farm and reports earned medals only',()=>{
  const {api,d,context,read}=farm();
  const versions=new Set();
  for(const [heads,body] of api.columns)for(const h of heads)for(const b of body)versions.add(h+b);
  assert.equal(versions.size,112);
  const before=JSON.stringify(d);api.gazette();
  assert.match(read(),/Frog earned Gold/);assert.match(read(),/198 coins · 63 streak · 5 clean/);
  assert.equal(JSON.stringify(d),before);
  context.slot6=1;d.lastRun24.won=false;d.lastRun24.coins='<img onerror=test>';
  api.gazette();assert.doesNotMatch(read(),/earned Gold|onerror/);
  assert.match(read(),/Farm 2/);
});

test('Support after a difficult finish, genuine close calls and no self-challenge as Blaze',()=>{
  const {api,context}=farm();
  Object.assign(context,{mode:'cup',g:{time:58,runner:'Frog',done:true,hits:2},thresholds:{Frog:[57.41,67.41]},runKind6:''});
  assert.equal(api.remark(2,0)[0],3);
  context.g.hits=0;assert.equal(api.remark(2,0)[0],1);
  context.g.runner='Blaze';context.g.best17=60;context.betterTime23=(t,b)=>t<b;
  assert.equal(api.remark(3,1)[0],0);
});

test('Farm lighting follows local hours and tolerates disabled storage',()=>{
  let time=0;
  const env={window:{},Date:class extends Date {static now(){return time}},
    localStorage:{getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}},
    document:{getElementById:()=>null}};
  runInNewContext(light,env);
  const api=env.window.weather30;
  for(let h=0;h<24;h++){
    time=new Date(2026,9,31,h,0).getTime();
    assert.equal(api.get().scene,h<5||h>=20?'night':h<8?'dawn':h<16?'day':h<18?'gold':'dusk');
    for(const zone of ['water','ducks','pig'])assert.equal(api.ambience(zone),zone);
  }
  for(const s of ['night','dawn','day','gold','dusk']){
    assert(api.set(s));assert.equal(api.get().scene,s);
  }
  assert(!api.set('constructor'));assert(api.set('auto'));
});
