/* Frog's farm: an illustration-based, continuously navigable perspective world.
   All scenery images are crops of the existing licensed book-art assets. */
'use strict';
(()=>{
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), TAU=Math.PI*2;
const angle=(a,b)=>Math.atan2(b.x-a.x,a.y-b.y), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const destinations=[
 {x:35.3,y:49,short:'Starting Gate',lines:['Starting','Gate']},
 {x:32,y:11.5,short:'Race Ribbon',lines:['Race','Ribbon']},
 {x:46,y:19,short:'Challenge Barn',lines:['Challenge','Barn']},
 {x:17,y:44,short:'Tortoise’s Pond',lines:['Tortoise’s','Pond']},
 {x:45,y:44,short:'Practice Patch',lines:['Practice','Patch']},
 {x:13.2,y:15.6,short:'Storybook Shed',lines:['Storybook','Shed']},
 {x:46,y:31,short:'General Store',lines:['General','Store']},
 {x:19,y:30,short:'Farmhouse',lines:['Farmhouse']},
 {x:32,y:18,short:'Trophy Fence',lines:['Trophy','Fence']},
 {x:35,y:36,short:'Community Board',lines:['Community','Board']}
];
const paths=[[[32,58],[32,52],[31,47],[30,42],[32,36],[32,30],[30.5,24],[32,19],[32.5,14],[32,9],[32,5]],[[30,44],[24,42.4],[17,44],[14,42]],[[30.5,44],[39,45.5],[45,44],[49,44]],[[32,31],[40,29.3],[46,31],[49,31]],[[32,30],[25,31.5],[19,30],[15,30]],[[32,19],[39,20.5],[46,19],[48,19]],[[32,18],[26,16.2],[21.5,17.4],[17,16],[14,15]],[[17,44],[19.8,38],[19,30],[19.5,23],[17,16]],[[45,44],[44,38],[46,31],[44.4,25],[46,19]],[[32,36],[35,36]],[[31.5,49],[35.3,49]]];
// Roadside wayfinding positions are separate from accessible entrances.
const signSites=[[35.8,46.9],[34.27,7.86],[48.9,18.1],[13.25,41.82],[47.4,42.63],[13.8,13.6],[49.3,31.5],[16.0,31.0],[28.5,18.26],[35.8,33.8]];
const objects=[], obstacles=[], fenceSpans=[];
// Camera bearing at each entrance balances the sign with its landmark.
const entryYaw20=[5,9,53,-82,80,-1,76,-87,-73,21].map(deg=>deg*Math.PI/180);
function framing20(w,h){
 const wide=clamp((w/h-.8)/1.2,0,1);
 return {f:Math.min(w*.75,Math.max(w*(.57-.105*wide),h*.43)),horizon:h*(.45+.116*wide)}
}
const trims={
 'world/mesh-hd/silo-wall.webp':[1,1,40,344],
 'world/clean/barn.webp':[7,6,398,375], 'world/clean/house.webp':[8,6,208,161],
 'world/clean/shed.webp':[9,8,377,305], 'world/pen.webp':[7,6,430,213],
 'carrot.webp':[0,0,51,82], 'world/garden.webp':[8,7,348,163], 'world/clean/tree.webp':[15,14,464,463],
 'world/clean/tree-green.webp':[6,5,178,216], 'world/clean/hedge.webp':[8,8,270,196],
 'hen.webp':[3,4,252,357], 'pig.webp':[4,4,267,328], 'tortoise.webp':[3,3,642,430],
 'duck.webp':[5,4,202,332], 'rooster.webp':[6,3,260,403], 'baby.webp':[4,5,112,150],
 'basket.webp':[4,5,84,75]
};
function prop(src,x,y,h,r=0,opts={}){const p={src,x,y,h,r,...opts};objects.push(p);if(r)obstacles.push(p);return p}
function building13(kind,x,y,h,width,depth,i){
 const d=destinations[i],length=dist({x,y},d),fx=(d.x-x)/length,fy=(d.y-y)/length,ux=fy,uy=-fx;
 const o=prop('world/clean/'+kind+'.webp',x,y,h,Math.hypot(width,depth)/2,{building:kind,width,depth,fx,fy,ux,uy});
 if(kind==='barn')obstacles.push({x:x-width*.66*ux-depth*.38*fx,y:y-width*.66*uy-depth*.38*fy,r:.92});
 return o
}
building13('barn',51.5,13.5,5.65,6.7,5.0,2);
building13('house',12.5,27.5,4.7,4.7,4.2,7);
building13('shed',11.2,10.7,3.8,3.4,3.6,5);
building13('shed',52,28.5,3.9,3.5,3.7,6);
// Keep the porch and practice approach clear, including collision geometry.
const pen11={x:51.1,y:43,rx:2.25,ry:1.55};
obstacles.push({x:51,y:43,r:3});
// One world anchor and footprint per support. Only the fabric spans them.
const finish8=[30.52,33.48].map(x=>prop('post.webp',x,5.6,1.58,.18,{support:true,width:.21,shadowRadius:.38}));
obstacles.push({segment:finish8});
for(const side of [-1,1])prop('hay.webp',32+side*2.48,5.76,.84,.77,{width:1.26,angle:side*.09,shadowRadius:1.04});
prop('baby.webp',36,7.9,.52,.19,{resident:true});
prop('hen.webp',28.1,7.5,.93,.34,{resident:true});
prop('hen.webp',38,48,1.15,.35,{resident:true});prop('pig.webp',51.2,42.7,1.02,0,{resident:true,shadowRadius:.36});
prop('tortoise.webp',14.45,43.52,0.92,.35,{resident:true});prop('duck.webp',47.7,44.9,.87,.35,{resident:true});
prop('rooster.webp',51,34.3,1.4,.35,{resident:true});prop('baby.webp',37,36.6,.56,0,{resident:true});
prop('world/mesh-hd/pond-frog-swim.webp',13.35,45.02,.65,0,{resident:true,waterResident:true,shadow:false,contact:.5});prop('duck.webp',14.9,50.8,1.02,.35,{resident:true});

// Store supplies sit beside the building, leaving the entrance and route clear.
prop('crate.webp',52.85,31.15,.93,.47);prop('basket.webp',51.65,31.9,.78,.3);
// The shed itself marks the story destination. Its doorway stays clear.

prop('hay.webp',55.5,17.6,.87,.5);prop('hay.webp',56.6,17.8,.87,.5);
const trees=[[6,8,6.5],[20,7,6.8],[41,6,7.2],[58,10,7],[56,23,7.4],[58,39,6.2],[55,56,8],[41,59,7],[23,58,6.7],[8,56,8],[5,33,7],[5,20,7],[11,37,6.2],[23,39,5.8],[23,13,5.8],[41,24,5.9],[39,48,6.8],[25,25,6],[45,52,5.8],[13,54,6.3],[55,51,5.9]];
for(let i=0;i<trees.length;i++){let [x,y,h]=trees[i];prop(i%3===1?'world/clean/tree-green.webp':'world/clean/tree.webp',x,y,h*.76,1.5,{flip:i%2===1})}
// Authored clearings around buildings, trail crossings and the ribbon.
const shrubs=[[5,14,1.4],[6,26,1.6],[6,39,1.4],[11,58,1.35],[18,56,1.6],
 [29,59,1.5],[36,58,1.5],[48,56,1.65],[58,47,1.55],[59,33,1.7],
 [59,19,1.4],[48,6,1.5],[25,6,1.4],[15,5,1.3],[38,24,1.3],[23,21,1.4],
 [37,54,1.7],[23,33,1],[41,34,1.4],[17,52,1.2],[55,35,1.7],[9,17,1.1],[41,14,1.2]];
for(const [x,y,h] of shrubs)prop('world/clean/hedge.webp',x,y,h,h*.76,{width:h*1.32,shadowRadius:h*.84});
// Rails connect to two physical posts; two rows per span.
function fenceLine11(a,b,n,collision=true,first=true,last=true){
 const points=Array.from({length:n},(_,i)=>({x:a.x+(b.x-a.x)*i/(n-1),y:a.y+(b.y-a.y)*i/(n-1)}));
 for(let i=0;i<n;i++){
  const p=points[i];
  if((i!==0||first)&&(i!==n-1||last))prop('post.webp',p.x,p.y,1.15,collision?.17:0,{width:.18,post3d:true});
  if(i){const a=points[i-1],b=p;if(collision)obstacles.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:0,segment:[a,b]});
   for(const lift of [.39,.79])fenceSpans.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,x0:a.x,y0:a.y,x1:b.x,y1:b.y,lift,h:.14,rail:true});
  }
 }
}
function fence(x1,y,x2,n){fenceLine11({x:x1,y},{x:x2,y},n)}
const corners11=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>({x:pen11.x+x*pen11.rx,y:pen11.y+y*pen11.ry}));
for(let i=0;i<4;i++)fenceLine11(corners11[i],corners11[(i+1)%4],i%2?3:4,false,true,false);
fence(24.7,15.4,29.2,6);

fence(24.3,51.4,28,5);
fence(36.7,51.4,40.1,5);
for(let i=0;i<destinations.length;i++){
 let d=destinations[i],[x,y]=signSites[i],len=Math.hypot(d.x-x,d.y-y);
 let sign={x,y,sign:i,h:.83,r:.65,ax:(d.y-y)/len,ay:-(d.x-x)/len};
 objects.push(sign);obstacles.push(sign);
}
const pond={x:10.6,y:47.2,rx:5.5,ry:4.2};
// A fixed broad phase avoids scanning every fence, shrub and building for each
// 12 cm visibility sample. Larger clearances fall back to the full collider set.
const bins20=Array.from({length:256},()=>[]);
for(const obstacle of obstacles){
 const [a,b]=obstacle.segment||[obstacle,obstacle],r=(obstacle.r||0)+(obstacle.building?3:1);
 for(let row=Math.max(0,Math.floor((Math.min(a.y,b.y)-r)/4));row<=Math.min(15,Math.floor((Math.max(a.y,b.y)+r)/4));row++){
  for(let col=Math.max(0,Math.floor((Math.min(a.x,b.x)-r)/4));col<=Math.min(15,Math.floor((Math.max(a.x,b.x)+r)/4));col++)
   bins20[col+row*16].push(obstacle)
 }
}
// A missing decorative cutout has no visible silhouette. Remove its shadow
// and collider as a unit. The fixed buildings, parcels, signs and rails stay.
const omitted=new WeakSet();
function syncAssets24(images){
 for(const o of objects)if(o.resident||o.src==='basket.webp'){
  const im=images[o.src],visible=im&&im.complete!==false&&(im.naturalWidth??im.width)>2&&(im.naturalHeight??im.height)>2;
  visible?omitted.delete(o):omitted.add(o)
 }
 edges19.clear()
}
function blocked(x,y,pad=.3){if(x<2||x>62||y<2||y>62)return true;if(((x-pond.x)/(pond.rx+pad))**2+((y-pond.y)/(pond.ry+pad))**2<1)return true;return (pad>.8?obstacles:bins20[(x>>2)+16*(y>>2)]).some(o=>{
 if(omitted.has(o))return false;
 if(o.building){const dx=x-o.x,dy=y-o.y;return Math.abs(dx*o.ux+dy*o.uy)<o.width*.5+pad+1.28&&Math.abs(dx*o.fx+dy*o.fy)<o.depth*.5+pad+1.48}
 if(o.src?.includes('hedge'))return Math.hypot(x-o.x,y-o.y)<Math.max(o.r,o.h*.76)+pad
 if(o.segment){const [a,b]=o.segment,dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(x-a.x-dx*t,y-a.y-dy*t)<pad+.08}
 return (x-o.x)**2+(y-o.y)**2<(o.r+pad)**2
 })}
function interactionDistance(p,i){let d=destinations[i],s=signSites[i];return Math.min(dist(p,d),Math.hypot(p.x-s[0],p.y-s[1])+.4)}
function nearest(x,y){let index=0,best=Infinity;destinations.forEach((d,i)=>{let ds=interactionDistance({x,y},i);if(ds<best){best=ds;index=i}});return {index,distance:best}}
function clearLine(a,b,pad=.4){let n=Math.max(1,Math.ceil(dist(a,b)/.12));for(let k=0;k<=n;k++){let t=k/n;if(blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,pad))return false}return true}
const road19=new Set();
for(const path of paths)for(let j=1;j<path.length;j++){
 const [x,y]=path[j-1],[a,b]=path[j],n=Math.ceil(Math.hypot(a-x,b-y)*3);
 for(let k=0;k<=n;k++)road19.add(Math.round(x+(a-x)*k/n)+65*Math.round(y+(b-y)*k/n))
}
// All colliders are static. Cache only integer-grid edges, never player positions.
const edges19=new Map();
function openEdge19(c,k,p,nx,ny,dx,dy){
 const key=c*4225+k;
 if(!edges19.has(key))edges19.set(key,!blocked(nx,ny,.53)&&clearLine(p,{x:nx,y:ny},.43)&&!(dx&&dy&&(blocked(p.x+dx,p.y,.43)||blocked(p.x,p.y+dy,.43))));
 return edges19.get(key)
}
function route(x,y,i){
 const target=destinations[i],N=65,toKey=(a,b)=>a+b*N,fromKey=k=>({x:k%N,y:Math.floor(k/N)});
 let sx=clamp(Math.round(x),2,62),sy=clamp(Math.round(y),2,62);
 let candidate=null,bestDistance=Infinity;
 for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
   const p={x:sx+a,y:sy+b},d=(p.x-x)**2+(p.y-y)**2;
   if(d<bestDistance&&!blocked(p.x,p.y,.53)&&clearLine({x,y},p,.30)){candidate=p;bestDistance=d}
 }
 if(!candidate)return [];sx=candidate.x;sy=candidate.y;
 let start=toKey(sx,sy),open=[start],g=new Map([[start,0]]),parents=new Map(),closed=new Set(),h=k=>dist(fromKey(k),target),goal=null;
 const priorities=new Map([[start,h(start)]]);
 while(open.length){let best=0;for(let n=1;n<open.length;n++)if(priorities.get(open[n])<priorities.get(open[best]))best=n;
 let c=open.splice(best,1)[0],p=fromKey(c);if(closed.has(c))continue;closed.add(c);if(h(c)<=1.15){goal=c;break}
 for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let nx=p.x+dx,ny=p.y+dy,k=toKey(nx,ny);if(closed.has(k)||!openEdge19(c,k,p,nx,ny,dx,dy))continue;
 let v=g.get(c)+Math.hypot(dx,dy)*(road19.has(k)?1:1.45);if(v<(g.get(k)??Infinity)){if(!g.has(k))open.push(k);g.set(k,v);priorities.set(k,v+h(k));parents.set(k,c)}}
 }
 if(goal===null)return [];let out=[];for(let k=goal;k!==start;k=parents.get(k))out.push(fromKey(k));out.reverse();if(Math.hypot(x-sx,y-sy)>.16)out.unshift({x:sx,y:sy});
 // End at the authored point so the sign lines up even when arriving from behind.
 if(clearLine(out.at(-1)||{x,y},target,.33)&&dist(out.at(-1)||{x,y},target)>.05)out.push({x:target.x,y:target.y});
 const path=[],origin={x,y};
 for(let j=0;j<out.length;j++){
   const prev=path.at(-1)||origin;
   let k=j;
   for(let ahead=Math.min(j+3,out.length-1);ahead>j;ahead--){
    if(clearLine(prev,out[ahead],path.length?.44:.30)){k=ahead;break}
   }
   path.push(out[k]);j=k
 }
 return path
}
function safePose(saved,zone=0){
 if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&Number.isFinite(saved.yaw)&&!blocked(saved.x,saved.y))return {x:saved.x,y:saved.y,yaw:(saved.yaw%TAU+TAU)%TAU};
 if(zone&&destinations[zone]){let d=destinations[zone];for(let ang of [Math.PI,0,Math.PI/2,-Math.PI/2]){let p={x:d.x+2.1*Math.sin(ang),y:d.y-2.1*Math.cos(ang)};if(!blocked(p.x,p.y))return {...p,yaw:angle(p,d)}}}
 return {x:32,y:54.3,yaw:.06}
}
window.FarmLayout={syncAssets24,omitted24:o=>omitted.has(o),pen11,finish8,destinations,signSites,paths,objects,fenceSpans,trims,blocked,nearest,route,safePose,pond,framing20,entryYaw20};
window.createFarmWorld=function(root,api){
 const $=id=>document.getElementById(id),canvas=$('worldScene7'),map=$('worldMapCanvas7'),terra=document.createElement('canvas');
 function context25(surface,options){try{return surface.getContext('2d',options)}catch{return null}}
 const ctx=context25(canvas,{alpha:false}),mc=context25(map),tc=context25(terra);
 let rotated=null,rc=null;
 const inspect10=false;
 let scene13=null,direct25=false;const images={},boardTextures=[],scale=21,offset=16,size=96*scale,rs=2112,half=rs/2;
 terra.width=terra.height=size;
 let qualityEpoch20=0,frameTime20=0,slow20=0,fast20=0,mapStamp20='',lastMap20=0;
 const qualityTiers20=[.68,.80,.9,1];
 let tier20=3;
 function measure20(t,cost){
   if(inspect10)return;
   renderCost13=renderCost13*.85+cost*.15;
   // Idle artwork updates at a much lower cadence. Only sustained movement can lower resolution.
   const late=renderCost13>26||(frameTime20>38&&frameTime20<100);
   slow20=late?slow20+1:Math.max(0,slow20-1);
   fast20=renderCost13<13&&frameTime20<21?fast20+1:0;
   // Avoid resizing both buffers every frame on borderline hardware.
   if(t-qualityEpoch20<1300)return;
   const next=slow20>=8?Math.max(0,tier20-1):fast20>=70?Math.min(3,tier20+1):tier20;
   if(next!==tier20){tier20=next;renderQuality13=qualityTiers20[tier20];qualityEpoch20=t;slow20=fast20=0}
 }
 let stepTo22=null,renderQuality13=1,renderCost13=0,viewYaw14=null;let pos=safePose(null),ready=false,last=0,lastDraw=0,active=false,run=false,walk=[],target=-1,keys=new Set(),held=new Set(),hits=[],drag=null,step=0,lastSave=0,lastNear=-1,lastStatus='',motion=0,profileKey=null,needDraw=true,frame=0,stepSound=0,pointer=null,miniOpen=false,groundPose='';
 const srcs=[...new Set(objects.filter(o=>!o.building&&!o.post3d&&!o.support&&!/tree|hedge/.test(o.src)).map(o=>o.src).filter(Boolean).concat(['world/pen.webp','world/grass.webp','world/dirt.webp','world/water.webp','world/sky.webp','world/hills.webp','world/signwood.webp','world/clean/post.webp','world/clean/rail.webp','parts/leaf1.webp','parts/leaf2.webp','pad.webp',...(window.meshAssets13||[])]))];
 let loaded;
 function warmFarm11(){
  return loaded??=Promise.all((ctx&&mc&&tc?srcs:[]).map(src=>loadImage11(src,1).then(im=>{if(!direct25)images[src]=im}).catch(()=>{assetNotice11();}))).then(async()=>{
   if(direct25)return;
   if(!ctx||!mc||!tc||typeof window.createScene13!=='function')throw Error('Farm renderer unavailable');
   syncAssets24(images);buildTerrain();
   if(typeof window.MessageChannel==='function')await new Promise(resolve=>setTimeout(resolve,0));
   buildSignTextures();
   scene13=await window.createScene13(window.FarmLayout,images,boardTextures,terra,false);
   if(typeof scene13?.render!=='function')throw Error('Farm renderer did not start');
   // Once packed, only sky, leaves and the grain needed for context recovery remain live.
   for(const k of Object.keys(images))if(!/sky|hills|leaf[12]|ground-grain/.test(k))delete images[k];
   boardTextures.length=0
   ready=true;needDraw=true;wakeWorld11()
 }).catch(directFarm25)
 }
 // Keep the same destinations, menu and journal when a scene cannot draw.
 // No motion is simulated and an interrupted walk never activates a destination.
 function directFarm25(error){
   if(direct25)return;
   console.warn('Farm view unavailable. Using direct destinations.',error);
   direct25=true;ready=false;scene13=null;cancel();release8();keys.clear();held.clear();drag=pointer=null;
   if(idle23){clearTimeout(idle23);idle23=0}
   if(frame)cancelAnimationFrame(frame);
   run=false;frame=0;
   // Free backing stores for gameplay, especially when canvas memory ran out.
   for(const surface of [terra,rotated,canvas,...boardTextures])if(surface)surface.width=surface.height=1;
   rotated=rc=null;boardTextures.length=0;
   for(const key of Object.keys(images))delete images[key];
   for(const id of ['worldScene7','worldLoading13','worldHeader25','worldTitle7','worldControls7','quest19','tip7','worldCloseRoutes7'])$(id).hidden=true;
   const routes=$('worldRoutes7'),list=$('worldRoutesList7'),plan=$('plan19');
   routes.style.background='linear-gradient(#17332766,#17332788),url(farm-hub.webp) center/cover, #39532f';
   routes.style.padding='max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))';
   routes.style.gridTemplate='minmax(0,1fr) / minmax(0,1fr)';
   const panel=routes.querySelector?.('section');
   if(panel){panel.style.maxHeight='100%';panel.setAttribute('role','region');panel.removeAttribute?.('aria-modal')}
   $('worldHeading25').textContent='Farm destinations';
   $('worldIntro25').hidden=false;
   $('worldSubtitle25').textContent='Adventure journal';
   plan.before?.(list,$('worldSubtitle25'));
   $('worldMenu25').hidden=false;
   $('worldMenu25').style.cssText='padding:10px 14px;min-height:44px;border-radius:14px;background:#284738;color:#fff8df;font:bold 16px system-ui;white-space:nowrap';
   showDirect25()
 }
 function showDirect25(){
   if(!active)return;
   miniOpen=true;$('worldRoutes7').hidden=false;
   const hide=$('hide19');if(hide)hide.hidden=true;
   $('worldRoutesList7').querySelectorAll('[data-route]').forEach((b,i)=>{
    b.querySelector('span').textContent=api.action?.(i)??destinations[i].short;
    b.lastElementChild.textContent='';b.classList.remove('close7')
   })
 }
 const ok=im=>im?.complete&&im.naturalWidth>0;
 function tile(src,base){
   base=Math.round(base*scale/14);const im=images[src],c=document.createElement('canvas');c.width=c.height=base;let cx=c.getContext('2d');
   if(ok(im))cx.drawImage(im,0,0,base,base);else{cx.fillStyle=src.includes('dirt')?'#c89842':src.includes('water')?'#4e9fc3':'#83a63c';cx.fillRect(0,0,base,base)}
   return tc.createPattern(c,'repeat')
 }
 function buildTerrain(){
   tc.fillStyle=tile('world/grass.webp',112);tc.fillRect(0,0,size,size);
   tc.save();tc.translate(offset*scale,offset*scale);tc.scale(scale,scale);
   let g=tc.createRadialGradient(28,30,5,28,30,43);g.addColorStop(0,'#b6cd5516');g.addColorStop(1,'#456d1c44');tc.fillStyle=g;tc.fillRect(-16,-16,96,96);
   // Small, fixed brush marks add detail to the painted grass at eye level.
   // The seeded pattern stays attached to the ground as the camera moves.
   let seed14=184731;const random14=()=>{seed14=(Math.imul(seed14,1664525)+1013904223)>>>0;return seed14/4294967296};
   for(const color of ['#486d252c','#b5c55c37','#76893632','#d0c96c26']){
    tc.beginPath();tc.strokeStyle=color;tc.lineWidth=.035;tc.lineCap='round';
    for(let j=0;j<3300;j++){
     const x=-1+66*random14(),y=-1+66*random14(),h=.055+random14()*.12,lean=(random14()-.35)*.11;
     tc.moveTo(x-.045,y);tc.quadraticCurveTo(x-.055,y-h*.5,x-.05+lean,y-h*.8);
     tc.moveTo(x,y);tc.quadraticCurveTo(x+.01,y-h*.55,x+lean,y-h);
    }
    tc.stroke();
   }
   tc.restore();tc.lineCap='round';tc.lineJoin='round';
   for(let [width,style] of [[3.8,'#a5a04482'],[3.4,'#c2a54caa'],[3.05,tile('world/dirt.webp',85)]]){
    tc.lineWidth=width*scale;tc.strokeStyle=style;
    for(let points of paths){tc.beginPath();tc.moveTo((points[0][0]+offset)*scale,(points[0][1]+offset)*scale);for(let j=1;j<points.length-1;j++){let [x,y]=points[j],q=points[j+1];tc.quadraticCurveTo((x+offset)*scale,(y+offset)*scale,((x+q[0])/2+offset)*scale,((y+q[1])/2+offset)*scale)}let e=points.at(-1);tc.lineTo((e[0]+offset)*scale,(e[1]+offset)*scale);tc.stroke()}
   }
   // Fine pebbles break up the repeated dirt texture without obscuring the path.
   let pebbleSeed=7411;const pebbleRandom=()=>{pebbleSeed=(Math.imul(pebbleSeed,1664525)+1013904223)>>>0;return pebbleSeed/4294967296};
   tc.save();tc.translate(offset*scale,offset*scale);tc.scale(scale,scale);
   for(const path of paths)for(let i=1;i<path.length;i++){
    const [ax,ay]=path[i-1],[bx,by]=path[i],len=Math.hypot(bx-ax,by-ay)||1;
    for(let j=0;j<len*2;j++){
     const t=pebbleRandom(),side=(pebbleRandom()-.5)*2.3,x=ax+(bx-ax)*t-(by-ay)/len*side,y=ay+(by-ay)*t+(bx-ax)/len*side;
     tc.fillStyle=pebbleRandom()<.5?'#69492538':'#f3d28a50';tc.beginPath();tc.ellipse(x,y,.035+pebbleRandom()*.07,.018+pebbleRandom()*.035,0,0,TAU);tc.fill();
    }
   }
   tc.restore();
   // Soil is painted onto the same terrain texture as the path.
   function soilBed11(q){
    const x=(q.x+offset)*scale,y=(q.y+offset)*scale,rx=q.rx*scale,ry=q.ry*scale;
    const pts=[[-.98,-.78],[-.72,-1],[.82,-.98],[1,-.72],[.99,.75],[.75,1],[-.82,.98],[-1,.69]];
    tc.save();tc.beginPath();pts.forEach(([u,v],i)=>i?tc.lineTo(x+u*rx,y+v*ry):tc.moveTo(x+u*rx,y+v*ry));tc.closePath();
    tc.fillStyle='#73502e';tc.strokeStyle='#737338';tc.lineWidth=2.5;tc.stroke();tc.fill();tc.clip();
    const im=images['world/pen.webp'];
    if(ok(im)){
     const tile=document.createElement('canvas');tile.width=28;tile.height=18;const c=tile.getContext('2d');
     c.drawImage(im,181,92,65,32,0,0,14,9);
     c.save();c.translate(28,0);c.scale(-1,1);c.drawImage(tile,0,0,14,9,0,0,14,9);c.restore();
     c.save();c.translate(0,18);c.scale(1,-1);c.drawImage(tile,0,0,28,9,0,0,28,9);c.restore();
     tc.fillStyle=tc.createPattern(tile,'repeat');tc.fillRect(x-rx-2,y-ry-2,rx*2+4,ry*2+4)
    }
    tc.restore()
   }
   soilBed11({x:pen11.x,y:pen11.y,rx:pen11.rx-.09,ry:pen11.ry-.09});

   const a=(pond.x+offset)*scale,b=(pond.y+offset)*scale;tc.beginPath();tc.ellipse(a,b,(pond.rx+.35)*scale,(pond.ry+.3)*scale,0,0,TAU);tc.fillStyle='#809550';tc.fill();tc.fillStyle='#657d4770';tc.fill();tc.beginPath();tc.ellipse(a,b,pond.rx*scale,pond.ry*scale,0,0,TAU);tc.fillStyle=tile('world/water.webp',128);tc.fill();
   tc.save();tc.clip();tc.strokeStyle='#a3d7d18a';tc.lineWidth=.75;
   for(let i=0;i<24;i++){const x=a+Math.sin(i*2.399)*pond.rx*scale*.89,y=b+Math.cos(i*2.399)*pond.ry*scale*.86;
    tc.beginPath();tc.ellipse(x,y,(.15+(i%3)*.08)*scale,.045*scale,0,Math.PI*.08,Math.PI*.92);tc.stroke()}
   tc.restore();
   // The last ripple replaced the original canvas path. Rebuild the pond before clipping the lily pads.
   tc.save();tc.beginPath();tc.ellipse(a,b,pond.rx*scale,pond.ry*scale,0,0,TAU);tc.clip();let im=images['pad.webp'];if(ok(im))for(let i=0;i<8;i++){let x=a+Math.sin(i*2.3)*pond.rx*scale*.72,y=b+Math.cos(i*2.3)*pond.ry*scale*.67;tc.globalAlpha=.9;tc.drawImage(im,x-.57*scale,y-.36*scale,1.21*scale,.71*scale)}
   const swimmer=objects.find(o=>o.waterResident);if(swimmer){const x=(swimmer.x+offset)*scale,y=(swimmer.y+offset)*scale;tc.globalAlpha=.95;if(ok(im))tc.drawImage(im,x-1.02*scale,y-.48*scale,.78*scale,.49*scale);tc.globalAlpha=.60;tc.strokeStyle='#b0deed';tc.lineWidth=.8;tc.beginPath();tc.ellipse(x,y,.52*scale,.21*scale,0,0,TAU);tc.stroke()}tc.restore();
   // Shadows are painted onto the ground plane; they cannot drift with rotation.
   for(let o of objects){
    if(o.book||o.shadow===false||omitted.has(o))continue;
    let im=images[o.src],b=trims[o.src],ratio=ok(im)?(b?(b[2]-b[0])/(b[3]-b[1]):im.naturalWidth/im.naturalHeight):.25;
    let width=o.width||o.h*(o.src==='hay.webp'?220/172:o.src==='crate.webp'?200/173:ratio);
    if(o.building){tc.save();tc.translate((o.x+offset)*scale,(o.y+offset)*scale);tc.rotate(Math.atan2(o.uy,o.ux));
     tc.shadowColor='#27352296';tc.shadowBlur=scale*.55;tc.fillStyle='#30372180';
     tc.fillRect(-o.width*scale*.51,-o.depth*scale*.51,o.width*scale*1.02,o.depth*scale*1.02);
     // Match the porch footprint and the cylindrical silo rather than a rectangular building-only shadow.
     if(o.building==='house')tc.fillRect(-o.width*.465*scale,o.depth*.5*scale,o.width*.93*scale,.81*scale);
     if(o.building==='barn'){tc.beginPath();tc.arc(-o.width*.66*scale,-o.depth*.38*scale,scale*.98,0,TAU);tc.fill()}
     tc.restore();continue}
    let rx=o.shadowRadius??(o.sign!==undefined?.22:o.src==='post.webp'?.19:o.src?.includes('tree')?1.15:Math.max(.21,width*.48));
    let ry=o.shadowRadius?rx*.75:o.sign!==undefined?.20:o.src==='post.webp'?.16:Math.max(.16,Math.min(2.5,o.r||width*.24)*.65);
    tc.save();tc.translate((o.x+offset)*scale,(o.y+offset)*scale);if(o.angle)tc.rotate(o.angle);tc.scale(rx*scale,ry*scale);
    let sh=tc.createRadialGradient(0,0,.05,0,0,1);sh.addColorStop(0,'rgba(33,45,20,.53)');sh.addColorStop(.43,'rgba(40,53,25,.33)');sh.addColorStop(1,'rgba(40,53,25,0)');
    tc.fillStyle=sh;tc.fillRect(-1,-1,2,2);tc.restore();
   }
 }
 function buildSignTextures(){
   for(let [i,d] of destinations.entries()){
     const c=document.createElement('canvas');c.width=320;c.height=122;let q=c.getContext('2d');
     q.fillStyle='#58391f';q.beginPath();q.roundRect(1,1,318,120,14);q.fill();
     q.save();q.beginPath();q.roundRect(5,5,310,112,10);q.clip();
     if(ok(images['world/signwood.webp']))q.drawImage(images['world/signwood.webp'],5,5,310,112);else{q.fillStyle='#9e713c';q.fillRect(5,5,310,112)}
     q.fillStyle='#58321b49';q.fillRect(5,5,310,112);q.restore();
     q.textAlign='center';q.textBaseline='middle';let lines=d.lines,fs=Math.min(43,Math.floor(280/Math.max(...lines.map(l=>l.length)) *1.72));
     q.font='bold '+fs+'px Farm,Georgia,serif';q.lineJoin='round';q.strokeStyle='#573618';q.lineWidth=3.5;q.fillStyle='#fff2c9';
     for(let [j,line] of lines.entries()){let y=61+(j-(lines.length-1)/2)*45;q.strokeText(line,160,y,285);q.fillText(line,160,y,285)}
     q.fillStyle='#79512b';for(let x of [15,305]){q.beginPath();q.arc(x,61,3.5,0,TAU);q.fill()}
     boardTextures[i]=c;
   }
 }
 let idle23=0;
 function wakeWorld11(){if(idle23){clearTimeout(idle23);idle23=0}if(active&&!run&&!document.hidden&&api.live()){run=true;last=0;frame=requestAnimationFrame(loop)}}
 function reset(saved,zone,key){warmFarm11();if(profileKey!==key||!active){pos=safePose(saved,zone);viewYaw14=pos.yaw;guideCache19=null;profileKey=key;target=-1;walk=[];lastNear=-1;needDraw=true}active=true;if(direct25)showDirect25();wakeWorld11()}
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden){needDraw=true;last=0;wakeWorld11();return}
   drag=pointer=null;keys.clear();held.clear();release8();cancelAnimationFrame(frame);run=false;frame=0
 });
 function stop(){if(idle23){clearTimeout(idle23);idle23=0}stepTo22=null;release8();active=false;run=false;cancelAnimationFrame(frame);frame=0;keys.clear();held.clear();drag=null;walk=[];target=-1;miniOpen=false;$('worldRoutes7').hidden=true;save()}
 function save(){if(profileKey!==null)api.save({...pos},profileKey)}
 // Count distance along the actual route, including turns around pens.
 let routeLength07=0;
 function remaining07(){
   let p=pos,total=0;
   for(const q of walk){total+=dist(p,q);p=q}
   return total
 }
 function routeTo(i,enterIfNear=true){routeLength07=0;stepTo22=null;release8();keys.clear();held.clear();if(!destinations[i])return;
   if(direct25){if(active&&api.live())api.enter(i);return}
   miniOpen=false;$('worldRoutes7').hidden=true;const d=destinations[i];if(enterIfNear?interactionDistance(pos,i)<=2.85:dist(pos,d)<.18){target=-1;walk=[];if(enterIfNear)api.enter(i);else target=i;needDraw=true;wakeWorld11();return}
   walk=route(pos.x,pos.y,i);if(!walk.length){target=-1;return}routeLength07=remaining07();guideCache19=makeGuide20(i,walk);target=i;lastNear=-1;needDraw=true;wakeWorld11();api.hint(i)}
 function cancel(){stepTo22=null;if(target>=0)guideCache19=null;target=-1;walk=[];needDraw=true}
 function move(dx,dy){let p=pos;const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.09));dx/=n;dy/=n;
   for(let j=0;j<n;j++){if(!blocked(p.x+dx,p.y))p.x+=dx;if(!blocked(p.x,p.y+dy))p.y+=dy}}
 // A reachable sign always wins. Away from the signs, follow the same
 // destination as the prints and journal, including any runner confirmation.
 function prompt20(n){
   const i=api.guide?.();
   return n.distance>2.85&&destinations[i]?{index:i,distance:dist(pos,destinations[i]),guided:true}:n
 }
 function enter(){
   if(direct25){showDirect25();return}
   const n=nearest(pos.x,pos.y),action=prompt20(n);
   if(stepTo22||target>=0){cancel();save();update(n);wakeWorld11()}
   else if(n.distance<=2.85){cancel();api.enter(n.index)}
   else if(action.guided&&api.follow)api.follow();
   else routeTo(action.index,false)
 }
 function mapToggle(){
   if(direct25){showDirect25();$('plan19').scrollIntoView?.({block:'nearest'});return}
   release8();miniOpen=!miniOpen;$('worldRoutes7').hidden=!miniOpen;keys.clear();held.clear();if(miniOpen){cancel();lastStatus='';update(nearest(pos.x,pos.y));try{drawMap()}catch(error){directFarm25(error);return}$('worldCloseRoutes7').focus()}else{needDraw=true;$('worldMap7').focus()}
   wakeWorld11()}
 function key(e){if(!active||!api.live())return false;
   if(direct25){
    if(e.code==='Escape'||e.code==='KeyM'){e.preventDefault();if(!e.repeat)$('worldMenu25').click()}
    return true
   }
   if(e.code==='Escape'){if(miniOpen){mapToggle();return true}cancel();return true}
   if(e.code==='KeyM'){if(!e.repeat)mapToggle();e.preventDefault();return true}
   if(miniOpen){
    if(e.key==='Tab'){
     const list=[...$('worldRoutes7').querySelectorAll('button:not([hidden]):not(:disabled)')].filter(b=>!b.closest('[hidden]')),n=list.indexOf(document.activeElement);
     e.preventDefault();list[(n+(e.shiftKey?-1:1)+list.length)%list.length].focus();
    }
    return true
   }
   if(['KeyE','Enter','Space'].includes(e.code)){if(e.target?.tagName==='BUTTON'&&e.code!=='KeyE')return false;e.preventDefault();if(!e.repeat)enter();return true}
   if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyR'].includes(e.code)){e.preventDefault();if(!miniOpen){cancel();keys.add(e.code);wakeWorld11()}return true}return false
 }
 window.addEventListener('resize',()=>{needDraw=true;wakeWorld11()});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();held.clear();drag=null;pointer=null;save()});
 let stick=$('stick8'),finger=null,turn8=0,pace8=0,axis=0,drive=0;
 const padOwners23=new Map();
 function release8(){
  for(const [button,owner] of padOwners23){held.delete(owner.key);button.classList.remove('held7')}
  padOwners23.clear();finger=null;axis=drive=turn8=pace8=0;stick.style.setProperty('--sx','0px');stick.style.setProperty('--sy','0px')}
 function steer(e){if(finger!==e.pointerId)return;const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,r=Math.max(1,Math.hypot(dx,dy)/32);
 axis=dx/r/32;drive=-dy/r/32;if(Math.abs(axis)<.13)axis=0;if(Math.abs(drive)<.13)drive=0;
 stick.style.setProperty('--sx',dx/r+'px');stick.style.setProperty('--sy',dy/r+'px')}
 stick.onpointerdown=e=>{if(miniOpen||finger!==null||e.button>0||!api.live())return;e.preventDefault();cancel();finger=e.pointerId;stick.setPointerCapture(finger);steer(e);wakeWorld11()};
 stick.onpointermove=steer;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===finger)release8()};
 window.addEventListener('blur',release8);
 function control(id,k){let b=$(id);b.addEventListener('pointerdown',e=>{
   if(miniOpen||e.button>0||padOwners23.has(b)||!api.live())return;
   e.preventDefault();cancel();padOwners23.set(b,{id:e.pointerId,key:k});held.add(k);wakeWorld11();b.setPointerCapture(e.pointerId);b.classList.add('held7')});
   let release=e=>{if(padOwners23.get(b)?.id!==e.pointerId)return;padOwners23.delete(b);held.delete(k);b.classList.remove('held7')};for(let type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,release);
   b.addEventListener('click',e=>{if(e.detail===0){cancel();let v=k==='KeyW'?1:k==='KeyS'?-1:0;if(v)move(Math.sin(pos.yaw)*v*.8,-Math.cos(pos.yaw)*v*.8);else pos.yaw+=(k==='ArrowLeft'?-1:1)*.28;needDraw=true;wakeWorld11()}})
 }
 control('worldFwd7','KeyW');control('worldBack7','KeyS');control('worldLeft7','ArrowLeft');control('worldRight7','ArrowRight');
 $('worldMap7').addEventListener('click',mapToggle);$('worldCloseRoutes7').addEventListener('click',mapToggle);$('worldEnter7').addEventListener('click',enter);
 $('worldRoutesList7').innerHTML=destinations.map((z,i)=>'<button data-route="'+i+'"><b>'+z.short+'<span>'+(api.action?.(i)??z.short)+'</span></b><small></small></button>').join('');
 $('worldRoutesList7').addEventListener('click',e=>{let b=e.target.closest('[data-route]');if(b){routeTo(+b.dataset.route,false);if(!direct25){canvas.focus();wakeWorld11()}}});
 canvas.addEventListener('pointerdown',e=>{if(miniOpen||drag||e.button>0||!api.live())return;drag={tap:e.isPrimary!==false&&finger===null&&!held.size,x:e.clientX,y:e.clientY,last:e.clientX,total:0};pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);wakeWorld11()});
 canvas.addEventListener('pointermove',e=>{if(!drag||pointer!==e.pointerId)return;let dx=e.clientX-drag.last;drag.total+=Math.abs(dx);drag.last=e.clientX;if(drag.total>5){cancel();pos.yaw-=dx*.006*api.sensitivity();needDraw=true}});
 // Invert the ground projection for short walks only. Never route through scenery.
 function groundTap22(x,y){
   const w=canvas.width,h=canvas.height,{f,horizon}=framing20(w,h);
   if(y<horizon+.025*h||finger!==null||held.size||keys.size)return;
   const z=[.91,.79,.57,.52][api.runner()]*f/(y-horizon),side=(x-w/2)*z/f;
   const yaw=viewYaw14??pos.yaw,len=Math.hypot(z,side);
   const dx=(Math.sin(yaw)*z+Math.cos(yaw)*side)/len,dy=(-Math.cos(yaw)*z+Math.sin(yaw)*side)/len;
   cancel();release8();
   for(let d=.1;d<=Math.min(7,len)+.001;d+=.1){
     const point={x:pos.x+d*dx,y:pos.y+d*dy};
     if(blocked(point.x,point.y))break;
     stepTo22=point
   }
   wakeWorld11()
 }
 canvas.addEventListener('pointerup',e=>{if(!drag||pointer!==e.pointerId)return;if(drag.tap&&finger===null&&!held.size&&api.live()&&!miniOpen&&drag.total<8&&Math.abs(e.clientX-drag.x)<8&&Math.abs(e.clientY-drag.y)<12){let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;for(let h of hits){if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h){routeTo(h.i);drag=null;pointer=null;return}}groundTap22(x,y)}drag=null;pointer=null});
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(pointer===e.pointerId){drag=null;pointer=null}});
 function loop(t){frame=0;if(!run)return;
   if(!active||!api.live()||document.hidden){run=false;keys.clear();held.clear();release8();return}
   if(direct25){showDirect25();run=false;return}
   if(!ready){
    // Wait on the illustrated cover, without moving the player behind it.
    const n=nearest(pos.x,pos.y);update(n);run=false;return
   }
   const elapsed=last?Math.max(0,(t-last)/1000):0,dt=Math.min(.12,elapsed);frameTime20=1000*elapsed;last=t;
   const down=k=>keys.has(k)||held.has(k),rawTurn=(down('ArrowRight')||down('KeyR')?1:0)-(down('ArrowLeft')||down('KeyQ')?1:0),rawFwd=(down('KeyW')||down('ArrowUp')?1:0)-(down('KeyS')||down('ArrowDown')?1:0),side=(down('KeyD')?1:0)-(down('KeyA')?1:0);
   let ease=1-Math.exp(-dt*19);
   turn8+=(clamp(axis+rawTurn,-1,1)-turn8)*ease;pace8+=(clamp(drive+rawFwd,-1,1)-pace8)*ease;
   let turn=Math.abs(turn8)>.02?turn8:0,fwd=Math.abs(pace8)>.02?pace8:0;
   let speed=[4.65,5.25,3.95,3.65][api.runner()],moving=false;
   if(!miniOpen&&(turn||fwd||side)){cancel();pos.yaw+=turn*dt*1.75*api.sensitivity();let norm=Math.max(1,Math.hypot(fwd,side));move((Math.sin(pos.yaw)*fwd+Math.cos(pos.yaw)*side)*speed*dt/norm,(-Math.cos(pos.yaw)*fwd+Math.sin(pos.yaw)*side)*speed*dt/norm);moving=!!(fwd||side);needDraw=true}
   else if(!miniOpen&&stepTo22&&dt>0){
     const d=dist(pos,stepTo22),r=Math.min(1,speed*dt/Math.max(.001,d));
     move((stepTo22.x-pos.x)*r,(stepTo22.y-pos.y)*r);moving=needDraw=true;
     if(r===1||dist(pos,stepTo22)>=d-.001){stepTo22=null;save()}
   }else if(target>=0&&walk.length){
      // Carry unused travel across waypoints and substep collision checks.
      const bearing=angle(pos,walk[0])-pos.yaw;
      let budget=speed*Math.min(.32,elapsed)*clamp((Math.cos(bearing)+.35)/1.1,.18,1);
      while(walk.length&&budget>.001){
        const next=walk[0],d=dist(pos,next);
        if(d<.025){walk.shift();continue}
        const amount=Math.min(.09,budget,d),before={x:pos.x,y:pos.y};
        move((next.x-pos.x)/d*amount,(next.y-pos.y)/d*amount);
        if(dist(before,pos)<amount*.1){
          const retry=route(pos.x,pos.y,target);
          if(retry.length&&dist(retry[0],next)>.12){walk=retry;routeLength07=remaining07();guideCache19=makeGuide20(target,retry)}else cancel();
          break
        }
        budget-=amount;moving=true;if(dist(pos,next)<.025)walk.shift();
      }
      if(walk.length){
        const point=walk[0],next=walk[1]||point,blend=clamp((1.4-dist(pos,point))/Math.max(.25,dist(point,next)),0,1);
        const a=angle(pos,{x:point.x+blend*(next.x-point.x),y:point.y+blend*(next.y-point.y)}),delta=Math.atan2(Math.sin(a-pos.yaw),Math.cos(a-pos.yaw));
        pos.yaw+=clamp(delta,-dt*4.5,dt*4.5);
      }
      needDraw=true
   }else if(target>=0){let a=entryYaw20[target],delta=Math.atan2(Math.sin(a-pos.yaw),Math.cos(a-pos.yaw));pos.yaw+=clamp(delta,-dt*3,dt*3);needDraw=true;if(Math.abs(delta)<.035){pos.yaw=a;let reached=target;target=-1;save();api.arrive(reached)}}
   pos.yaw=(pos.yaw+TAU)%TAU;
   // Smooth the view alone. Movement and collisions continue to use the
   // authoritative position, and turning never trails by more than 0.10 rad.
   if(viewYaw14===null||api.reduced())viewYaw14=pos.yaw;
   let turnDelta=Math.atan2(Math.sin(pos.yaw-viewYaw14),Math.cos(pos.yaw-viewYaw14));
   if(Math.abs(turnDelta)>.001){
    viewYaw14=pos.yaw-clamp(turnDelta,-.10,.10)*(1-Math.min(1,dt/.055));
    needDraw=true;
   }else viewYaw14=pos.yaw;
   motion+=(Number(moving)-motion)*Math.min(1,dt*8);step+=dt*speed*(moving?1.6:0);if(moving&&t-stepSound>340){stepSound=t;api.foot()}
   if((moving||turn||target>=0||drag)&&t-lastSave>800){save();lastSave=t}
   let n=nearest(pos.x,pos.y);api.distance(n.distance);const hint=prompt20(n);const left=target>=0?remaining07():0;let status=Math.ceil(left)+'|'+n.index+'|'+hint.index+'|'+Math.round(hint.distance)+'|'+(n.distance<=2.85)+'|'+target+'|'+!!stepTo22+'|'+miniOpen;
   if(status!==lastStatus){lastStatus=status;update(n,left)}
   try{
    if(!miniOpen&&t-lastDraw>=(scene13?.mode()==='canvas'?32:15)&&(needDraw||(!api.reduced()&&t-lastDraw>110))){
      lastDraw=t;needDraw=false;draw(t);
      if(t-lastMap20>80||target<0&&!moving){drawMap();lastMap20=t}
    }
   }catch(error){directFarm25(error);return}
   if(miniOpen){run=false;return}
   // Let an idle farm sleep between leaf frames. An input immediately wakes it.
   if(needDraw||keys.size||held.size||stepTo22||target>=0||finger!==null||drag||turn||fwd||motion>.02)frame=requestAnimationFrame(loop);
   else{
    run=false;
    if(!api.reduced()&&!inspect10)idle23=setTimeout(()=>{idle23=0;wakeWorld11()},112)
   }
 }
 function update(n,left=0){const near=n.distance<=2.85,hint=prompt20(n);
   if(n.index!==lastNear){lastNear=n.index;api.near(n.index)}
   const prompt=$('worldPrompt7');
   prompt.classList.toggle('walking07',target>=0&&routeLength07>0);
   if(target>=0&&routeLength07>0)prompt.style.setProperty('--walk07',Math.round(100*clamp(1-left/routeLength07,0,1))+'%');
   $('worldPlace7').textContent=stepTo22?'Walking':target>=0?destinations[target].short:near?destinations[n.index].short:'Explore the farm';
   $('worldDetail7').textContent=stepTo22?'Tap Stop to wander':target>=0?(left>.1?Math.ceil(left)+' m to go':'Arriving…'):near?api.detail(n.index):Math.max(1,Math.round(hint.distance))+' m to '+destinations[hint.index].short;
   $('worldEnter7').textContent=stepTo22||target>=0?'Stop':near?api.action(n.index):'Walk to '+destinations[hint.index].short;
   $('worldControls7').classList.toggle('near10',near||target>=0);
   $('worldEnter7').classList.toggle('near7',near);$('worldEnter7').setAttribute('aria-label',$('worldEnter7').textContent);
   $('worldRoutesList7').querySelectorAll('[data-route]').forEach((b,i)=>{if(!miniOpen)return;const line=b.querySelector('span');if(line)line.textContent=api.action?.(i)??destinations[i].short;b.lastElementChild.textContent=i===n.index&&near?'Here':Math.round(dist(pos,destinations[i]))+' m';b.classList.toggle('close7',i===n.index)})
 }
 function drawMap(){
   const stamp=[ready,Math.round(pos.x*5),Math.round(pos.y*5),Math.round(pos.yaw*50),target,api.guide?.()].join('|');
   if(stamp===mapStamp20)return;mapStamp20=stamp;let w=map.width,h=map.height;mc.clearRect(0,0,w,h);mc.fillStyle='#344728';mc.fillRect(0,0,w,h);if(ready)mc.drawImage(terra,offset*scale,offset*scale,64*scale,64*scale,0,0,w,h);const k=w/64;mc.strokeStyle='#ccaa5f';mc.lineWidth=2.7;mc.lineCap='round';for(let path of paths){mc.beginPath();path.forEach(([x,y],i)=>i?mc.lineTo(x*k,y*k):mc.moveTo(x*k,y*k));mc.stroke()}mc.fillStyle='#73b5c9';mc.beginPath();mc.ellipse(pond.x*k,pond.y*k,pond.rx*k,pond.ry*k,0,0,TAU);mc.fill();
   if(target>=0&&walk.length){
    mc.save();mc.lineWidth=3;mc.strokeStyle='#62431c';mc.beginPath();mc.moveTo(pos.x*k,pos.y*k);
    for(const q of walk)mc.lineTo(q.x*k,q.y*k);
    mc.stroke();mc.lineWidth=1.7;mc.strokeStyle='#ffe281';mc.stroke();mc.restore()
   }
   for(let [i,z] of destinations.entries()){mc.fillStyle=i===target?'#fff4ae':i===api.guide?.()?'#ffb820':'#66401d';mc.beginPath();mc.arc(z.x*k,z.y*k,i===target||i===api.guide?.()?5:2.8,0,TAU);mc.fill()}mc.save();mc.translate(pos.x*k,pos.y*k);mc.rotate(pos.yaw);mc.beginPath();mc.moveTo(0,-6.5);mc.lineTo(4,4.5);mc.lineTo(0,2);mc.lineTo(-4,4.5);mc.closePath();mc.fillStyle='#fff8dd';mc.strokeStyle='#452c16';mc.lineWidth=1.2;mc.stroke();mc.fill();mc.restore()}
 let guideCache19=null;
 // Space prints backwards from the fixed entrance. They stay in world space
 // as the player walks and can continue around corners behind occluding geometry.
 function makeGuide20(i,path){
   const points=[{x:pos.x,y:pos.y},...path],steps=[];
   let offset=.45,index=0;
   for(let j=points.length-1;j>0;j--){
     const p=points[j],q=points[j-1],len=dist(p,q);if(!len)continue;
     const dx=(p.x-q.x)/len,dy=(p.y-q.y)/len;
     for(;offset<len;offset+=.68){
       const side=index++%2?.076:-.076;
       const a={x:p.x-dx*offset+dy*side,y:p.y-dy*offset-dx*side,dx,dy};
       if(!blocked(a.x,a.y,.21))steps.push(a)
     }
     offset-=len
   }
   return {i,points,steps:steps.reverse()}
 }
 function prints19(t){
   const i=target>=0?target:api.guide?.()??-1;
   if(i<0||miniOpen||interactionDistance(pos,i)<(target>=0?.65:2.85))return [];
   if(target<0&&guideCache19?.i===i){
    let best=Infinity;
    const path=guideCache19.points;
    for(let j=1;j<path.length;j++){
      const p=path[j-1],q=path[j],dx=q.x-p.x,dy=q.y-p.y;
      const k=clamp(((pos.x-p.x)*dx+(pos.y-p.y)*dy)/(dx*dx+dy*dy||1),0,1);
      best=Math.min(best,(pos.x-p.x-k*dx)**2+(pos.y-p.y-k*dy)**2)
    }
    if(best>1.0)guideCache19=null
   }
   if(guideCache19?.i!==i)guideCache19=makeGuide20(i,target>=0?walk:route(pos.x,pos.y,i));
   const all=guideCache19.steps;
   let start=0,best=Infinity;
   for(let j=0;j<all.length;j++){
     const a=all[j],d=(pos.x-a.x)**2+(pos.y-a.y)**2;
     if(d<best){best=d;start=j}
   }
   const next=all[start];if(next&&(pos.x-next.x)*next.dx+(pos.y-next.y)*next.dy>0)start++;
   return all.slice(start,start+18)
 }
 function draw(t){
   let drawStart13=performance.now();let rect=canvas.getBoundingClientRect();if(rect.width<5||rect.height<5)return;
   const ratio=Math.min(scene13?.mode()==='canvas'?1.25:2.25,1600/Math.max(rect.width,rect.height),typeof devicePixelRatio==='number'?Math.max(1,devicePixelRatio):2)*renderQuality13;let w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   const camera={...pos,yaw:viewYaw14??pos.yaw};
   const framing=framing20(w,h),f=framing.f,eye=[.91,.79,.57,.52][api.runner()],horizon=framing.horizon+(api.reduced()?0:([Math.sin(step),Math.sin(step*1.33),Math.abs(Math.sin(step*.83))*2-1,Math.sin(step*.7)][api.runner()])*motion*Math.min([3,4,6,1.5][api.runner()],h*.008)),cos=Math.cos(camera.yaw),sin=Math.sin(camera.yaw),vw=w/2;
   let sky=ctx.createLinearGradient(0,0,0,h*.65);sky.addColorStop(0,'#8ccde6');sky.addColorStop(1,'#d4e6de');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   const skyIm=images['world/sky.webp'];if(ok(skyIm)){let tw=w*1.6,shift=camera.yaw/TAU*tw*4;for(let i=-1;i<6;i++){if(i*tw-shift+tw<0||i*tw-shift>w)continue;ctx.save();ctx.translate(i*tw-shift,0);if((i+4)%2){ctx.translate(tw,0);ctx.scale(-1,1)}ctx.drawImage(skyIm,0,0,tw,horizon+5);ctx.restore()}}
   window.weather30?.sky(ctx,w,h,f,horizon,camera,t,api.reduced(),tier20);
   // Same sky bearing as the painted horizon. Keep the flock behind the
   // distant hills and the complete scene, with no extra frame requests.
   if(!api.reduced()&&tier20>=2&&window.flockRC){
    const skyTurn=camera.yaw/TAU*4+t*.000045;
    const x=(1.17-(skyTurn-Math.floor(skyTurn))*1.6)*w;
    window.flockRC(ctx,x,horizon*.51,Math.max(4,Math.min(w*.022,h*.013)),t*.001)
   }
   const hill=images['world/hills.webp'];if(ok(hill)){let tw=w*.9,hh=h*.29,shift=camera.yaw/TAU*tw*4;for(let i=-1;i<7;i++){let x=i*tw-shift;if(x+tw<0||x>w)continue;ctx.save();ctx.translate(x,horizon-hh*.73);if(i%2){ctx.translate(tw,0);ctx.scale(-1,1)}ctx.drawImage(hill,0,0,tw,hh);ctx.restore()}}
   if(ready&&scene13?.mode()!=='webgl'){
      if(!rotated){rotated=document.createElement('canvas');rotated.width=rotated.height=rs;rc=rotated.getContext('2d',{alpha:false})}
      let signature=pos.x.toFixed(3)+'|'+pos.y.toFixed(3)+'|'+camera.yaw.toFixed(3);if(signature!==groundPose){groundPose=signature;rc.setTransform(1,0,0,1,0,0);rc.fillStyle='#7a9f3c';rc.fillRect(0,0,rs,rs);rc.translate(half,half);rc.rotate(-camera.yaw);rc.drawImage(terra,-(pos.x+offset)*scale,-(pos.y+offset)*scale);rc.setTransform(1,0,0,1,0,0);}
      let y0=Math.floor(horizon);for(let y=y0;y<h;y+=2){let dep=clamp(f*eye/Math.max(1,y-horizon),.22,49),sw=dep*w/f*scale,sy=half-dep*scale,sh=Math.min(32,Math.max(.8,2*dep*dep/(f*eye)*scale));ctx.drawImage(rotated,half-sw/2,sy-sh/2,sw,sh,0,y,w,Math.min(2,h-y));if(dep>12){ctx.fillStyle='rgba(178,197,130,'+Math.min(.42,(dep-12)/83)+')';ctx.fillRect(0,y,w,Math.min(2,h-y))}}
   }else{if(rotated){rotated.width=rotated.height=1;rotated=rc=null;groundPose=''}ctx.fillStyle='#83a63c';ctx.fillRect(0,horizon,w,h-horizon)}
   let haze=ctx.createLinearGradient(0,horizon-9,0,horizon+13);haze.addColorStop(0,'#b3c78b00');haze.addColorStop(.42,'#b3c78b70');haze.addColorStop(.65,'#b3c78b32');haze.addColorStop(1,'#b3c78b00');ctx.fillStyle=haze;ctx.fillRect(0,horizon-9,w,22);
   function project(o){let dx=o.x-pos.x,dy=o.y-pos.y,z=dx*sin-dy*cos,x=dx*cos+dy*sin;return {z,sx:vw+x*f/z,foot:horizon+eye*f/z,k:f/z}}
   if(ready&&scene13){scene13.render(ctx,w,h,f,horizon,eye,camera,t,api.reduced(),prints19(t),api.runner(),target>=0?target:api.guide?.(),api.ribbons?.()||0,renderQuality13);const loading=$('worldLoading13');if(loading&&!loading.hidden)loading.hidden=true}else if(ready){const loading=$('worldLoading13');if(loading)loading.hidden=true}
   hits=[];
   if(!ready)return;
   // Screen hitboxes derive from the sign's actual fixed plane, not sprite size.
   for(let o of objects){if(!('sign'in o))continue;
    let p=project(o);if(p.z<.8||p.z>18||Math.abs(p.sx-vw)>vw+p.k*1.3||!clearLine(pos,{x:o.x+(pos.x-o.x)*.8/dist(pos,o),y:o.y+(pos.y-o.y)*.8/dist(pos,o)},.04))continue;
    let a=project({x:o.x-o.ax*.52,y:o.y-o.ay*.52}),b=project({x:o.x+o.ax*.52,y:o.y+o.ay*.52});if(Math.min(a.z,b.z)<.2)continue;
    let min=Math.min(a.sx,b.sx),max=Math.max(a.sx,b.sx),top=Math.min(a.foot-.98*a.k,b.foot-.98*b.k),base=Math.max(a.foot-.50*a.k,b.foot-.50*b.k);
    if(max-min>8&&max>0&&min<w&&base>0&&top<h)hits.push({x:min-7,y:top-7,w:max-min+14,h:base-top+14,i:o.sign,z:p.z});
   }
   hits.sort((a,b)=>a.z-b.z);
   if(inspect10){ctx.save();ctx.fillStyle='#fff';ctx.font='14px system-ui';ctx.fillText('RC1 · '+(scene13?.mode()||'loading')+' · '+(scene13?.triangleCount||0)+' fixed triangles',12,h-12);ctx.restore()}
   if(!api.reduced()&&dist(camera,destinations[2])<8){
    ctx.save();ctx.fillStyle='#ffedbf';
    for(let i=0;i<(tier20<2?5:11);i++){let y=(i*.37+t*.000045)%1;ctx.globalAlpha=.42*Math.sin(y*Math.PI);ctx.beginPath();ctx.arc(w*(.5+.39*Math.sin(27*i)+.035*Math.cos(6*y+i)),h*(.84-.58*y),h*.0018,0,TAU);ctx.fill()}
    ctx.restore()
   }else if(!api.reduced()&&dist(camera,pond)>10){let leaves=['parts/leaf1.webp','parts/leaf2.webp'];for(let i=0;i<(tier20<2?2:5);i++){let im=images[leaves[i%2]];if(!ok(im))continue;let phase=(t*.000044+i*.217)%1,x=((i*.31+phase*.15+Math.sin(phase*8+i)*.07)%1+1)%1*w,y=(phase*1.2-.1)*h,s=h*(.014+i*.0025);ctx.save();ctx.translate(x,y);ctx.rotate(phase*9+i);ctx.globalAlpha=.6;ctx.drawImage(im,-s/2,-s/2,s,s*im.naturalHeight/im.naturalWidth);ctx.restore()}}
   window.weather30?.light(ctx,w,h,horizon,camera,project,t,api.reduced(),tier20,clearLine);
   let wash=ctx.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#12291311');wash.addColorStop(.22,'#00000000');wash.addColorStop(.65,'#00000000');wash.addColorStop(1,'#16220f4b');ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);measure20(t,performance.now()-drawStart13)
 }
 return {start:reset,stop,key,go:routeTo,get direct(){return direct25},refresh(){if(direct25){showDirect25();return}needDraw=true;lastStatus='';wakeWorld11();},save,get ready(){return warmFarm11()},inspect:()=>({...pos,target,renderer:direct25?'direct':scene13?.mode(),triangles:scene13?.triangleCount,visible:scene13?.stats(),quality:renderQuality13}),...(inspect10?{view(p){pos=safePose(p);viewYaw14=pos.yaw;draw(performance.now());drawMap();return scene13?.mode()}}:{})}
};
})();
