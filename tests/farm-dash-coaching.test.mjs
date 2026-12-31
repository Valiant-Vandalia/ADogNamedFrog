import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../farm-dash/'+file,import.meta.url),'utf8');
const game=read('game.js'),results=read('v7.js');
function part(source,start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+1);
 assert(a>=0&&b>a,'Missing '+start);
 return source.slice(a,b)
}
// Run the two judges, the medal card and Racing School against the same run.
// The tiny DOM captures the displayed text and where existing nodes are moved.
function fixture(){
 const nodes={},make=(tag,id,html='')=>({
  tag,id,innerHTML:html,children:[],isConnected:true,classList:{add(){}},
  append(...children){this.children.push(...children)},
  after(...children){this.following=children},
  replaceChildren(...children){this.children=children},
  contains(node){return this.children.includes(node)},
  setAttribute(key,value){this[key]=value},
  focus(){this.focused=true},querySelector(){return null},querySelectorAll(){return []}
 });
 for(const id of ['panel','recapScroll24','podium24','menu','dailyAgain','recapModes28'])nodes[id]=make('div',id);
 const document={getElementById:id=>nodes[id],createElement:make,hidden:false};
 const world=vm.createContext({
  document,window:{story31:{close(){}}},nodes,make,$:document.getElementById,idx:()=>0,
  canRematch07:()=>false,preciseTime17:n=>n.toFixed(2),hitTip23:()=>''
 });
 vm.runInContext([
  part(game,'const RACE_PACE26','const cast='),
  part(game,'const names=','const medals='),
  part(read('v6.js'),'const extraTrials=','for(const trial of trials)'),
  part(game,'const thresholds=','function challengeNotes24'),
  part(results,'function clockGoal26','function highlights26'),
  part(results,'function goalCard07','function nextChallengeTrial'),
  part(results,'function storyResult32','function follow19'),
  read('academy31.js').replace('return Object.freeze({school,',
   `globalThis.hooks={coaching,clips,pressRetry,retryLabel,trials,thresholds};
    lesson=(topic,back,retry)=>retry;
    film=(kind,i,retry)=>retry;
    return Object.freeze({school,`)
 ].join('\n'),world);
 return world
}
const text=el=>[el.textContent,...el.children.map(text)].filter(Boolean).join(' ');
const finish=(trial,coins)=>({
 done:true,played23:true,goalMet23:true,m:trial[3],clean:8,lights:4,babies:8,clears20:5,pads:12,
 pondClears20:5,leafCount:4,carrots:8,starCount:8,hp:3,rails20:4,hits:0,coins,inputs20:2,challenge24:trial[5]
});

test('Bronze targets Silver by hundredths alone. Gold also needs precision on all four racers',()=>{
 const w=fixture();w.mode='cup';
 for(const [i,[runner,[gold,silver]]] of Object.entries(w.hooks.thresholds).entries()){
  for(const [time,rank,gap] of [[silver+1,1,'1.01'],[silver-.004,1,'0.01'],[gold,2,'0.01']]){
   w.g=Object.freeze({runner,time,perfect9:12,done:true});
   assert.equal(w.raceRank(runner,time,12),rank);
   const card=text(w.goalCard07(rank)),line=w.hooks.coaching('cup',i,w.g,rank)[2];
   assert(card.includes(gap),card);
   if(rank===1){
    assert(line.includes(gap),line);
    assert.match(card,/Silver/);assert.match(line,/Silver/);
    assert.doesNotMatch(card+line,/Gold|precision/)
   }else{
    assert.match(card,/Gold.*2 more precision jumps/);
    assert.match(line,/2 more precision jumps for Gold/)
   }
  }
 }
});

test('Each Bronze challenge suggests its actual Silver coin target and a playable lesson',()=>{
 const w=fixture();w.mode='trial';
 for(const [i,trial] of w.hooks.trials.entries()){
  w.mission=i;w.g=Object.freeze(finish(trial,trial[5].silver-1));
  assert.equal(w.trialRank20(i,w.g),1,trial[0]);
  const goal=w.nodes.goal07=w.goalCard07(1);
  const [cue,topic,line]=w.hooks.coaching('trial',i,w.g,1);
  assert.equal(topic,'coins');
  assert(w.hooks.clips['trial-'+i].cues.some(c=>c.kind===cue));
  assert.match(line,/1 more paw coin for Silver/);
  w.window.academy31.recap();
  const visible=text(goal)+' '+text(goal.following[0]);
  assert.match(visible,/Silver.*1 more paw coin/);
  assert.doesNotMatch(visible,/Gold|Jump limit|No hits/);
  w.g=Object.freeze(finish(trial,trial[5].silver));
  assert.equal(w.trialRank20(i,w.g),2);
  assert.match(text(w.goalCard07(2)),/Aim for Gold/);
 }
});

test('Daily lesson and film hand off to the same guarded retry button',()=>{
 const w=fixture(),daily=w.nodes.dailyAgain;let clicks=0;
 w.mode='trial';w.mission=0;w.g=finish(w.hooks.trials[0],14);
 w.nodes.goal07=w.goalCard07(1);
 daily.getClientRects=()=>[{}];daily.click=()=>clicks++;
 w.window.academy31.recap();
 const actions=w.nodes.goal07.following[0].children[1].children;
 assert.equal(actions.length,2);
 for(const action of actions)assert.equal(action.onclick(),daily);
 assert.match(w.hooks.retryLabel(daily),/today/);
 w.hooks.pressRetry(daily);assert.equal(clicks,1);
 w.document.hidden=true;w.hooks.pressRetry(daily);
 w.document.hidden=false;daily.isConnected=false;w.hooks.pressRetry(daily);
 assert.equal(clicks,1);
});

test('Active caption and new page stay by the podium. Chapter gifts and the main story action keep priority',()=>{
 const w=fixture(),n=w.nodes,choices=w.make('div','choices'),page=w.make('div','reward7');
 n.panel.querySelector=()=>choices;choices.querySelector=()=>n.dailyAgain;
 n.readNow23={closest:()=>page};
 w.caption13=w.make('aside','guideCaption13');
 n.recapScroll24.append(w.caption13,page);
 Object.assign(w,{slot6:0,g:{},journey19:()=>({}),storyStep32:()=>({action:'Continue story'}),storyCard32:id=>w.make('div',id),svg:()=>''});
 for(const gift of [false,true]){
  w.data=()=>({welcome19:gift?[1]:[]});w.storyResult32();
  const [caption,first,second]=n.podium24.following;
  assert.equal(caption,w.caption13);
  assert.equal(gift?second:first,page);
  assert.equal((gift?first:second).id,'next19');
  assert.equal(choices.children[0].id,'followResult23');
  assert(choices.children[0].focused);
  assert.equal(choices.children[2],n.dailyAgain)
 }
});
