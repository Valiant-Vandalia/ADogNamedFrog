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
 function cue(run,{mode='run',intro=false}={}){
  if(!run||run.wait>0||run.transition||!Array.isArray(run.items))return null;
  const speed=Math.max(1,run.velocity||run.speed||1);
  // Estimate arrival past the end of a sprint, slip or precision burst.
  // Extrapolating the current speed alone can move a cue after it appears.
  const expires=run.boost||run.slip||run.flow17||0;
  const cruise=run.boost?run.speed:run.slip?speed/.78:run.flow17?speed/1.075:speed;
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
  const safety=Math.max(0,run.hit||0,run.boost>0&&run.runner!=='Green Frog'?run.boost+.85:0);
  if(best.type==='hazard'&&!run.practice25&&safety>best.eta+.045){
   best.action='Protected';best.effect=run.hit>0?'Recovery is active':run.runner==='Tortoise'?'Shell Guard is active':'Dash protection is active';
  }else if(best.type==='hazard'){
   // Allow 118 ms more response time than V22. Keep the far edge
   // inside a quick tap's descent even on the slowest wide crossings.
   const spanTime=best.leave-best.eta;
   // Two late presses move only the next warnings earlier, for this
   // race. If a jump then lands too soon we restore the regular timing.
   const lead=mode==='cup'&&run.lateCues23===2?.145:0;
   // Use front contact for assisted reactions. Long crossings get a
   // slightly earlier cue and the corresponding extra time on descent.
   // Warn earlier for long curves and wide crossings. The coins show
   // the line for a centered leap. A quick response still clears safely.
   const wide=best.highArc25&&(best.highArc25>1||spanTime>.25||best.kind==='apple');
   const assistedAt=wide ? Math.max(.775,.915-spanTime/2) : .645+Math.min(.05,spanTime*.15);
   const jumpAt=run.assisted ? assistedAt :
    wide ? .835-spanTime/2 : Math.min(.648-spanTime/2,.83-spanTime)+lead;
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
 globalThis.FrogTrail14=Object.freeze({info,radius,offset,shape,cue});
})();
