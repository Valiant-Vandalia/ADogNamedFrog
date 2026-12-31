/* V14 presentation and controls for the existing farm, trails and storybook. */
'use strict';
window.installFarmPolish14=function(bridge){
 const make=(tag,id,html='')=>{const el=document.createElement(tag);el.id=id;el.innerHTML=html;return el};
 const data=bridge.data,narr=bridge.narr;
 const wood=imageEntry11('world/mesh-hd/house-boards.webp').im;
 const straw=art.hay;
 function path(c,points){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 }
 function fill(c,points,color,texture){
  c.save();path(c,points);c.fillStyle=color;c.fill();c.clip();
  if(texture?.complete&&texture.naturalWidth){
   c.globalAlpha=.52;c.drawImage(texture,0,0,100,100);c.globalAlpha=1
  }
  c.restore();path(c,points);c.strokeStyle='#563319';c.lineWidth=2.4;c.lineJoin='round';c.stroke()
 }
 // The crate has plank rails and a brace. The wide bale has a rounded
 // cross-section and binding, matching their existing collision footprints.
 window.drawHazard14=(c,kind,x,base,w,h)=>{
  c.save();c.translate(x-w/2,base-h);c.scale(w/100,h/100);
  if(kind==='crate'){
   fill(c,[[4,17],[77,9],[97,23],[96,91],[77,98],[4,91]],'#915325',wood);
   fill(c,[[4,17],[77,9],[97,23],[24,32]],'#ba8041',wood);
   fill(c,[[77,9],[97,23],[96,91],[77,98]],'#75401e',wood);
   fill(c,[[4,17],[77,24],[77,98],[4,91]],'#a86b30',wood);
   c.strokeStyle='#65421f';c.lineWidth=1.6;
   for(const x of [22,40,58]){c.beginPath();c.moveTo(x,22);c.lineTo(x,91);c.stroke()}
   for(const p of [
    [[5,19],[13,20],[13,91],[5,90]],[[68,25],[76,26],[76,97],[68,96]],
    [[6,18],[76,24],[76,33],[6,27]],[[6,82],[76,88],[76,97],[6,90]],
    [[13,79],[20,84],[68,37],[63,32]]
   ])fill(c,p,'#bd8643',wood);
   c.fillStyle='#5a3820';for(const [x,y] of [[10,24],[72,29],[10,86],[72,92]]){
    c.beginPath();c.ellipse(x,y,1.6,1.7,0,0,Math.PI*2);c.fill()
   }
  }else{
   c.beginPath();c.moveTo(23,13);c.bezierCurveTo(44,9,67,7,78,11);
   c.bezierCurveTo(99,17,103,70,88,87);c.bezierCurveTo(74,100,46,96,23,95);c.closePath();
   let grad=c.createLinearGradient(0,0,0,100);grad.addColorStop(0,'#edb744');grad.addColorStop(.48,'#cf8621');grad.addColorStop(1,'#9b571c');
   c.fillStyle=grad;c.fill();c.save();c.clip();if(straw?.complete&&straw.naturalWidth){
    c.globalAlpha=.44;c.drawImage(straw,25,52,111,80,12,9,88,91)
   }c.restore();c.strokeStyle='#865119';c.lineWidth=2.6;c.stroke();
   c.fillStyle='#dda73b';c.beginPath();c.ellipse(24,54,21,41,-.04,0,Math.PI*2);c.fill();c.stroke();
   c.strokeStyle='#a86922';c.lineWidth=2;
   for(let r=7;r<=17;r+=5){c.beginPath();c.ellipse(24,54,r,r*1.8,-.04,.2,Math.PI*1.87);c.stroke()}
   c.strokeStyle='#79521e';c.lineWidth=2.8;
   for(const x of [48,76]){c.beginPath();c.moveTo(x,12);c.bezierCurveTo(x+9,31,x+10,70,x+1,94);c.stroke()}
  }
  c.restore()
 };
 // Guide and live prompts share the in-game silhouettes. Keep just two
 // tiny reusable cue canvases. No base64 encoding or reads from pixels.
 const cueArt07=new Map();
 window.obstacleIcon07=kind=>{
  const icon=document.createElement('canvas');
  icon.width=132;icon.height=114;icon.setAttribute('aria-hidden','true');
  const c=icon.getContext?.('2d');
  if(!c)return null;
  window.drawHazard14(c,kind,66,109,128,kind==='crate'?110:100);
  return icon
 };
 const app=$('app'),jumpButton=make('button','jump14','<span aria-hidden="true">↑</span><b>Jump</b>');
 jumpButton.hidden=true;jumpButton.setAttribute('aria-label','Jump. Tap again in the air to double jump.');
 const coach=make('div','coach14');coach.hidden=true;coach.setAttribute('role','status');
 coach.setAttribute('aria-live','polite');coach.setAttribute('aria-atomic','true');app.append(jumpButton,coach);
 let lastCue='',nextCueAt=0;
 function hideTrail14(){
  app.removeAttribute('data-trail27');
  jumpButton.hidden=true;coach.hidden=true;lastCue='';nextCueAt=0;clearJump23()
 }
 const jumpLabel=jumpButton.querySelector('b');
 function trailUI14(){
  if(state!=='run'||!g||g.transition){hideTrail14();return}
  app.toggleAttribute('data-trail27',g.side!=null);
  if(jumpButton.hidden)jumpButton.hidden=false;
  if(jumpButton.dataset.air!==String(g.jumps))jumpButton.dataset.air=String(g.jumps);
  const label=g.wait>0?(g.queued?'Queued':g.wait<=jumpWindow07()?'Jump':'Ready'):g.jumps===1?'Double jump':g.jumps>=2?(g.buffer?'Queued':landingSoon23()?'Queue jump':'Landing'):'Jump';
  if(jumpLabel.textContent!==label){
   jumpLabel.textContent=label;
   jumpButton.setAttribute('aria-label',label==='Jump'?'Jump. Tap again in the air to double jump.':label)
  }
  if(g.wait>0||data().coach14===false){if(!coach.hidden)coach.hidden=true;lastCue='';nextCueAt=0;return}
  if(g.time+.0001<nextCueAt)return;nextCueAt=g.time+.02;
  const c=FrogTrail14.cue(g,{mode,intro:(g.m<40&&!g.again17)||runKind6==='practice'});
  // Optional trail signs may stay up for several seconds. Keep safety cues
  // visible during that interval, including pad instructions at Lily Pond.
  if(!c||(!$('fork').hidden&&c.type!=='hazard'&&c.kind!=='pad')){if(!coach.hidden)coach.hidden=true;lastCue='';return}
  if(c.type==='hazard'&&runKind6==='practice'&&!g.practiceClear23&&c.action!=='Protected'){
   c.effect=data().claims.practice?'Jump over one bale':'Clear a bale and finish for +20 coins';
   bridge.practiceBale?.(c)
  }
  if(c.highArc25&&(c.action==='Get ready'||c.action==='Jump'))c.effect='Hold Jump for the high coins';
  if(mode==='cup'&&g.m>=1100&&c.type==='hazard')c.effect='';
  if(c?.kind==='carrot'&&!c.high24&&powerAllowed24())c.effect=g.hp<3?'+1 heart':g.boost?'Power active':g.charge>=12?'Power full':'+'+Math.min(6,12-g.charge)+' power';
  if(c?.type==='reward'&&!c.high24&&(!$('feedback6').hidden||!$('toast').hidden)){coach.hidden=true;lastCue='';return}
  if(c?.type==='reward'&&!c.high24&&g.m>40&&g.seen17?.has(c.kind)){coach.hidden=true;lastCue='';return}
  const key=[c.kind,c.action,c.title,c.effect].join('|');
  if(key!==lastCue){
   coach.dataset.item=c.kind;coach.dataset.kind=c.type;coach.dataset.prompt=c.go27||c.action==='Jump'||c.action==='Jump again'?'jump':'watch';coach.replaceChildren();
   const action=document.createElement('strong'),text=document.createElement('span');
   action.textContent=c.high24&&c.action==='Jump again'?'Jump again for the '+c.title.toLowerCase():c.action+' · '+c.title;text.textContent=c.effect;
   coach.append(action);if(c.effect)coach.append(text);
   if(c.kind==='crate'||c.kind==='log'){
    if(!cueArt07.has(c.kind))cueArt07.set(c.kind,window.obstacleIcon07(c.kind));
    const photo=cueArt07.get(c.kind);if(photo)coach.append(photo)
   }
   lastCue=key
  }
  if(coach.hidden)coach.hidden=false
 }
 bindJump23(jumpButton);
 jumpButton.addEventListener('click',e=>{if(e.detail===0&&state==='run'&&jumpPointer11===null&&jumpKey23===null)jump(false,e)});
 const stepBefore14=step;step=function(dt){stepBefore14(dt);trailUI14()};
 const hudBefore14=showHUD;showHUD=function(...args){hudBefore14(...args);if(state!=='run')hideTrail14()};
 const modalBefore14=modal;modal=function(...args){hideTrail14();return modalBefore14(...args)};
 // Credit is owned by the race ledger. This wrapper only records tutorial exposure.
 const collectBefore14=collect;
 collect=function(o){(g.seen17??=new Set()).add(o.kind);return collectBefore14(o)};
 const restartBefore14=restartGate;
 restartGate=function(){
  restartBefore14();g.split20=null;if(g.splits20)g.splits20.length=g.chapter+1;g.chain=0;g.mult=1;g.frenzy=0;g.lastCleanJump=false;g.clean7=0;
  g.buffer=0;g.queued=g.shortBuffer23=false;g.readyShown=false
 };
 const settingsBefore14=settings;
 settings=function(){
  settingsBefore14();
  const box=make('label','coachSetting14','<span>Trail guidance</span><input type="checkbox" '+(data().coach14!==false?'checked':'')+'>');
  $('panel').querySelector('#prefs8')?.before(box);
  box.querySelector('input').onchange=e=>{data().coach14=e.target.checked;queue6();if(!e.target.checked)coach.hidden=true}
 };
 // Add a seekable page player while retaining the original page audio,
 // artwork, progression and movie. The range activates after Listen loads it.
 function clock14(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
 let seeking14=false;
 function progress14(){
  const slider=$('readSeek14'),label=$('readTime14');if(!slider||!label)return;
  const valid=bridge.sourcePage===bridge.current&&Number.isFinite(narr.duration)&&narr.duration>0;
  slider.disabled=!valid;const total=valid?narr.duration:0,at=valid?narr.currentTime:0;
  if(!seeking14)slider.value=total?Math.round(at/total*1000):0;
  label.textContent=valid?clock14(at)+' / '+clock14(total):'Listen to enable seeking';
  slider.setAttribute('aria-valuetext',valid?clock14(at)+' of '+clock14(total):'Audio not loaded')
 }
 for(const ev of ['loadedmetadata','durationchange','timeupdate','play','pause','ended','emptied','seeked'])
  narr.addEventListener(ev,progress14);
 const showPageBefore14=bridge.showPage;
 bridge.showPage=function(n){showPageBefore14(n);progress14()};
 const readerBefore14=bridge.reader;
 bridge.reader=function(n){
  readerBefore14(n);
  bridge.textMode=data().readCaptions14??(data().captions13!==false);
  bridge.showPage(bridge.current);
  $('big7').setAttribute('aria-pressed',String(bridge.textMode));
  $('big7').addEventListener('click',()=>{data().readCaptions14=bridge.textMode;queue6()});
  $('caption7').setAttribute('aria-label','Page text');
  const controls=make('div','readProgress14','<label for="readSeek14">Page audio</label><input id="readSeek14" type="range" min="0" max="1000" value="0" disabled><span id="readTime14"></span>');
  $('read7').querySelector('footer').before(controls);
  const slider=$('readSeek14');
  slider.addEventListener('pointerdown',()=>{seeking14=true});
  for(const ev of ['pointerup','pointercancel','blur'])slider.addEventListener(ev,()=>{seeking14=false;progress14()});
  slider.oninput=()=>{if(bridge.sourcePage===bridge.current&&Number.isFinite(narr.duration)){
   narr.currentTime=Math.min(Math.max(0,narr.duration-.02),+slider.value/1000*narr.duration);progress14()
  }};
  progress14()
 };
};
