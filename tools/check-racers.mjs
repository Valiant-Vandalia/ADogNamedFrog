/**
 * Replay a single timed sequence of jumps through the production Cup simulator.
 * Run from an ADogNamedFrog checkout with node tools/check-racers.mjs farm-dash.
 * Add --trace for jump times and --adaptive to run the same aiming policy
 * independently for each runner. --verify checks tick-by-tick equivalence,
 * --gold additionally checks the Gold medal. --precision=14 aims at the first
 * 14 precision crossings then takes later jumps. --charged uses a charged power
 * when ready. Use --adaptive with --charged. --signature instead times each
 * ability for its intended purpose. --prior loads an earlier clock to check
 * record continuity on new rules. --probes also compares basic
 * jump, pad and recovery physics. No network, storage, or browser.
 */
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const options = process.argv.slice(2), enable = opt=>options.includes('--'+opt);
const root = options.find(p=>!p.startsWith('--')) || fileURLToPath(new URL('../farm-dash/',import.meta.url));
const precisionGoal = Number(options.find(p=>p.startsWith('--precision='))?.split('=')[1]??Infinity);
const src = name=>readFileSync(join(root,name+'.js'),'utf8');
const game=src('game'), saves=src('v6'), journey=src('v7');
function section(source,a,b) {
  const i=source.indexOf(a),j=source.indexOf(b,i+a.length);
  assert(i>=0 && j>i, 'Missing production code '+a+' .. '+b);
  return source.slice(i,j);
}
const G=(a,b)=>section(game,a,b), S=(a,b)=>section(saves,a,b), J=(a,b)=>section(journey,a,b);
const sim = new vm.Script([
  src('trail-rules14'),
  'const window = globalThis, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));',
  G('const RACE_PACE26=', 'try{let old=JSON.parse('),
  G('function mastery(i)', 'function updateRunner()'),
  G('const skills=','function runners('),
  G('const names=', 'const atlas='),
  G('const thresholds=', 'function challengeSkill24('),
  G('function finishRecord()', 'function renderHome()'),
  G('function resolveScore24()', 'function end()'),
  G('function route(n)', 'const trinkets='),
  G('function notePrecision29(', 'function paintPrecision29('),
  G('function clearance17(', 'function hasArt23('),
  G('function jumpWindow07()','\n'),
  S('function section24()', 'function fieldGuide6()'),
  S('const record24=', 'function validRecords24('),
  S('function paceRecord26(', 'function race6()'),
  S('function resolveRun24()', 'end=function()'),
  S('let feedbackUntil6=', 'const oldCross6='),
  S('function trace6()', 'const oldDraw6='),
  S('const authored6=', 'function hitTip23('),
  J('window.bank20=', 'function updateGoal20()'),
  'const oldAdvance=advance;',
  J('advance=function(){', 'function challengeHint23('),
  'function start(){ const again17=false,rival=null;',
  G('g={again17,challenge24:', ' size();'),
  'populate();g.trace=[[0,0,0]];g.nextTrace=.1;g.clean7=0;g.cleanBest7=0;g.high7=0;g.line24={};g.nonRanked=false;g.wait=0;}',
  'window.settle24=()=>{g.settled24=true; resolveRun24()};',
  'window.goals=thresholds;window.earnedStats=p; start();'
].join('\n'),{filename:'cup-simulator.js'});
const runners=['Frog','Blaze','Green Frog','Tortoise'];
const noop=()=>{};
function rig(runner){
  const el={};
  const w=vm.createContext({
    mode:'cup', state:'run',g:null,W:900,px:203.4, mission:0,runKind6:'',reduced:true,muted:true,gameTickRC:false,
    profile:{runner,ribbons:0,paws:0,lights:0},v:{gentle:false,seen:0,babies:0,pads:0,perfect:0,streak:0,wins:0,stars:0},
    jumpNeedsStep07:false,paintDirty07:false,best:0,phoneTiming06:null,atlas:[],
    run7:{blaze:{advance:noop,plant:noop,ready:noop},friends:{flight:noop,foot:noop,plant:noop}},
    $:id=>el[id]??={textContent:'',hidden:true,pause:noop,dataset:{},firstElementChild:{style:{}}},
    preciseTime17:t=>t.toFixed(2),cardsWon:()=>0,queue6:noop,storeV:noop,persist6:noop,
    showHUD:noop,statusBar:noop,hud:noop,voice:noop,toast:noop,sample:noop,syncAudio:noop,unlock:noop,scoreMusic:noop,
    ribbon:noop,save:noop,effect:noop,pulse:noop,avatar:noop,extra6:{ghost:{},runs:0},
    clearInterval:noop,mixTimer:0,pause:()=>{w.state='paused'}
  });
  sim.runInContext(w);
  if(enable('prior')){
    w.extra6.ghost[runner]={pace26:135,time:52,bestMedal20:3,points:[[0,0,0],[52,1200,0]]};
    assert(w.validTrace24(w.extra6.ghost[runner]));
    assert.equal(w.runnerTime23(runner),0);
    assert.equal(w.ghostFor23(runner),null);
  }
  return w;
}
export {rig,runners};
if(enable('probes')){
  const probe=runners.map(runner=>{
    const w=rig(runner),{g}=w;
    w.step(.01);
    const initial=g.velocity;
    w.jump();
    const first=g.v;
    for(let i=0;i<25;++i)w.step(.01);
    w.jump();
    const second=g.v;
    let height=g.y;
    for(let i=0;i<145&&g.jumps;++i){
      w.step(.01);
      height=Math.max(height,g.y);
    }
    assert.equal(g.jumps,0);
    w.events({kind:'pad',x:g.scroll,w:132,h:49},0);
    const pad=g.v;
    w.hit(0);
    const recovery=g.hit,health=g.hp;
    return {runner,initial,first,second,height,pad,recovery,health};
  });
  console.table(probe);
  if(enable('verify')){
    const [{runner:_,...first}]=probe;
    for(const {runner,...row} of probe)assert.deepEqual(row,first,runner+' has different movement');
  }
}
// Aim the peak of a standard held jump at each authored obstacle's center.
// Take normal pad bounces on their own and treat both bale halves as one.
function drive(w,tape){
  const {g}=w, commands=[],incidents=[],course=[],powers=[];
  let i=0,tick=0;
  const seen=new WeakSet();
  while(w.state==='run' && tick<12000){
    let next=null;
    if(!tape){
      for(const o of g.items){
        if(o.dead||o.tail||o.bounce14||seen.has(o)||w.FrogTrail14.info[o.kind]?.type!=='hazard')continue;
        const d=o.x+(o.pair?39:0)-g.scroll;
        if(d<=0)continue;
        if(!next||d<next.d)next={o,d};
      }
      const use=enable('signature'), ready=g.charge===12&&!g.boost&&!g.jumps;
      const activate=()=>{w.power();powers.push([tick,g.zone,Math.round(g.m)])};
      const leap=use&&ready&&g.runner==='Frog'&&next?.o.kind==='apple';
      const guard=use&&g.runner==='Tortoise'&&(next?.o.kind==='apple'||next?.o.pair);
      const aim=leap ? .64 : (g.perfect9||0)>=precisionGoal ? .36 : .502;
      if(ready&&(enable('charged')||use&&['Blaze','Green Frog'].includes(g.runner)))activate();
      if(next&&next.d/(g.velocity||g.speed)*g.pace26<=aim&&!g.jumps){
        seen.add(next.o);
        if(leap || guard && ready) activate();
        else if(!guard || !(g.boost>1)) {w.jump();commands.push(tick)}
      }
    }else if(tape[i]===tick){w.jump();commands.push(tick);i++}
    const hits=g.hits;
    w.step(.01);
    if(enable('verify')) course.push([g.m,g.time,g.velocity,g.y,g.v,g.jumps,g.charge,g.boost,
      g.hp,g.hits,g.score,g.coins,g.chain,g.perfect9,g.pads,g.clean,g.rails20,g.zone]);
    if(g.hits>hits)incidents.push([tick,Math.round(g.m),g.lastImpact9]);
    tick++;
  }
  const {runner,hits,retries,coins,score,clean,hp}=g;
  const result={runner,meters:Math.floor(g.m),seconds:+g.time.toFixed(2),jumps:g.inputs20,powers:g.dashes,
    precision:g.perfect9||0,hits,retries,clean,hp,coins,banked:g.banked20||0,score,
    medal:g.scorecard24?.title?.split(' ')[0]||w.state};
  if(enable('trace'))console.log(runner,{commands,powers,incidents,targets:w.goals[runner]});
  if(enable('signature')){
    const p=w.earnedStats;
    result.feat=runner==='Blaze'?'Fast '+p.fast:runner==='Tortoise'?p.blocks+' blocks':runner==='Green Frog'?p.snags+' catches':powers.length+' leap';
    if(enable('verify')){
      assert(g.dashes>0);
      if(runner==='Blaze'){assert(p.fast);assert(p.master&32);assert(g.time<60)}
      if(runner==='Green Frog')assert(p.snags>0);
      if(runner==='Tortoise')assert(p.blocks>0);
    }
  }
  if(enable('prior')){
    const record=w.extra6.ghost[runner];
    assert.equal(record.priorTime36,52);
    assert.equal(record.bestMedal20,3);
    assert.equal(record.time,g.time);
  }
  if(enable('verify'))assert(w.ghostFor23(runner),'Missing Cup ghost for '+runner);
  return {commands,result,course};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const baseline=drive(rig(runners[0]));
const runs=[baseline,...runners.slice(1).map(name=>drive(rig(name),enable('adaptive')||enable('signature')?null:baseline.commands))];
console.table(runs.map(run=>run.result));
if(enable('verify')){
  for(const {result:{runner,...r},course} of runs){
    const {runner:_,...first}=baseline.result;
    if(!enable('signature')){
      assert.equal(course.length,baseline.course.length);
      course.forEach((step,i)=>assert.deepEqual(step,baseline.course[i],runner+' at tick '+i));
      assert.deepEqual(r,first, runner+' diverged from Frog');
      assert.equal(r.powers,0);
    }
    assert.equal(r.meters,1200);assert.equal(r.hits,0);
    assert.equal(r.clean,12);assert(r.precision>=14);assert.equal(r.banked,r.coins);
    if(enable('gold'))assert.equal(r.medal,'Gold');
  }
  console.log((enable('signature')?'Verified each power':'Verified '+baseline.course.length+' simulation ticks per runner')+' with valid personal ghosts.');
}
}
