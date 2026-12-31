// Tie the actual films to settled game results and check each against the
// current judges. Regenerate from the private capture kit after a fresh run.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=(file,encoding='utf8')=>readFileSync(new URL('../farm-dash/'+file,import.meta.url),encoding);
const game=read('game.js'), school=read('academy31.js');
function part(s,from,to){
  const i=s.indexOf(from),j=s.indexOf(to,i+from.length);
  assert(i>=0 && j>i,from);
  return s.slice(i,j);
}
const course=vm.runInNewContext([
  part(game,'const RACE_PACE26','const p='),
  part(game,'const names=','const medals='),
  part(read('v6.js'),'const extraTrials=','for(const trial of trials)'),
  part(game,'const thresholds=','function challengeNotes24('),
  '({RACE_PACE26,cast,trials,raceRank,trialRank20,challengeSkill24})'
].join('\n'));
const clips=JSON.parse(part(school,'/* verified films */',';\n').split('*/')[1]);
const runs=[
  // BEGIN SETTLED RUNS
  ["cup-0","ce412f2b9df5602739c72b5af89509cc2d753ba3e41b0c11bf7bbcc4f0cc2b8b",2036,{"gold":true,"rank":3,"seconds":63.87,"meters":1200,"jumps":32,"hits":0,"coins":215,"skill":31,"powers":1,"clean":12,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold finish!","precision":29,"arcs":31,"highArcs":0,"rails":2,"carrots":0,"stars":3,"leaves":3,"ducks":3,"pads":4,"lights":2,"hp":3,"pondClears":0,"clears":28}],
  ["cup-1","9652a6cea71362cc0f9fb2c139f044fef1175f8e7a4804e08b99c8e0c465b917",1891,{"gold":true,"rank":3,"seconds":59.04,"meters":1200,"jumps":33,"hits":0,"coins":218,"skill":31,"powers":12,"clean":12,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold finish!","precision":28,"arcs":31,"highArcs":0,"rails":2,"carrots":0,"stars":3,"leaves":3,"ducks":3,"pads":4,"lights":2,"hp":3,"pondClears":0,"clears":28}],
  ["cup-2","3f1b6a53bfb650e136c2a9c867700bf23421c350e902d229153d6e52171abf09",2036,{"gold":true,"rank":3,"seconds":63.87,"meters":1200,"jumps":33,"hits":0,"coins":241,"skill":31,"powers":9,"clean":12,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold finish!","precision":29,"arcs":32,"highArcs":0,"rails":2,"carrots":1,"stars":3,"leaves":3,"ducks":3,"pads":4,"lights":2,"hp":3,"pondClears":0,"clears":28}],
  ["cup-3","a98de8062d874c47dc88cb110a2d91a7b72970921a45f39d983489296d0c7846",2045,{"gold":true,"rank":3,"seconds":64.19,"meters":1200,"jumps":26,"hits":0,"coins":205,"skill":26,"powers":4,"clean":12,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold finish!","precision":24,"arcs":28,"highArcs":0,"rails":2,"carrots":0,"stars":3,"leaves":3,"ducks":3,"pads":4,"lights":1,"hp":3,"pondClears":0,"clears":23}],
  ["trial-0","5327dcd9fd938c9bb445009dc978a9e63c1cb2893b0de930441cd11df3aa0c44",425,{"gold":true,"rank":3,"seconds":10.19,"meters":150,"jumps":3,"hits":0,"coins":27,"skill":3,"powers":0,"clean":1,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":3,"arcs":2,"highArcs":0,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":3}],
  ["trial-1","7c6309d2c99c8843f4f0d9f6efab28ea2b3ab90975e49e25932b633b44079249",705,{"gold":true,"rank":3,"seconds":19.53,"meters":300,"jumps":8,"hits":0,"coins":61,"skill":7,"powers":0,"clean":3,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":8,"arcs":8,"highArcs":7,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":1,"lights":0,"hp":3,"pondClears":0,"clears":8}],
  ["trial-2","d3dfe1ab9ce15722900c60d36e8d013a91e18d834f75135eaea8e7712fc43b5c",719,{"gold":true,"rank":3,"seconds":19.99,"meters":300,"jumps":7,"hits":0,"coins":39,"skill":3,"powers":0,"clean":3,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":7,"arcs":3,"highArcs":3,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":2,"hp":3,"pondClears":0,"clears":7}],
  ["trial-3","05c9a0d0e04b05d5ee48c7df8c8a82f288dec11d5e0836cd4aafda60d164c74e",885,{"gold":true,"rank":3,"seconds":25.51,"meters":400,"jumps":4,"hits":0,"coins":75,"skill":4,"powers":0,"clean":4,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":4,"arcs":16,"highArcs":4,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":12,"lights":0,"hp":3,"pondClears":4,"clears":4}],
  ["trial-4","67f8a5e4dc4edacfd34b56d66d8bbf197cb0dd8e917253c564b1071997595b28",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":3,"hits":0,"coins":18,"skill":1,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":1,"arcs":0,"highArcs":0,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":3,"hp":3,"pondClears":0,"clears":2}],
  ["trial-5","64dac1a5308c5ae33581e0b1155f6c89679f0f0241569a9f09fb1414b690312e",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":6,"hits":0,"coins":19,"skill":6,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":6,"arcs":6,"highArcs":6,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":6,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":0}],
  ["trial-6","bb7f38fe705329995d805a2c5588d58c6dd5af0b152188ba573cdb3f7eeb3f32",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":5,"hits":0,"coins":27,"skill":3,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":5,"arcs":5,"highArcs":3,"rails":0,"carrots":0,"stars":3,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":1,"pondClears":0,"clears":5}],
  ["trial-7","6376bb1ce243883f8e5d7d9a14d60762ef6ddb5b35dff37bdaee285a9b016b73",1214,{"gold":true,"rank":3,"seconds":36.47,"meters":600,"jumps":10,"hits":0,"coins":101,"skill":6,"powers":0,"clean":6,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":8,"arcs":10,"highArcs":6,"rails":0,"carrots":0,"stars":0,"leaves":3,"ducks":0,"pads":4,"lights":2,"hp":3,"pondClears":0,"clears":8}],
  ["trial-8","77a670bf23866c747480f9b2234b059249313368bc7765e84a963022f0b6901f",476,{"gold":true,"rank":3,"seconds":11.87,"meters":200,"jumps":6,"hits":0,"coins":48,"skill":6,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":6,"arcs":6,"highArcs":6,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":6}],
  ["trial-9","e134afef12c5eff41348f2ae05afb87b2fb87f89779c88fc9342f3f7fbc9134b",717,{"gold":true,"rank":3,"seconds":19.91,"meters":300,"jumps":12,"hits":0,"coins":52,"skill":2,"powers":0,"clean":3,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":0,"arcs":9,"highArcs":0,"rails":0,"carrots":2,"stars":0,"leaves":0,"ducks":0,"pads":1,"lights":0,"hp":3,"pondClears":0,"clears":8}],
  ["trial-10","d240ae74253c57017cc659e2962f5e4b7f2594eafce57471dae2d548390b0c62",326,{"gold":true,"rank":3,"seconds":6.89,"meters":100,"jumps":3,"hits":0,"coins":22,"skill":3,"powers":0,"clean":1,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":3,"arcs":2,"highArcs":0,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":3}],
  ["trial-11","22a969359a15007ac910d8440316a42c5fde3a2138c765234a6851adb912386e",326,{"gold":true,"rank":3,"seconds":6.89,"meters":100,"jumps":2,"hits":0,"coins":16,"skill":2,"powers":0,"clean":1,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":0,"arcs":2,"highArcs":2,"rails":0,"carrots":0,"stars":0,"leaves":3,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":0}],
  ["trial-12","c10400b47cefbbdaf367b2ea7c812f42ad17d84e7f64a4e36cc1b74825016e32",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":2,"hits":0,"coins":36,"skill":2,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":2,"arcs":8,"highArcs":2,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":6,"lights":0,"hp":3,"pondClears":2,"clears":2}],
  ["trial-13","e6a887b0df017d0648f669ad7b5e17097038d06e187f950a1ab83774bee47be2",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":6,"hits":0,"coins":21,"skill":6,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":6,"arcs":6,"highArcs":6,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":6,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":0}],
  ["trial-14","d88c706bd2e248c2dedee37f003354b090ab228d5bb522d1153bf544dbe24ab2",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":4,"hits":0,"coins":36,"skill":4,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":4,"arcs":0,"highArcs":0,"rails":4,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":4}],
  ["trial-15","1ba47be58d1ef15d8e625de9a9ca6fafefff509330134e4c8836896005efc660",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":14,"hits":0,"coins":20,"skill":6,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":6,"arcs":6,"highArcs":0,"rails":0,"carrots":4,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":6}],
  ["trial-16","4ecab042ed1449b963aefaf53259bca2ae75373d28895da2be31b6bc18167ccd",338,{"gold":true,"rank":3,"seconds":7.27,"meters":100,"jumps":3,"hits":0,"coins":19,"skill":3,"powers":0,"clean":1,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":3,"arcs":3,"highArcs":3,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":3}],
  ["trial-17","3fcd0ae1d4c6cd5f213be1d0f4de01282d866176bd9692e03bd52afbb053f1d8",522,{"gold":true,"rank":3,"seconds":13.41,"meters":200,"jumps":6,"hits":0,"coins":20,"skill":6,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":6,"arcs":6,"highArcs":6,"rails":0,"carrots":0,"stars":6,"leaves":0,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":6}],
  ["trial-18","7f8f75dfdbd760d13fedd1e029fdd886b895e7de692cdc80327403ea3a78060f",499,{"gold":true,"rank":3,"seconds":12.66,"meters":200,"jumps":5,"hits":0,"coins":33,"skill":5,"powers":0,"clean":2,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":3,"arcs":5,"highArcs":5,"rails":0,"carrots":0,"stars":0,"leaves":3,"ducks":0,"pads":0,"lights":0,"hp":3,"pondClears":0,"clears":3}],
  ["trial-19","1297abe749ecb80c6703aee43eb347b09fc329f90ec258acd04a71ed06189255",883,{"gold":true,"rank":3,"seconds":25.44,"meters":400,"jumps":8,"hits":0,"coins":69,"skill":4,"powers":0,"clean":4,"retries":0,"shortcuts":0,"assisted":false,"nonRanked":false,"settled":true,"played":true,"goal":true,"medal":"Gold","precision":8,"arcs":7,"highArcs":4,"rails":0,"carrots":0,"stars":0,"leaves":0,"ducks":0,"pads":1,"lights":0,"hp":3,"pondClears":0,"clears":8}]
  // END SETTLED RUNS
];
test('School movies match their file versions, settlement, published times and skill chapters',()=>{
  assert.equal(course.RACE_PACE26,135,'Recapture the Academy at the new release pace');
  assert.doesNotMatch(school,/Earlier rules/i);
  assert.equal(runs.length,24);
  assert.deepEqual(runs.map(r=>r[0]),['cup','trial'].flatMap((k,i)=>Array.from({length:i?20:4},(_,n)=>k+'-'+n)));
  for(const [key,hash,frames,r] of runs){
    const clip=clips[key], [kind,index]=key.split('-'), i=Number(index);
    const data=read('academy31/g38/'+key+'.mp4',null);
    assert.equal(createHash('sha256').update(data).digest('hex'),hash,key);
    assert.equal(clip.version,'g38-'+hash.slice(0,12),key);
    const mv=data.indexOf('mvhd');
    assert.ok(mv>0 && data.indexOf('mdat')>mv && data[mv+4]===0,key);
    const duration=data.readUInt32BE(mv+20)/data.readUInt32BE(mv+16);
    assert.ok(Math.abs(duration-clip.duration)<.002 && Math.abs(duration-frames/30)<.002,key);
    assert.ok(r.gold && r.goal && r.settled && r.played && !r.assisted && !r.nonRanked && !r.hits && !r.retries,key);
    assert.equal(clip.cue,clip.cues[0].time,key);
    const kinds=new Set(clip.cues.map(q=>q.kind));
    assert.equal(kinds.size,clip.cues.length,key);
    assert.ok(clip.cues.every(q=>q.label && q.time>=0 && q.time<1+r.seconds),key);
    if(kind==='cup'){
      assert.equal(r.meters,1200,key);
      assert.ok(r.powers>0 && r.clean===12,key);
      assert.equal(course.raceRank(course.cast[i],r.seconds,r.skill),3,key);
      assert.equal(clip.result,'Gold · '+r.seconds.toFixed(2)+' s · '+r.skill+' precise',key);
    }else{
      const t=course.trials[i];
      assert.equal(r.meters,t[3],key);
      const run={...r,m:r.meters,done:r.settled,played23:r.played,dashes:r.powers,inputs20:r.jumps,
        perfect24:r.precision,arcs9:r.arcs,highArcs25:r.highArcs,rails20:r.rails,babies:r.ducks,
        pondClears20:r.pondClears,clears20:r.clears,starCount:r.stars,leafCount:r.leaves};
      const skill=course.challengeSkill24(t[5],run);
      const cue={highArcs:'highArcs',arcs:'coins',precision:'precision',rails:'rail',carrots:'carrots'}[skill.key];
      assert.ok(kinds.has(cue) && kinds.has('jump'),key);
      assert.equal(skill.got,r.skill,key);
      assert.equal(course.trialRank20(i,run),3,key);
      assert.equal(clip.title,t[0],key);
      assert.ok(clip.result.startsWith('Gold · '+r.coins+' coins · ') && clip.result.includes(r.jumps+' jumps'),key);
    }
  }
});

// Drive the real player with a deterministic clock. The browser can go silent
// without reporting an error if the server stops in the middle of a response.
test('Racing School releases stalled streams, retries and leaves paused films alone',()=>{
  const timers=new Map(), elements=[];
  let close,serial=0;
  function tick(){
    const due=[...timers.values()];timers.clear();
    for(const callback of due)callback()
  }
  function create(tag){
    const el={
      tag,children:[],classList:{add(){},contains(){return false}},
      append(...nodes){this.children.push(...nodes)},
      replaceChildren(...nodes){this.children=nodes},
      setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
      remove(){this.removed=true}
    };
    if(tag==='video')Object.assign(el,{
      paused:true,ended:false,currentTime:0,readyState:0,
      play(){this.paused=false;this.onplay()},pause(){this.paused=true;this.onpause()},load(){this.reset=true}
    });
    elements.push(el);return el
  }
  const env={
    window:{story31:{open(title,cleanup){close?.();close=cleanup;return create('dialog')}}},
    document:{createElement:create,body:create('body'),hidden:false},
    avatar:()=>'',cast:['Frog'],reduced:false,matchMedia:()=>({matches:false}),
    setTimeout(fn,delay){assert.equal(delay,12000);timers.set(++serial,fn);return serial},
    clearTimeout(id){timers.delete(id)}
  };
  vm.runInNewContext(school,env);
  const video=()=>elements.findLast(n=>n.tag==='video');
  const retry=()=>elements.findLast(n=>n.textContent==='Load again');
  env.window.academy31.film('cup',0);
  const first=video();
  assert.equal(first.src,'academy31/g38/cup-0.mp4?v='+clips['cup-0'].version);
  tick();
  assert(first.paused && first.reset && !first.src);
  assert(retry());
  retry().onclick();
  const second=video();
  assert.notEqual(first,second);
  second.currentTime=1.25;
  tick();
  assert(!second.paused && second.src);
  second.pause();tick();
  assert(second.src && !second.reset && !timers.size);
  second.play();tick();
  assert(!second.src && second.reset);
  env.reduced=true;retry().onclick();
  assert(video().paused && !timers.size);
  video().play();close();
  assert(!timers.size && video().paused && !video().src)
});
