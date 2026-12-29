/* The farm's daylight passes share the camera, quality budget, occlusion and
   idle timer of the existing scenery. No race or progression state is written. */
'use strict';
window.weather30=(()=>{
 const preference='frog.farm.light.30', tau=Math.PI*2;
 const names={auto:'Local time',dawn:'Sunrise',day:'Daylight',gold:'Golden hour',dusk:'Twilight',night:'Moonlight'};
 const valid=k=>Object.prototype.hasOwnProperty.call(names,k);
 const hourScene=h=>h<5?'night':h<8?'dawn':h<16?'day':h<18?'gold':h<20?'dusk':'night';
 let choice='auto',scene='day',last=-Infinity,started=false,refresh,canDecorate=true;
 try{const value=localStorage.getItem(preference);if(valid(value))choice=value}catch{}
 function current(){
  const now=Date.now();
  if(now<last||now-last>=15000){
   last=now;scene=choice==='auto'?hourScene(new Date(now).getHours()):choice
  }
  return scene
 }
 function set(k){
  if(!valid(k))return false;
  choice=k;last=-Infinity;current();
  try{localStorage.setItem(preference,k)}catch{}
  const select=document.getElementById('light30');
  if(select){select.value=k;select.parentElement.dataset.light=scene}
  refresh?.();return true
 }
 function settings(panel){
  if(!panel||panel.querySelector('#light30'))return;
  const label=document.createElement('label'),control=document.createElement('select');
  label.className='daylight30';label.dataset.light=current();label.htmlFor='light30';
  control.id='light30';
  for(const [id,title] of Object.entries(names))control.add(new Option(title,id));
  control.value=choice;
  control.onchange=()=>set(control.value);
  label.append('Farm light',control);panel.append(label)
 }
 let nextChirp=0;
 function ambience(key){
  // Keep cues from nearby ducks, pigs and the pond. The evening sound bed
  // uses the farm's leaf loop, leaving the music and volume controls alone.
  const k=current();
  if((k==='dusk'||k==='night')&&(key==='yard'||key==='leaves')){
   // Only the live home panorama. The existing audio mixer gates the bed
   // and effect() handles FX gain, muting, suspended audio and cleanup.
   const now=performance.now();
   if(now>=nextChirp&&document.getElementById('modal')?.hidden&&
      document.getElementById('farm7')?.hidden===false&&typeof effect==='function'&&
      typeof extra6!=='undefined'&&extra6?.seven?.amb>0&&canSound11()){
    nextChirp=now+8500+2200*Math.sin(now*.005);
    const volume=.005*extra6.seven.amb/100;
    for(let i=0;i<3;i++)effect(3450,3820,.055,volume,'sine',i*.072)
   }
   return 'leaves'
  }
  return k==='dawn'&&key==='leaves'?'yard':key
 }
 const palette={
  dawn:['#8866a4db','#f59680bb','#ffd77da1','#fff5b8','#ffe8ba50','#f7a7520d'],
  day:['#2488d631','#bce8ff08','#fffde521','#fffde9','#ffe9b00c','#efb36403'],
  gold:['#9373959e','#ff99557c','#ffcd77ad','#fff6a7','#fbb14840','#b2490b2c'],
  dusk:['#243062f2','#ae5786d8','#ff8856c9','#fff1b3','#6d386a4b','#3520605d'],
  night:['#0a1433fe','#172d64fa','#5783abe1','#fffbe0','#102660a2','#16387691']
 };
 function circle(ctx,x,y,r,c){
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 function glow(ctx,x,y,r,c){
  const light=ctx.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,c);light.addColorStop(.32,c.slice(0,7)+'45');light.addColorStop(1,c.slice(0,7)+'00');
  ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 function spark(ctx,x,y,r,c){
  const a=.19*r;ctx.fillStyle=c;ctx.beginPath();
  ctx.moveTo(x,y-r);ctx.lineTo(x+a,y-a);ctx.lineTo(x+r*.75,y);ctx.lineTo(x+a,y+a);
  ctx.lineTo(x,y+r);ctx.lineTo(x-a,y+a);ctx.lineTo(x-r*.75,y);ctx.lineTo(x-a,y-a);
  ctx.closePath();ctx.fill()
 }
 const frac=n=>n-Math.floor(n);
 // A single set of deterministic bearings keeps stars still when turning.
 const stars=Array.from({length:270},(_,i)=>({
  az:frac(.61803398875*i)*tau, y:frac(Math.sin(i*29.14)*860.77)*.73,
  r:.42+frac(i*.3762)*.75,phase:i*1.655
 }));
 function sky(ctx,w,h,f,horizon,camera,time,calm,tier){
  const k=current(),p=palette[k],night=k==='night',dusk=k==='dusk',t=calm?0:time/1000;
  const g=ctx.createLinearGradient(0,0,0,horizon);
  g.addColorStop(0,p[0]);g.addColorStop(.55,p[1]);g.addColorStop(1,p[2]);
  ctx.fillStyle=g;ctx.fillRect(0,0,w,horizon+1);
  const unit=Math.min(w,h)/420;
  function azimuth(a){
   const b=(a-camera.yaw+tau*1.5)%tau-Math.PI;
   return Math.abs(b)>1.35?-w*2:w*.5+Math.tan(b)*f
  }
  if(night||dusk){
   const n=tier>=2?(night?270:134):night?195:102;
   for(let i=0;i<n;i++){
    const s=stars[i],x=azimuth(s.az);
    if(x<0||x>w)continue;
    const y=s.y*horizon,r=s.r*unit;
    ctx.globalAlpha=(.82+.17*Math.sin(t*1.6+s.phase))*(dusk?.68:1);
    if(i%8)circle(ctx,x,y,Math.max(1,r*1.27),'#fffbe6');else spark(ctx,x,y,4.2*r,'#fff6bc')
   }
   ctx.globalAlpha=1;
   if(night&&!calm&&tier>=2){
    const a=t%23-9;
    if(a>=0&&a<1.15){
     const x=w*(.84-.42*a),y=horizon*(.14+.34*a),len=w*.18;
     ctx.globalAlpha=Math.sin(a*Math.PI/1.15);
     const tail=ctx.createLinearGradient(x,y,x+len,y-horizon*.14);
     tail.addColorStop(0,'#fff7c6');tail.addColorStop(1,'#dfebff00');
     ctx.fillStyle=tail;ctx.beginPath();ctx.moveTo(x,y-unit);ctx.lineTo(x+len,y-horizon*.14);ctx.lineTo(x,y+unit);ctx.fill();
     spark(ctx,x,y,4*unit,'#ffefb6');ctx.globalAlpha=1
    }
   }
  }
  const off={dawn:.45,day:.475,gold:.50,dusk:.50,night:.505}[k];
  const x=azimuth(off),y=horizon*({dawn:.54,day:.32,gold:.48,dusk:.45,night:.36}[k]);
  const r=Math.max(5,Math.min(w,h)*((night||dusk)?.047:.043));
  if(x>-6*r&&x<w+6*r){
   glow(ctx,x,y,6*r,night?'#adbffab3':'#ffce59d0');
   circle(ctx,x,y,r*1.19,night?'#eeffff24':'#ffec9f69');
   circle(ctx,x,y,r,p[3]);
   if(night){
    for(const [a,b,rr] of [[.32,.18,.24],[-.55,.26,.14],[.02,-.48,.1],[.1,.59,.08],[-.24,.51,.11]]){
     circle(ctx,x+a*r,y+b*r,rr*r,'#bcac9e4f')
    }
   }
  }
 }
 // Illuminate the upper glazing only on the visible facade. The centre,
 // width and eave height are the same local coordinates as timberBuilding14.
 function attic(ctx,house,camera,project){
  if(!house)return;
  const dx=camera.x-house.x,dy=camera.y-house.y,front=dx*house.fx+dy*house.fy;
  if(front<3||front>9.3||Math.abs(dx*house.ux+dy*house.uy)>.70*front)return;
  const y=house.h*(.46+.54*.24),hw=house.width*.0575,height=house.h*.105,z=house.depth/2+.032;
  function pos(u,h){
   const a=project({x:house.x+u*house.ux+z*house.fx,y:house.y+u*house.uy+z*house.fy});
   return [a.sx,a.foot-h*a.k,a.z]
  }
  const [x,v,d]=pos(0,y+height/2);
  if(d<.85||x<0||x>ctx.canvas.width||v<0)return;
  const corners=[pos(-hw,y),pos(hw,y),pos(hw,y+height),pos(-hw,y+height)];
  if(corners.some(a=>a[2]<.7))return;
  const radius=Math.abs(corners[2][1]-corners[1][1]);
  glow(ctx,x,v,radius*1.6,'#ffe1958a');
  ctx.beginPath();for(const [a,b] of corners)ctx.lineTo(a,b);ctx.closePath();
  ctx.fillStyle='#ffd16eb3';ctx.fill();
  ctx.lineWidth=Math.max(1,radius*.075);ctx.strokeStyle='#955421';
  ctx.beginPath();
  for(const [a,b] of [[pos(0,y),pos(0,y+height)],[pos(-hw,y+height*.5),pos(hw,y+height*.5)]]){
   ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])
  }ctx.stroke()
 }
 const greeted=new WeakMap();
 function greeting(ctx,camera,project,animals,clear,ms,w,h){
  // The player gets a brief greeting from an existing resident on approach.
  for(const o of animals){
   const d=Math.hypot(camera.x-o.x,camera.y-o.y);
   if(d>4.3){greeted.delete(o);continue}
   if(d>3.7||d<1.3||window.FarmLayout.omitted24(o))continue;
   const p=project(o),x=p.sx;
   if(p.z<1||x<w*.13||x>w*.87)continue;
   const last=greeted.get(o),age=last===undefined?0:(ms-last)/1500;
   if(age>1)continue;
   const end={x:o.x+(camera.x-o.x)*.64/d,y:o.y+(camera.y-o.y)*.64/d};
   if(!clear(camera,end,.03))continue;
   if(!age)greeted.set(o,ms);
   const r=Math.min(w,h)*.025,y=p.foot-(o.h+.18)*p.k-r*(1.1+2*age);
   if(y<h*.22||y>h*.75)continue;
   ctx.globalAlpha=Math.min(1,age*8,4-4*age);
   ctx.beginPath();ctx.moveTo(x,y+r);
   ctx.bezierCurveTo(x-2*r,y-r*.28,x-.55*r,y-1.5*r,x,y-.48*r);
   ctx.bezierCurveTo(x+.55*r,y-1.5*r,x+2*r,y-r*.28,x,y+r);
   ctx.lineWidth=r*.18;ctx.strokeStyle='#fff1be';ctx.stroke();
   ctx.fillStyle='#ef5a40';ctx.fill();ctx.globalAlpha=1;
   break
  }
 }
 let house,residents;
 function light(ctx,w,h,horizon,camera,project,ms,calm,tier,clear){
  const k=current(),p=palette[k],evening=k==='night'||k==='dusk',t=calm?0:ms/1000;
  const tint=ctx.createLinearGradient(0,0,0,h);
  tint.addColorStop(0,'#12142800');tint.addColorStop(.38,p[4]);tint.addColorStop(1,p[5]);
  ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
  if(!residents){
   const objects=window.FarmLayout.objects;
   house=objects.find(o=>o.building==='house');residents=objects.filter(o=>o.resident)
  }
  if(evening)attic(ctx,house,camera,project);
  if(k==='dawn'){
   const haze=ctx.createLinearGradient(0,horizon-h*.08,0,horizon+h*.11);
   haze.addColorStop(0,'#fff1c000');haze.addColorStop(.45,'#ffefc03c');haze.addColorStop(1,'#fff1d000');
   ctx.fillStyle=haze;ctx.fillRect(0,horizon-h*.08,w,h*.19)
  }
  if(!calm)greeting(ctx,camera,project,residents,clear,ms,w,h);
  if(tier<2&&!evening)return;
  const n=tier<2?5:evening?15:9;
  for(let i=0;i<n;i++){
   const x=frac(i*.618+.037*Math.sin(t*.66+i)+camera.yaw*(-2/tau))*w,
    y=h*(.53+.29*frac(i*.73)+.04*Math.sin(t*1.1+2*i)),
    pulse=.5+.5*Math.cos(t*1.9+2.2*i),r=Math.max(.85,Math.min(w,h)*.0034);
   ctx.globalAlpha=(evening?.85:.5)*(.28+.72*pulse);
   if(evening)glow(ctx,x,y,8*r,'#f4ff88ad');
   circle(ctx,x,y,r*(.65+.47*pulse),'#fffbc1')
  }
 }
 const snapshots=new WeakMap();
 function wardrobe(){
  if(typeof extra6==='undefined'||!extra6?.seven?.ward15)return;
  const source=window.barnAlbumSource30?.(),catalog=window.FarmWardrobe15;
  if(!source?.d||!catalog||!source.owns)return;
  const before=snapshots.get(source.d),owned=new Set(catalog.items.filter(v=>source.owns(v)).map(v=>v.id));
  const pending=before?.pending||new Set();
  for(const id of pending)if(!owned.has(id))pending.delete(id);
  if(before)for(const id of owned)if(!before.owned.has(id))pending.add(id);
  snapshots.set(source.d,{owned,pending});
  const shop=document.getElementById('shop15');
  if(!shop)return;
  const character=shop.querySelector('.char15[aria-pressed=true]')?.id;
  if(character)shop.dataset.runner=character.slice(-1);
  const receipt=document.getElementById('receipt20')?.textContent;
  if(receipt&&/Purchased and equipped|Look equipped/.test(receipt))shop.dataset.fitted='yes';
  for(const look of shop.querySelectorAll('.look15')){
   const id=look.id.slice(7);
   if(!pending.has(id))continue;
   look.setAttribute('data-new30','New');
   // Seen only after the new tile was displayed in this farm session.
   if(look.getAttribute('aria-pressed')==='true')pending.delete(id)
  }
 }
 function start(callback){
  if(typeof callback==='function')refresh=callback;
  if(started)return;
  const panel=document.getElementById('panel');
  if(!panel)return;
  started=true;
  const refreshWardrobe=()=>{try{wardrobe()}catch{/* A changing or unavailable slot has no new items to announce. */}};
  refreshWardrobe();
  // Observe just the dialog root. No listeners are installed on the race loop.
  new MutationObserver(refreshWardrobe).observe(panel,{childList:true})
 }
 function paint(fn,ctx,args){
  if(!canDecorate)return;
  ctx.save();
  try{fn(ctx,...args)}catch(e){
   canDecorate=false;
   console.warn('Optional farm lighting unavailable',e)
  }finally{ctx.restore()}
 }
 return {start,settings,set,get:()=>({choice,scene:current()}),ambience,
  sky(ctx,...args){paint(sky,ctx,args)},light(ctx,...args){paint(light,ctx,args)}}
})();
