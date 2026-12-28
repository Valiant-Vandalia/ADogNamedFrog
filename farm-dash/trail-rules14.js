/* Shared, viewport-independent descriptions for the existing trail objects. */
'use strict';
(()=>{
 const info=Object.freeze({
  hay:{type:'hazard',title:'Hay bale',action:'Jump',effect:'Costs one heart'},
  crate:{type:'hazard',title:'Crate',action:'Jump',effect:'Costs one heart'},
  log:{type:'hazard',title:'Wide bale',action:'Jump early',effect:'Costs one heart'},
  pool:{type:'hazard',title:'Deep water',action:'Jump or bounce',effect:'Costs one heart'},
  apple:{type:'hazard',title:'Falling bale',action:'Watch the drop',effect:'Costs one heart'},
  puddle:{type:'effect',title:'Mud',action:'Jump or cross',effect:'Slows you briefly'},
  pad:{type:'reward',title:'Lily pad',action:'Stay low',effect:'Bounces you over water'},
  rail:{type:'effect',title:'Fence rail',action:'Land on top',effect:'Or run underneath'},
  coin:{type:'reward',title:'Paw coin',action:'Collect',effect:'+1 coin and power'},
  carrot:{type:'reward',title:'Carrot',action:'Collect',effect:'Restores a heart or adds power'},
  light:{type:'reward',title:'Firefly',action:'Collect',effect:'+2 power'},
  pile:{type:'reward',title:'Leaf pile',action:'Run through',effect:'+5 power'},
  star:{type:'reward',title:'Golden star',action:'Collect',effect:'+100 points and power'},
  baby:{type:'reward',title:'Duckling',action:'Collect',effect:'Joins your trail'},
  basket:{type:'reward',title:'Supplies',action:'Collect',effect:'+100 points and power'}
 });
 const radius=o=>o.kind==='apple'?31:o.kind==='puddle'?86:o.kind==='pad'?52:
   o.kind==='rail'?(o.w||0)*.5:['hay','crate','log','pool'].includes(o.kind)?(o.w||0)*(o.kind==='pool'?.38:.36)-(o.inset23||0):0;
 const offset=o=>o.pair?o.inset23||0:o.tail?-(o.inset23||0):0;
 // Keep the total contact time of broad, rounded objects below 0.352s in
 // slow lanes. A pair keeps its inside edges and receives equal outer insets.
 // Freeze this at generation so a sprint cannot resize the obstacle mid-jump.
 function shape(o,pace){
  const paired=o.pair||o.tail,half=radius(o)+(paired?39:0);
  if(half>.176*pace)o.inset23=(half-.176*pace)/(paired?2:1);
  return o
 }
 // Time all eight encounters in course seconds. Spacing gets tighter near
 // the end. The camera, runner choice, cosmetics and sound never choose a route.
 // The public trail has a world velocity. The action designer used a
 // different clock to position triggers relative to the jump trajectories.
 // Scale position and gravity together to preserve those landing windows.
 const publicSpeeds27=[360,325,347,397,330,350];
 const courseSpeeds27=[444,421,391,397,430,450];
 const trailPositions27=[
  [950,1990,3010,3890,4820,5720,6530,7450],
  [835,1910,2740,3780,4710,5470,6450,7350],
  [915,1820,2890,3820,4745,5650,6550,7450],
  [930,1980,2890,3920,4700,5670,6480,7420],
  [1000,2030,2890,3890,4730,5700,6510,7440],
  [990,2000,2970,3890,4760,5700,6540,7440]
 ];
 function buildTrail(id,assisted,pace){
  const speed=courseSpeeds27[id],items=[],targets=[];
  // The public trails used identical speeds in both settings. Little
  // Paws gets earlier prompts, wider boards and larger contact windows.
  const factor=publicSpeeds27[id]*pace/speed;
  for(const [i,x] of trailPositions27[id].entries()){
   const q={x,i,moves:[],armed:false,launched:false};
   targets.push(q);
   const add=(kind,x,y,w=0,h=0,extra)=>{const o={kind,x,y,w,h,...extra};items.push(o);return o};
   // Move times are desired takeoffs, NOT scoring windows. Only physical
   // contact with the trigger and star matters, including with coach off.
   const move=(at,action,title,needsKey=false)=>q.moves.push({at,action,title,needsKey});
   const coin=(dx,y)=>add('coin',x+dx,y);
   const key={key27:i};
   if(id===0){
    // A gentler first spring leaves room to push off the pad in midair.
    const air=[.86,.92,.78,1,.85,1.03,.76,.95][i];
    q.trigger=add('pad',x-air*speed+52,0,144,49,key);
    q.y=[331,348,335,349,343,351,334,359][i];
    move(.444,'Jump again','Bounce',true);
    coin(-136,219);coin(120,274)
   }else if(id===1){
    q.low=[true,false,true,true,false,false,true,false][i];
    q.y=q.low?115:219;
    move(q.low?.313:.487,q.low?'Tap':'Hold',q.low?'Low ring':'High ring');
    coin(-98,q.low?83:177);coin(98,q.low?83:177)
   }else if(id===2){
    const h=[91,108,96,122,105,127,114,132][i];
    q.trigger=add('rail',x-.69*speed,0,assisted?425:380-i*9,h,{...key,railGoal20:true});
    q.y=h+201;
    move(1.56,'Jump','Rafter');
    move(.455,'Jump','From rail',true);
    coin(-300,h+53);coin(-218,h+53);coin(-104,h+162);coin(106,h+156)
   }else if(id===3){
    const wind=[.94,.83,1.02,.88,.81,.99,.845,.945][i];
    q.trigger=add('pile',x-wind*speed+48,0,133,72,key);
    q.y=[292,314,302,313,309,298,320,316][i];
    q.sway=[22,-16,31,-35,26,-34,36,-30][i];
    move(.547,'Jump','Leaf gust',true);
    coin(-203,76);coin(-116,233);coin(110,261);coin(183,182)
   }else if(id===4){
    // Meet the lead light on foot, in a leap, or at double-jump height.
    // The smaller trailing firefly still pays power like an ordinary one.
    const sequence=['rise','land','rise','climb','land','climb','rise','climb'][i];
    q.fire=sequence;
    if(sequence==='rise'){
     q.trigger=add('light',x-.907*speed,54,0,0,key);
     q.y=208;move(.46,'Jump','Lit star',true)
    }else if(sequence==='land'){
     q.trigger=add('light',x-.762*speed,205,0,0,key);
     q.y=56;move(1.22,'Jump','Firefly')
    }else{
     q.trigger=add('light',x-.493*speed,202,0,0,key);
     q.y=336;move(.935,'Jump','Firefly');move(.439,'Jump again','Lit star',true)
    }
    add('light',x+105,sequence==='land'?54:q.y-45)
   }else{
    // A reduced gravitational pull extends both the ascent and the descent.
    const high=[false,true,false,true,true,false,false,true][i];
    q.y=high?359:252;
    q.sway=high?16:-22;
    if(high){move(.963,'Jump','Moonrise');move(.43,'Jump again','High star')}
    else move(.625,'Jump','Moonrise');
    for(const dx of [-180,-90,90,180])coin(dx,Math.max(52,q.y-(high?109:84)*(dx/180)**2))
   }
   add('star',x,q.y,0,0,{trail27:i})
  }
  items.push({kind:'exit',x:7820,y:0});
  return {id,speed,factor,targets,items,earned:0,missed:0,next:0}
 }
 function trailCue(run){
  const t=run.trail27,q=t.targets[t.next];
  if(!q)return null;
  const eta=(q.x-run.scroll)/t.speed;
  const move=q.moves.find(m=>!m.used&&eta>=m.at-.23);
  const kind=['pad','star','rail','pile','light','star'][t.id];
  const cue=(action,title,effect,go=false)=>({action,title,effect,type:'effect',go27:go,kind});
  if(!move){
   if(q.fire==='land'&&q.armed&&eta>.16)return cue('Land','Low star','Stay on the ground');
   return null
  }
  const delay=move.at+(run.assisted?.31:.23)*t.factor;
  if(move.needsKey&&!q.armed){
   if(eta<move.at-.03)return null;
   if(t.id===0)return cue('Stay low','Lily pad','Bounce first, then tap');
   if(t.id===2)return cue('Land','Rafter','Leap from the boards');
   if(t.id===3)return cue('Run through','Leaves','Then ride the gust');
   if(q.fire==='rise')return cue('Stay low','Firefly','Light the star first');
   return null
  }
  if(eta>delay){
   if(t.id===1)return cue('Ready',move.title,q.low?'A quick tap':'Hold for height');
   return cue('Ready',move.title,['Wait for the bounce','',move.needsKey?'Lift off again':'Land on the boards','Run through the leaves','Follow the glow','Float a little longer'][t.id])
  }
  return cue(move.action,move.title,t.id===1?(q.low?'Let go right away':'Keep pressing Jump'):'',true)
 }
 function cue(run,{mode='run',intro=false}={}){
  if(!run||run.wait>0||run.transition||!Array.isArray(run.items))return null;
  if(run.side!=null&&run.trail27)return trailCue(run);
  // Estimate in course seconds so the prompt follows the actual jump arc.
  // Physical recovery / boost timers still count real seconds.
  const pace=run.pace26||1;
  const speed=Math.max(1,(run.velocity||run.speed||1)/pace);
  // Estimate arrival past the end of a sprint, slip or precision burst.
  // Extrapolating the current speed alone can move a cue after it appears.
  const expires=(run.boost||run.slip||run.flow17||0)*pace;
  const cruise=run.boost?run.speed/pace:run.slip?speed/.78:run.flow17?speed/(mode==='run'?1.045:1.075):speed;
  const arrival=distance=>{
   const t=distance/speed;
   if(!expires||t<=expires||!cruise)return t;
   return expires+(distance-speed*expires)/cruise
  };
  let best=null,rank=-1,high=null;
  for(const o of run.items){
   const d=info[o.kind];if(!d||o.dead||o.tail||o.cleared)continue;
   const near=o.x+offset(o)-run.scroll-radius(o),eta=arrival(near);
   if(!Number.isFinite(eta)||eta<0||eta>1.75)continue;
   // A required high pickup gets two separate prompts. Its own hazard (the
   // wide bale under the last firefly) uses this same double-jump approach.
   if(run.challenge24?.high===o.kind&&o.y>260&&(!high||eta<high.eta)){
    high={kind:o.kind,eta,...d,high24:true,x:o.x}
   }
   // A pad immediately before its pool provides the intended safe route.
   if(o.kind==='rail'&&o.railGoal20&&(o.landed20||o.h>170))continue;
   // The required rail landing is also the way over this particular
   // bale. Avoid asking for a second jump after committing to the rail.
   if(o.underRail29&&(run.y>=116||run.items.some(r=>r.railGoal20&&r.x===o.x&&run.scroll<=r.x-radius(r))))continue;
   if(o.kind==='pool'&&o.bounce14&&
      (run.y>o.h*.68||run.items.some(p=>p.kind==='pad'&&!p.dead&&p.x>=run.scroll-52&&p.x<o.x&&o.x-p.x<260)))continue;
   if(d.type==='reward'&&!['pad','carrot'].includes(o.kind)&&!intro)continue;
   const r=d.type==='hazard'||o.kind==='pad'?3:d.type==='effect'?2:1;
   // A paired bale needs one jump covering both pieces.
   const span=radius(o)*2+(o.pair?78-2*offset(o):0);
   if(r>rank||r===rank&&eta<best.eta){
    const leave=arrival(near+span);
    best={kind:o.kind,eta,span,leave,x:o.x,highArc25:o.highArc25,...d};rank=r
   }
  }
  if(high&&(!best||best.type!=='hazard'||best.x>=high.x)){
   // Keep a normal landing open after the prior obstacle. While airborne,
   // wait for the apex before asking for the second tap.
   const carrot=high.kind==='carrot';
   high.action=run.jumps>=2?'In the air':high.eta>(carrot?1.11:.94)?'Get ready':
    run.jumps===1?(high.eta<=(carrot?.76:.64)?'Jump again':'Get ready'):'Jump';
   high.effect=high.action==='Get ready'?'Two taps for height':high.action==='Jump'?'Tap again in the air':'';
   return high
  }
  if(!best)return null;
  if(run.challenge24?.powers===false){
   const effects={coin:'+1 paw coin',light:'Streak points',carrot:'Restores a heart',star:'+100 points',pile:'Run through the leaves'};
   if(effects[best.kind])best.effect=effects[best.kind]
  }
  if(best.kind==='rail'&&mode==='trial'&&run.items.some(o=>o.railGoal20)){
   best.action=best.eta>.27?'Get ready':'Jump onto rail';
   best.effect='Land on two rails'
  }
  const safety=Math.max(0,run.hit||0,run.boost>0&&run.runner!=='Green Frog'?run.boost+.85/pace:0);
  if(best.type==='hazard'&&!run.practice25&&safety*pace>best.eta+.045){
   best.action='Protected';best.effect=run.hit>0?'Recovery is active':run.runner==='Tortoise'?'Shell Guard is active':'Dash protection is active';
  }else if(best.type==='hazard'){
   // Allow 118 ms more response time than V22. Keep the far edge
   // inside a quick tap's descent even on the slowest wide crossings.
   const spanTime=best.leave-best.eta;
   // Two late presses move only the next warnings earlier, for this
   // race. If a jump then lands too soon we restore the regular timing.
   const lead=(mode==='cup'&&run.lateCues23===2?.115:0)+.12*(pace-1);
   // Use front contact for assisted reactions. Long crossings get a
   // slightly earlier cue and the corresponding extra time on descent.
   // Warn earlier for long curves and wide crossings. The coins show
   // the line for a centered leap. A quick response still clears safely.
   const wide=best.highArc25&&(best.highArc25>1||spanTime>.25||best.kind==='apple');
   const assistedAt=wide ? Math.max(.775,.915-spanTime/2) : .645+Math.min(.05,spanTime*.15);
   // At race pace, a wide obstacle had less than 350 ms of real
   // reaction time once the 20 ms HUD cadence and takeoff are counted.
   // Allow a normal delayed tap to clear the leading edge. The slower
   // One Step course uses the same forgiving prompts as Little Paws.
   const minLead=pace*.375+.09;
   const jumpAt=run.assisted||mode==='step' ? assistedAt :
    wide ? .835-spanTime/2 : Math.max(minLead,Math.min(.648-spanTime/2+lead,(lead>.1?.91:.81)-spanTime));
   if(best.kind==='log')best.action='Jump';
   if(best.kind==='apple'||best.kind==='pool')best.action='Jump';
   if(best.eta>1.05)best.action='Ahead';
   else if(best.eta>jumpAt)best.action='Get ready';
   else if(run.jumps>=2)best.action='In the air';
   else if(run.jumps===1&&(run.descent25<1&&run.manualJump23||run.y+run.v*best.leave-710*best.leave**2>65))best.action='In the air';
   else if(run.jumps===1)best.action='Jump again';
   if(run.nonRanked||mode==='step')best.effect='Resets your streak';
  }
  return best;
 }
 globalThis.FrogTrail14=Object.freeze({info,radius,offset,shape,cue,buildTrail});
})();
