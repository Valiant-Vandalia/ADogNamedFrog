import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

// Exercise the production story selector, settled counters and challenge list.
// No renderer, reward grant, store, save or playback functions are available.
const load = name => readFileSync(new URL('../farm-dash/'+name,import.meta.url),'utf8');
const source=load('v7.js');
function block(text,start,end) {
  const a=text.indexOf(start),b=text.indexOf(end,a+1);
  assert(a>=0 && b>a, 'Missing block '+start);
  return text.slice(a,b);
}
function farm() {
  const d={stats:{}},p={open:1,coins:0},v={secrets:0,medals:Array(20).fill(0)};
  const env=vm.createContext({
    p,v,d,window:{},idx:()=>0,cast:['Frog','Blaze','Green Frog','Tortoise'],blazeGoal26:75,
    profile:{runner:'Frog'},data:()=>d,count:n=>n.toString(2).split('1').length-1,
    available:n=>!!(p.open&(1<<n)),won:()=>v.medals.filter(Boolean).length,
    pages:()=>34,mastery:()=>[],dayId6:()=>0,next15:()=>null,runnerTime23:()=>0,
    zones:['Adventure Run','Barnyard Race','Challenges','One Step','Practice'].map(n=>['',n])
  });
  vm.runInContext([
    block(load('game.js'),'const names=','const medals='),
    block(load('v6.js'),'const extraTrials=','v.medals=Array.from'),
    block(source,'const chapterNames19=','function storyCard32('),
    'globalThis.pin=id=>pinnedGoal07.set(d,id)'
  ].join('\n'),env);
  function current() {
    const j=env.journey19();
    const card=env.storyStep32(j,d.welcome19?.[0]);
    assert.doesNotMatch(JSON.stringify(card),/undefined|NaN|\[object/);
    return {...card,id:j.active.id,trial:j.active.trial};
  }
  return {d,p,v,current,pin:env.pin};
}

test('Banked coins select the next exact challenge, including trial zero',()=>{
  const {d,p,v,current}=farm();
  assert.equal(current().id,'practice');
  d.intro=true;
  p.coins=29; d.bonus=100;
  assert.match(current().tip,/^1 paw coin to go/);
  p.coins=30;
  assert.equal(current().trial,0);
  assert.equal(current().title,'Win a medal in First Steps');
  assert.match(current().hint,/Any medal/);
  for(const tier of [1,2,3]){
    v.medals[0]=tier;
    assert.equal(current().id,'race');
    assert.equal(current().met,3);
  }
  v.wins=1;
  assert.equal(current().trial,1);
  assert.equal(current().title,'Win a medal in Then Another');
});

test('Same course, distinct story goals and runners, regardless of existing medals',()=>{
  const {p,v,current,pin}=farm();
  p.open=3;p.dashes=3;p.flies=8;v.secrets=1;
  v.medals[12]=3;
  assert.equal(current().trial,12);
  assert.equal(current().id,'trio');
  assert.match(current().hint,/one stretch/);
  p.open=7;p.pads=8;
  pin('pads');
  assert.equal(current().actor,2);
  assert.equal(current().trial,12);
  assert.match(current().tip,/8 of 12/);
  assert.match(current().hint,/across runs/);
  p.pads=12;
  assert.equal(current().id,'tongue');
});

test('Each chapter names its exact runner, destination and remaining objective',()=>{
  const {p,v,d,pin,current}=farm();
  d.intro=true;
  const tasks=[['coins','medal0','race','medals2'],['dash','fireflies','hidden','trio','medal12'],
    ['tongue','pads','secrets','medal2','clean'],['step','shell','medal1','medals6']];
  for(const [chapter,ids] of tasks.entries()){
    p.open=(1<<(chapter+1))-1;
    for(const id of ids){
      pin(id);
      const task=current();
      assert.equal(task.id,id);
      assert.match(task.tag,new RegExp('Chapter '+(chapter+1)));
      assert.equal(task.actor,({dash:1,tongue:2,pads:2,step:3,shell:3})[id]||0);
      assert.ok(task.title && task.tip && task.hint && task.name);
      assert.equal(task.action,'Continue story');
    }
  }
  p.step=true;p.blocks=5;v.medals.fill(1);
  assert.equal(current().id,'finish');
  assert.equal(current().actor,3);
  assert.equal(current().name,'Barnyard Race');
});

test('Unseen friends and the finale take precedence without consuming their queue',()=>{
  const {p,v,d,current}=farm();
  p.open=15;p.step=true;p.blocks=5;v.medals.fill(1);d.finished19=true;
  const queue=d.welcome19=[1,2,3,4];
  for(const [i,action] of ['Meet Blaze','Meet Green Frog','Meet Old Tortoise','See the finale'].entries()){
    const a=current();
    assert.equal(a.action,action);
    assert.equal(a.met,5);
    assert.equal(queue.shift(),i+1);
  }
  assert.equal(current().action,'Explore farm mastery');
});
