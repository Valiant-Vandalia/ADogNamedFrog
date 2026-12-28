/* V13: static world geometry textured exclusively with original illustration crops.
   World coordinates never depend on camera distance or bearing. */
'use strict';
(()=>{
const TAU=2*Math.PI, M='world/mesh-hd/', meshFiles=['barn-front','barn-boards','barn-wall','barn-roof','silo-cap','silo-wall','ground-stone','house-front','house-entry','house-porch-roof','house-porch-wood','house-step','house-boards','shed-front','bark','bark-green','foliage-autumn','foliage-green','foliage-bush','ribbon'].map(x=>M+x+'.webp');
const materialFiles14=['house-board','shed-board','door-board','house-shingle','shed-shingle','ground-grain'].map(x=>'world/material14/'+x+'.webp');
window.meshAssets13=[...meshFiles,...materialFiles14];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The same steps serve synchronous geometry inspection and the playable farm.
// Yield between complete objects, never expose a partly built scene.
window.createScene13=function(layout,images,boards,terrain,review=true){
 const job=build(layout,images,boards,terrain,review);
 if(!review&&typeof window.MessageChannel==='function')return buildInSlices(job);
 let result;do{result=job.next()}while(!result.done);return result.value
};
async function buildInSlices(job){
 const channel=new MessageChannel();
 const yieldTask=()=>new Promise(resolve=>{
  channel.port1.onmessage=()=>resolve();
  channel.port2.postMessage(1)
 });
 try{
  for(;;){
   const until=performance.now()+5;
   do{
    const step=job.next();
    if(step.done)return step.value;
    if(step.value)break
   }while(performance.now()<until);
   await yieldTask()
  }
 }finally{channel.port1.close();channel.port2.close()}
}
function* build(layout,images,boards,terrain,review){
 const canvas=document.createElement('canvas');let gl=null;
 try{gl=canvas.getContext('webgl',{alpha:true,depth:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});}catch(e){}
 // Keep the same scene on GPUs unable to hold the atlas or the ground.
 if(gl&&gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048)gl=null;
 layout.syncAssets24?.(images);
 const faces=[],coarseFaces=[],characters=[],textures=new Map(),atlas=document.createElement('canvas');const maxTexture=gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):4096;
 // Rectangular atlas packs native source pixels, never stretches an image into a fixed tile.
 // A 32-pixel allocation grid keeps the padded atlas inside a 16 MiB budget.
 atlas.width=Math.min(2048,maxTexture||2048);atlas.height=Math.min(2048,maxTexture||2048);
 const scratch=document.createElement('canvas');
 const ac=atlas.getContext('2d',{willReadFrequently:true}),cell=32,cols=atlas.width/cell,rows=atlas.height/cell,occupied=new Uint8Array(cols*rows);
 function reserve(w,h){const cw=Math.ceil((w+4)/cell),ch=Math.ceil((h+4)/cell);
   for(let y=0;y<=rows-ch;y++)for(let x=0;x<=cols-cw;x++){
     let ok=true;for(let j=0;j<ch&&ok;j++)for(let i=0;i<cw;i++)if(occupied[(y+j)*cols+x+i]){ok=false;break}
     if(ok){for(let j=0;j<ch;j++)for(let i=0;i<cw;i++)occupied[(y+j)*cols+x+i]=1;return [x*cell+2,y*cell+2]}
   }return null
 }
 const point=(x,h,y)=>[x,h,y];
 const available=im=>im&&im.complete!==false&&(im.naturalWidth??im.width)>2&&(im.naturalHeight??im.height)>2;
 // Geometry never depends on a successful download. Reserve an opaque palette
 // before larger images. Even a full atlas can still draw a complete structure.
 const fallback24=new Map();
 for(const [material,color] of Object.entries({
   timber:'#98602a',boards:'#be854a',roof:'#795442',barn:'#ac3921',stone:'#baab8e',glass:'#578188',
   hedge:'#778c39',autumn:'#c8771e',green:'#577b28',hay:'#e7a333',cloth:'#b92f1c'
 })){
   const [x,y]=reserve(24,24);
   ac.fillStyle=color;ac.fillRect(x-2,y-2,28,28);
   const wood=['timber','boards','barn','hay'].includes(material);
   for(let i=0;i<18;i++){
    ac.fillStyle=i%2?'#fff1ac24':'#451c0b21';
    const a=i*13%19,b=i*11%23;
    if(wood)ac.fillRect(x+b,y+a,1,4+(i%6));
    else ac.fillRect(x+a,y+b,2+(i%4),2)
   }
   fallback24.set(material,{x,y,w:24,h:24,ratio:1,sourceWidth:24,sourceHeight:24,fallback:material})
 }
 function substitute24(name){
   const material=/roof|shingle/.test(name)?'roof':/barn/.test(name)?'barn':/silo|stone/.test(name)?'stone':
    /foliage-autumn/.test(name)?'autumn':/foliage-green/.test(name)?'green':/foliage/.test(name)?'hedge':
    /house-window/.test(name)?'glass':/ribbon/.test(name)?'cloth':/hay/.test(name)?'hay':
    /board|signwood/.test(name)?'boards':'timber';
   const tex=fallback24.get(material);textures.set(name,tex);return tex
 }
 // These are interior samples of the original paintings. They are used on
 // small, physical surfaces so a close view never stretches an entire scene.
 const materials14={
   'mat14:hay':['hay.webp',[28,60,132,132]],
   'mat14:hay-top':['hay.webp',[57,14,144,36]],
   'mat14:shed-door':[M+'shed-front.webp',[91,145,144,208]],
   'mat14:house-door':[M+'house-entry.webp',[112,2,166,125]],
   'mat14:house-window':[M+'house-entry.webp',[39,2,83,86]]
 };
 function source(name,crop){if(textures.has(name))return textures.get(name);
   const material=materials14[name];
   const sign=name.startsWith('sign:');
   let im=sign?boards[+name.slice(5)]:images[material?material[0]:name];
   if(!available(im)&&sign){
    // Keep the destination readable even when a generated label is unavailable.
    im=document.createElement('canvas');im.width=320;im.height=122;
    const q=im.getContext('2d'),d=layout.destinations[+name.slice(5)];
    q.fillStyle='#75441f';q.fillRect(0,0,320,122);q.fillStyle='#fff6d4';
    q.font='bold 40px Georgia,serif';q.textAlign='center';q.textBaseline='middle';
    d.lines.forEach((line,j)=>q.fillText(line,160,61+(j-(d.lines.length-1)/2)*44,296));
   }
   if(!available(im))return substitute24(name);
   const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
   const b=crop||material?.[1]||layout.trims[name]||[0,0,iw,ih],sw=b[2]-b[0],sh=b[3]-b[1];
   const priority=/-(front|entry|swim)\.webp$/.test(name),limit=priority?800:512;
   let scale=Math.min(1,limit/Math.max(sw,sh)),w,h,slot;
   // Largest assets are reserved first below. A small legacy GPU may downscale
   // lesser assets; no source is ever artificially enlarged in the atlas.
   do{w=Math.max(1,Math.round(sw*scale));h=Math.max(1,Math.round(sh*scale));slot=reserve(w,h);scale*=.75}while(!slot&&scale>.10)
   if(!slot)return substitute24(name);
   // Extrude edges in a small tile. Copying the 2048² canvas into
   // itself four times for every texture can repeatedly snapshot 16 MiB.
   const [x,y]=slot;
   scratch.width=w+4;scratch.height=h+4;
   const tile=scratch.getContext('2d',{willReadFrequently:true});
   ac.drawImage(im,b[0],b[1],sw,sh,x,y,w,h);
   tile.drawImage(atlas,x,y,w,h,2,2,w,h);
   tile.drawImage(scratch,2,2,1,h,0,2,2,h);tile.drawImage(scratch,w+1,2,1,h,w+2,2,2,h);
   tile.drawImage(scratch,0,2,w+4,1,0,0,w+4,2);tile.drawImage(scratch,0,h+1,w+4,1,0,h+2,w+4,2);
   ac.drawImage(scratch,0,2,2,h,x-2,y,2,h);ac.drawImage(scratch,w+2,2,2,h,x+w,y,2,h);
   ac.drawImage(scratch,0,0,w+4,2,x-2,y-2,w+4,2);ac.drawImage(scratch,0,h+2,w+4,2,x-2,y+h,w+4,2);
   const tex={x,y,w,h,ratio:sw/sh,sourceWidth:sw,sourceHeight:sh};textures.set(name,tex);return tex;
 }
 // Reserve the largest hero scenery and resident textures before smaller props.
 const preloads=[...meshFiles,...materialFiles14.filter(n=>!n.endsWith('ground-grain.webp')),...layout.objects.filter(o=>o.resident).map(o=>o.src)]
   .filter((n,i,a)=>a.indexOf(n)===i&&available(images[n]))
   .sort((a,b)=>{const size=n=>(images[n].naturalWidth||images[n].width)*(images[n].naturalHeight||images[n].height);return size(b)-size(a)});
 for(const n of preloads){source(n);yield}
 function polygon(list,pts,name,uv=null,shade=1,crop=null){
   const tex=source(name,crop);
   const coords=uv||[[0,1],[1,1],[1,0],[0,0]];
   for(let i=1;i<pts.length-1;i++){const ids=[0,i,i+1];list.push({v:ids.map(k=>[pts[k][0],pts[k][1],pts[k][2],(tex.x+coords[k][0]*tex.w)/atlas.width,(tex.y+coords[k][1]*tex.h)/atlas.height,(Array.isArray(shade)?shade[k]:shade)]),tex:name});}
 }
 function quad(list,a,b,c,d,src,shade=1,uv=null){polygon(list,[a,b,c,d],src,uv,shade)}
 function cuboid(list,x,y,w,d,bottom,top,angle,src,shade=1){
   const cos=Math.cos(angle),sin=Math.sin(angle);const p=(u,h,v)=>point(x+u*cos-v*sin,h,y+u*sin+v*cos);
   const c=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
   c.forEach(([u,v],i)=>{const [a,b]=c[(i+1)%4];quad(list,p(u,bottom,v),p(a,bottom,b),p(a,top,b),p(u,top,v),src,shade*[.87,.72,.95,.80][i])});
   polygon(list,c.map(([u,v])=>p(u,top,v)),src,null,shade*1.06);
 }
 function trunk(x,y,r,h,src,topRatio=.65,bottom=0){
   for(let i=0;i<10;i++){let a=i*TAU/10,b=(i+1)*TAU/10;const p=(t,r,h)=>point(x+Math.cos(t)*r,h,y+Math.sin(t)*r);
    quad(faces,p(a,r,bottom),p(b,r,bottom),p(b,r*topRatio,h),p(a,r*topRatio,h),src,.88+.12*Math.cos(a));
   }
 }
 // A painted, irregular solid crown. Texture and colors are sampled from the
 // actual book art, not synthesized imagery. All lobes stay fixed in the world.
 function lobe(x,y,h,rx,ry,rz,src,seed){
   function make(list,n,m,detail){
    const start=list.length;
    function q(i,j){let a=i*TAU/n,b=j*Math.PI/m,wig=1+.055*Math.sin(a*3+b*4+seed)*Math.sin(b)+.04*Math.cos(a*5-b*3)*Math.sin(b);
      return point(x+Math.cos(a)*Math.sin(b)*rx*wig,h+Math.cos(b)*ry*wig,y+Math.sin(a)*Math.sin(b)*rz*wig)}
    const sh=(i,j)=>.91+.095*Math.cos(j*Math.PI/m)+.055*Math.cos(i*TAU/n-1.4)*Math.sin(j*Math.PI/m);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const uv=[[i/n,j/m],[(i+1)/n,j/m],[(i+1)/n,(j+1)/m],[i/n,(j+1)/m]];
      polygon(list,[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],src,uv,[sh(i,j),sh(i+1,j),sh(i+1,j+1),sh(i,j+1)]);
    }
    if(detail)for(let i=start;i<list.length;i++)list[i].detail=true;
   }
    make(faces,14,8,true);make(coarseFaces,6,4,false)
 }
 function branch(x,y,h,tx,ty,th,r,src){
   const dx=tx-x,dy=ty-y,dh=th-h,d=Math.hypot(dx,dy)||1,l=Math.hypot(d,dh),ux=-dy/d,uz=dx/d,vx=-dx*dh/(d*l),vz=-dy*dh/(d*l),vh=d/l;
   const p=(a,end)=>{const rr=r*(end?.35:1);return point((end?tx:x)+rr*(ux*Math.cos(a)+vx*Math.sin(a)),(end?th:h)+rr*vh*Math.sin(a),(end?ty:y)+rr*(uz*Math.cos(a)+vz*Math.sin(a)))};
   for(let i=0;i<7;i++){let a=i*TAU/7,b=(i+1)*TAU/7;quad(faces,p(a,0),p(b,0),p(b,1),p(a,1),src,.84+.12*Math.cos(a))}
 }
 function building(o){
   const kind=o.building,src=s=>M+kind+'-'+s+'.webp',p=(u,h,v)=>point(o.x+u*o.ux+v*o.fx,h,o.y+u*o.uy+v*o.fy),w=o.width,d=o.depth;
   let contour,raw,box;
   if(kind==='house'||kind==='shed'){timberBuilding14(o,p);return}
   if(kind==='barn'){raw=[[46,480],[550,480],[550,310],[583,308],[495,135],[295,8],[100,135],[10,308],[46,310]];box=[7,5,580,487]}
   else{raw=[[276,398],[475,398],[475,160],[507,158],[399,23],[266,181],[276,181]];box=[262,17,248,391]}
   // A single affine UV mapping across the entire facade preserves the painted
   // door and window lines even when a player examines the building at an angle.
   const minX=Math.min(...raw.map(a=>a[0])),maxX=Math.max(...raw.map(a=>a[0])),minY=Math.min(...raw.map(a=>a[1])),maxY=Math.max(...raw.map(a=>a[1]));
   contour=raw.map(([x,y])=>[(x-minX)/(maxX-minX)-.5,(maxY-y)/(maxY-minY)]);
   const surface=(v)=>contour.map(([u,h])=>p(u*w,h*o.h,v));
   const uv=raw.map(([x,y])=>[clamp((x-box[0])/box[2],.009,.991),clamp((y-box[1])/box[3],.009,.991)]);
   // Triangulate separately at eaves so no gap or artwork from outside the silhouette is mapped.
   const facade=surface(d/2),back=surface(-d/2);
   const rearUV=contour.map(([u,h])=>[u+.5,1-h]);
   for(const ids of [[0,1,2],[0,2,8],[7,8,2],[7,2,3],[7,3,4],[7,4,5],[7,5,6]]){
     polygon(faces,ids.map(i=>facade[i]),src('front'),ids.map(i=>uv[i]),1);
     polygon(faces,ids.map(i=>back[i]),src('boards'),ids.map(i=>rearUV[i]),.78);
   }
   for(let i=1;i<contour.length;i++){let a=contour[i],b=contour[(i+1)%contour.length];if(a[1]===0&&b[1]===0)continue;
     const roof=a[1]>.4&&b[1]>.4&&Math.abs(a[1]-b[1])>.10;
     const wall=kind==='shed'?'boards':i===1?'wall':'boards';
     const bands=roof?3:2;for(let j=0;j<bands;j++){let z0=d/2-j*d/bands,z1=d/2-(j+1)*d/bands;quad(faces,p(a[0]*w,a[1]*o.h,z0),p(a[0]*w,a[1]*o.h,z1),p(b[0]*w,b[1]*o.h,z1),p(b[0]*w,b[1]*o.h,z0),src(roof?'roof':wall),roof?.89:i%2?.80:.91)}
   }
   if(kind==='house'){const c=p(w*.28,o.h*.64,-d*.19);cuboid(faces,c[0],c[2],.48,.54,o.h*.56,o.h*.99,Math.atan2(o.uy,o.ux),M+'house-chimney.webp',.95)}
   if(kind==='barn'){const c=p(-w*.66,0,-d*.38),r=.9,H=o.h*1.06;
     trunk(c[0],c[2],r,H,M+'silo-wall.webp',1);
     for(let i=0;i<10;i++){let a=i*TAU/10,b=(i+1)*TAU/10;polygon(faces,[point(c[0]+Math.cos(a)*r,H,c[2]+Math.sin(a)*r),point(c[0]+Math.cos(b)*r,H,c[2]+Math.sin(b)*r),point(c[0]+Math.cos(b)*r*.6,H+.5,c[2]+Math.sin(b)*r*.6),point(c[0]+Math.cos(a)*r*.6,H+.5,c[2]+Math.sin(a)*r*.6)],M+'silo-cap.webp',null,.97);
       polygon(faces,[point(c[0]+Math.cos(a)*r*.6,H+.5,c[2]+Math.sin(a)*r*.6),point(c[0]+Math.cos(b)*r*.6,H+.5,c[2]+Math.sin(b)*r*.6),point(c[0],H+.68,c[2])],M+'silo-cap.webp',[[0,1],[1,1],[.5,0]],.98)}
   }
 }
 // Course-by-course siding, framed openings and overlapping roof panels keep
 // the original painted textures legible at walking distance. Every trim,
 // post and step is attached to the same building coordinates.
 function timberBuilding14(o,p){
   const house=o.building==='house',w=o.width,d=o.depth,H=o.h,z=d/2,
     half=w*(house?.43:.46),eave=H*(house?.46:.55),
     siding='world/material14/'+(house?'house':'shed')+'-board.webp',
     roof='world/material14/'+(house?'house':'shed')+'-shingle.webp',
     timber=siding,
     angle=Math.atan2(o.uy,o.ux);
   const box=(u,h,v,bw,bd,bottom,top,tex,shade=1)=>{
     const q=p(u,h,v);cuboid(faces,q[0],q[2],bw,bd,bottom,top,angle,tex,shade)
   };
   const panel=(u0,u1,h0,h1,v,tex,shade=1)=>
     quad(faces,p(u0,h0,v),p(u1,h0,v),p(u1,h1,v),p(u0,h1,v),tex,shade);
   // Horizontal boards wrap the back and sides, including a narrow lower lip.
   for(let j=0;j<7;j++){
     const lo=eave*j/7,hi=eave*(j+1)/7;
     panel(-half,half,lo,hi,z,siding,.98);
     panel(-half,half,lo,hi,-z,siding,.79);
     for(const side of [-1,1]){
       const u=side*half;
       for(let k=0;k<3;k++){
         const a=-z+k*d/3,b=a+d/3;
         quad(faces,p(u,lo,a),p(u,lo,b),p(u,hi,b),p(u,hi,a),siding,.82+k*.025);
       }
     }
     if(j>0)panel(-half,half,lo,lo+H*.004,z+.006,siding,.65);
   }
   for(const v of [-z,z]){
     // Clip each siding course to the gable, retaining its native grain.
     for(let j=0;j<5;j++){
       const lo=eave+(H-eave)*j/5,hi=eave+(H-eave)*(j+1)/5,
         a=half*(1-j/5),b=half*(1-(j+1)/5);
       quad(faces,p(-a,lo,v),p(a,lo,v),p(b,hi,v),p(-b,hi,v),siding,v===z?1:.77);
     }
     // Gable fascia follows both roof slopes.
     for(const s of [-1,1]){
       const edge=w*.52,edgeH=H-(H-eave)*edge/half;
       quad(faces,p(s*edge,edgeH-H*.018,v+.018),p(0,H-H*.018,v+.018),
         p(0,H+H*.012,v+.018),p(s*edge,edgeH+H*.012,v+.018),timber,1.08);
     }
   }
   // Repeat native roof samples over short spans rather than enlarging one tile.
   for(const s of [-1,1])for(let a=0;a<3;a++)for(let b=0;b<2;b++){
     const v0=-z-.12+(d+.24)*a/3,v1=-z-.12+(d+.24)*(a+1)/3,
       u0=s*w*.52*b/2,u1=s*w*.52*(b+1)/2,
       h0=H-(H-eave)*Math.abs(u0)/half,h1=H-(H-eave)*Math.abs(u1)/half;
     quad(faces,p(u0,h0,v0),p(u0,h0,v1),p(u1,h1,v1),p(u1,h1,v0),roof,s<0?.94:1.02);
   }
   // Corner uprights and a recessed door with a frame and latch.
   for(const s of [-1,1])box(s*half,0,z+.018,.12,.12,0,eave,timber,1.02);
   const dw=w*(house?.22:.46),dh=eave*(house?.88:.92);
   panel(-dw/2-.025,dw/2+.025,.025,dh+.02,z+.012,'world/material14/door-board.webp',.52);
   for(let j=0;j<7;j++){
     const a=-dw/2+dw*j/7+.006,b=-dw/2+dw*(j+1)/7-.006;
     quad(faces,p(a,.05,z+.021),p(b,.05,z+.021),p(b,dh,z+.021),
       p(a,dh,z+.021),'world/material14/door-board.webp',.88,[[1,1],[1,0],[0,0],[0,1]]);
   }
   for(const s of [-1,1])box(s*(dw/2+.035),0,z+.045,.08,.09,0,dh+.08,timber,.94);
   box(0,0,z+.045,dw+.16,.10,dh,dh+.085,timber,1.06);
   box(dw*.32,0,z+.085,.075,.07,dh*.42,dh*.48,M+'ground-stone.webp',.68);
   if(house){
     // A small glazed attic window and framed door panel echo the painted house.
     const atticY=eave+(H-eave)*.24,aw=w*.115,ah=H*.105;
     panel(-aw/2-.035,aw/2+.035,atticY-.035,atticY+ah+.035,z+.024,timber,.68);
     panel(-aw/2,aw/2,atticY,atticY+ah,z+.032,'mat14:house-window',1.05);
     box(0,0,z+.055,aw+.10,.11,atticY-.045,atticY,timber,1.02);
     panel(-dw*.25,dw*.25,dh*.54,dh*.89,z+.035,'mat14:house-window',.88);
     for(const s of [-1,1]){
       const u=s*w*.30,ww=w*.145,lo=eave*.39,hi=eave*.83;
       panel(u-ww/2-.045,u+ww/2+.045,lo-.04,hi+.04,z+.022,timber,.69);
       panel(u-ww/2,u+ww/2,lo,hi,z+.03,'mat14:house-window',1.07);
       box(u,0,z+.05,ww+.13,.14,lo-.065,lo,timber,1.05);
     }
     // Porch roof, columns, deck and stairs meet the wall and the ground.
     const front=z+.78,postH=H*.35,roofTop=eave;
     for(let j=0;j<3;j++){
       const a=-w*.48+j*w*.96/3,b=a+w*.96/3;
       quad(faces,p(a,postH,front),p(b,postH,front),p(b,roofTop,z),p(a,roofTop,z),M+'house-porch-roof.webp',1);
     }
     box(0,0,z+.38,w*.94,.82,0,.13,M+'house-step.webp',.93);
     for(const s of [-1,1]){
       box(s*w*.40,0,front-.06,.13,.13,.13,postH,timber,1.08);
       box(s*w*.40,0,z+.38,.075,.72,.42,.49,timber,.96);
     }
     box(0,0,front+.19,w*.45,.40,0,.075,M+'house-step.webp',.93);
   }else{
     // The shed door has a diagonal brace and two short hinges.
     quad(faces,p(-dw*.43,dh*.13,z+.035),p(-dw*.36,dh*.10,z+.035),
       p(dw*.43,dh*.85,z+.035),p(dw*.36,dh*.88,z+.035),timber,.88);
     for(const h of [dh*.22,dh*.76])box(-dw*.36,0,z+.06,dw*.20,.045,h,h+.045,M+'ground-stone.webp',.64);
     box(0,0,z+.08,dw+.12,.24,0,.07,M+'ground-stone.webp',.85);
   }
 }
 function plane(list,x,y,w,bottom,top,theta,src,shade=1,contact=.5){
   const u=Math.cos(theta),v=Math.sin(theta),a=point(x-u*w*contact,bottom,y-v*w*contact),b=point(x+u*w*(1-contact),bottom,y+v*w*(1-contact));
   quad(list,a,b,point(b[0],top,b[2]),point(a[0],top,a[2]),src,shade);
 }
 function parcel14(o,width){
   const angle=o.angle??o.x*.17,c=Math.cos(angle),s=Math.sin(angle),d=Math.min(width,o.h*1.05),
     p=(u,h,v)=>point(o.x+u*c-v*s,h,o.y+u*s+v*c),
     corners=[[-width/2,-d/2],[width/2,-d/2],[width/2,d/2],[-width/2,d/2]],
     hay=o.src==='hay.webp',mat=hay?'mat14:hay':M+'house-boards.webp';
   if(hay){
     const h=o.h,k=h*.135,z=d/2;
     const rim=[[-z+k,0],[z-k,0],[z,k],[z,h-k],[z-k,h],[-z+k,h],[-z,h-k],[-z,k]];
     for(const side of [-1,1])polygon(faces,rim.map(([v,y])=>p(side*width/2,y,v)),mat,rim.map(([v,y])=>[.5+v/d,1-y/h]),.86);
     for(let i=0;i<8;i++){
       const [v,y]=rim[i],[w,b]=rim[(i+1)%8];
       const strip=(l,r,offset,tex,shade)=>{
         const f=(x,y,v)=>p(x,Math.max(0,y+(y-h/2)*offset),v*(1+offset));
         quad(faces,f(l,y,v),f(r,y,v),f(r,b,w),f(l,b,w),tex,shade)
       };
       strip(-width/2,width/2,0,i===4?'mat14:hay-top':mat,[.6,.78,.94,1.02,1.1,.98,.83,.71][i]);
       if(i)for(const x of [-width*.28,width*.28])strip(x-.018,x+.018,.013,M+'house-porch-wood.webp',.68);
     }
     return
   }
   for(let i=0;i<4;i++){
     const [u,v]=corners[i],[a,b]=corners[(i+1)%4];
     quad(faces,p(u,0,v),p(a,0,b),p(a,o.h,b),p(u,o.h,v),mat,[.85,.76,.98,.88][i]);
   }
   polygon(faces,corners.map(([u,v])=>p(u,o.h,v)),hay?'mat14:hay-top':mat,null,1.04);
   if(!hay){
     // Narrow rails and a diagonal brace distinguish crates from hay.
     const v=d/2+.009,b=width*.075,rail=M+'house-porch-wood.webp';
     for(const [l,r,lo,hi] of [
       [-width/2,-width/2+b,0,o.h],[width/2-b,width/2,0,o.h],
       [-width/2,width/2,0,b],[-width/2,width/2,o.h-b,o.h]])
       quad(faces,p(l,lo,v),p(r,lo,v),p(r,hi,v),p(l,hi,v),rail,.91);
     quad(faces,p(-width*.40,b,v+.005),p(-width*.30,b,v+.005),
       p(width*.40,o.h-b,v+.005),p(width*.30,o.h-b,v+.005),rail,.91);
   }
 }
 // Preserve whole objects when choosing a level of detail. The bounds include
 // both meshes so a roof, branch or post can enter frame before the object center.
 const groups20=[];
 let first20=0,rough20=0;
 function finishGroup20(){
   if(faces.length===first20)return;
   const group={first:first20,count:faces.length-first20,low:[],near:false};
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,h0=Infinity,h1=-Infinity;
   function expand(face){
     for(const v of face.v){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[2]);y1=Math.max(y1,v[2]);h0=Math.min(h0,v[1]);h1=Math.max(h1,v[1])}
   }
   for(let j=first20;j<faces.length;j++){const f=faces[j];expand(f);if(!f.detail)group.low.push(f)}
   for(let j=rough20;j<coarseFaces.length;j++){const f=coarseFaces[j];expand(f);group.low.push(f)}
   group.variable=rough20<coarseFaces.length;group.x=(x0+x1)*.5;group.y=(y0+y1)*.5;
   group.r=Math.hypot(x1-x0,y1-y0)*.5+.01;group.h0=h0;group.h1=h1;
   groups20.push(group);first20=faces.length;rough20=coarseFaces.length
 }
 for(const o of layout.objects){
   yield;finishGroup20();
   if(o.building){building(o);continue}
   if(o.support){
     const wood=M+'house-porch-wood.webp',silk=M+'ribbon.webp';
     cuboid(faces,o.x,o.y,.21,.21,0,o.h,0,wood);
     for(const [lo,hi,w] of [[0,.16,.27],[1.5,1.56,.29],[1.56,1.62,.24]])
       cuboid(faces,o.x,o.y,w,w,lo,hi,0,wood,.87);
     cuboid(faces,o.x,o.y,.24,.24,1.08,1.29,0,silk);
     for(const side of [-1,1]){
       const q=(u,h,z)=>point(o.x+side*u,h,o.y+z);
       quad(faces,q(.02,1.2,.136),q(.115,1.18,.14),q(.23,.89,.17),q(.11,.94,.17),silk,.92);
       quad(faces,q(.01,1.16,.15),q(.21,1.13,.17),q(.18,1.32,.16),q(.01,1.23,.15),silk);
     }
     cuboid(faces,o.x,o.y+.16,.115,.09,1.115,1.255,0,silk,.85);
     continue
   }
   if(o.post3d){cuboid(faces,o.x,o.y,.18,.18,0,o.h,0,'world/clean/post.webp');continue}
   if('sign'in o){cuboid(faces,o.x,o.y,.12,.12,0,.89,0,'world/clean/post.webp');let a=Math.atan2(o.ay,o.ax);cuboid(faces,o.x,o.y,1.05,.09,.50,.98,a,'world/signwood.webp');plane(faces,o.x-Math.sin(a)*.078,o.y+Math.cos(a)*.078,1.04,.51,.97,a,'sign:'+o.sign);plane(faces,o.x+Math.sin(a)*.078,o.y-Math.cos(a)*.078,1.04,.51,.97,a+Math.PI,'sign:'+o.sign);continue}
   if(o.src?.includes('tree')){
     const green=o.src.includes('green'),bark=M+(green?'bark-green':'bark')+'.webp',r=.22+o.h*.025,turn=o.x*.44;
     trunk(o.x,o.y,r,o.h*.60,bark,.52);
     const foliage=M+(green?'foliage-green':'foliage-autumn')+'.webp',gold=foliage,width=o.h*(green?.38:.48);
     for(let i=0;i<3;i++){const a=turn+TAU*i/3,dx=Math.cos(a)*width*.52,dy=Math.sin(a)*width*.52;
       branch(o.x,o.y,o.h*.29,o.x+dx,o.y+dy,o.h*.64,r*.62,bark);
       lobe(o.x+dx,o.y+dy,o.h*(.66+i*.018),width*.69,o.h*.23,width*.66,i===1?gold:foliage,o.x+i);
     }
     lobe(o.x,o.y,o.h*.82,width*.73,o.h*.20,width*.73,gold,o.y);
     // Lower boughs break up the silhouette and overlap the main crown.
     for(let i=0;i<4;i++){
       const a=turn+TAU*(i+.35)/4,dx=Math.cos(a)*width*.77,dy=Math.sin(a)*width*.77;
       lobe(o.x+dx,o.y+dy,o.h*(.65+(i%2)*.05),width*.31,o.h*.13,width*.31,foliage,o.y+i);
     }
     continue
   }
   if(o.src?.includes('hedge')){
     const width=o.width;
     for(let i=0;i<3;i++){let a=o.x+TAU*i/3;lobe(o.x+Math.cos(a)*width*.20,o.y+Math.sin(a)*width*.19,o.h*.45,width*.32,o.h*.45,width*.32,M+'foliage-bush.webp',o.y+i)}
     lobe(o.x,o.y,o.h*.72,width*.30,o.h*.28,width*.30,M+'foliage-bush.webp',o.x);continue
   }
   if(layout.omitted24?.(o))continue;
   const tex=source(o.src);
   if(o.resident){characters.push(o);continue}
   let width=o.width||o.h*(o.src==='hay.webp'?220/172:o.src==='crate.webp'?200/173:tex.ratio);
   if(o.src==='hay.webp'||o.src==='crate.webp'){parcel14(o,width);continue}
   plane(faces,o.x,o.y,width,0,o.h,o.x*.6,o.src);
   plane(faces,o.x,o.y,width,0,o.h,o.x*.6+Math.PI/2,o.src,.93);
 }
 for(const o of layout.fenceSpans){yield;finishGroup20();const len=Math.hypot(o.x1-o.x0,o.y1-o.y0);cuboid(faces,o.x,o.y,len,.095,o.lift,o.lift+o.h,Math.atan2(o.y1-o.y0,o.x1-o.x0),'world/clean/rail.webp')}
 finishGroup20();
 // Pre-allocate fabric atlas texture before uploading.
 source(M+'ribbon.webp');
 // Transparent, atlas-backed ground decals. Each toe points along the route.
 for(let k=0;k<6;k++){
  const im=document.createElement('canvas');im.width=im.height=96;
  const pen=im.getContext('2d');pen.lineWidth=4;pen.strokeStyle='#874716';pen.fillStyle='#ffdb63';
  const oval=(x,y,w,h,r=0)=>{pen.beginPath();pen.ellipse(x,y,w,h,r,0,TAU);pen.stroke();pen.fill()};
  if(k===0){oval(48,63,24,19);for(let i=0;i<4;i++)oval(16+i*21,i===0||i===3?36:20,7,11,(i-1.5)*.25)}
  if(k===1)for(const x of [30,66]){oval(x,56,11,29);oval(x,15,9,10)}
  if(k===2){pen.beginPath();for(const [x,y] of [[44,85],[9,28],[38,45],[48,9],[59,45],[87,28],[52,85]])pen.lineTo(x,y);pen.closePath();pen.stroke();pen.fill();for(const x of [10,48,86])oval(x,x===48?10:27,7,7)}
  if(k===3){oval(48,60,32,25);for(const x of [24,48,72])oval(x,x===48?15:23,8,10)}
  if(k===4){pen.fillStyle='#ffd65c';pen.fillRect(0,0,96,96)}
  if(k===5){pen.strokeStyle='#b2dbdb';pen.lineWidth=2;pen.beginPath();pen.ellipse(48,48,44,42,0,.17,2.9);pen.stroke();pen.beginPath();pen.ellipse(48,48,44,42,0,3.5,6.04);pen.stroke()}
  images['track19'+k]=im;source('track19'+k)
 }
 const ground=[{v:[[-16,0,-16,0,0,1],[80,0,-16,1,0,1],[80,0,80,1,1,1]]},{v:[[-16,0,-16,0,0,1],[80,0,80,1,1,1],[-16,0,80,0,1,1]]}];
 let prog,stat,dyn,groundBuffer,atlasTex,groundTex,detailTex,attrs,uni,mode='canvas';
 // Pack once for WebGL. The canvas renderer uses only the small coarse lists.
 function pack20(f,out,offset=0){
   for(let i=0;i<f.length;i++){
     const v=f[i].v;
     for(let j=0;j<3;j++)for(let k=0;k<6;k++)out[offset++]=v[j][k]
   }
   return offset
 }
 const triangleCount=faces.length;
 let total=triangleCount;
 for(const group of groups20)if(group.variable){group.rough=total;total+=group.low.length}
 const fixed=gl?new Float32Array(total*18):null;
 if(fixed)for(const group of groups20){
  pack20(faces.slice(group.first,group.first+group.count),fixed,group.first*18);
  if(group.variable)pack20(group.low,fixed,group.rough*18);
  yield
 }
 if(!review){faces.length=0;coarseFaces.length=0}
 yield true;
 let stream=new Float32Array(18*420);
 const visible=[],stats20={groups:0,triangles:0,high:0,draws:0};
 function select20(pos,c,s,w,h,f,horizon,eye,software,quality){
   visible.length=0;const slope=w*.5/f,sideScale=Math.hypot(slope,1);
   stats20.triangles=stats20.high=stats20.draws=0;
   for(const group of groups20){
    const dx=group.x-pos.x,dy=group.y-pos.y,depth=dx*s-dy*c,lateral=dx*c+dy*s;
    const far=depth+group.r;
    if(far<.22||depth-group.r>99||Math.abs(lateral)>depth*slope+group.r*sideScale)continue;
    if((eye-group.h1)*f>(h-horizon)*far||(group.h0-eye)*f>horizon*far)continue;
    if(group.variable){
     const range=(quality<.83?13:22)+(group.near?2:0)+group.r;
     group.near=!software&&dx*dx+dy*dy<range*range;
    }
    const coarse=group.variable&&!group.near;
    group.start=coarse?group.rough:group.first;
    group.size=coarse?group.low.length:group.count;
    visible.push(group);stats20.triangles+=group.size;if(group.near)stats20.high++
   }
   stats20.groups=visible.length
 }
 function* init(){
  if(!gl)return;
  const vs=`attribute vec3 aPos;attribute vec2 aUV;attribute float aShade;uniform vec2 uPos,uCS,uScale;uniform float uEye,uHorizon;varying vec2 vUV;varying highp vec2 vWorld;varying float vShade,vDepth;void main(){vec2 d=aPos.xz-uPos;float forward=d.x*uCS.y-d.y*uCS.x;float right=d.x*uCS.x+d.y*uCS.y;gl_Position=vec4(right*uScale.x,(aPos.y-uEye)*uScale.y+uHorizon*forward,1.00441*forward-.44097,forward);vUV=aUV;vWorld=aPos.xz;vShade=aShade;vDepth=forward;}`;
  const fs=`precision mediump float;uniform sampler2D uTex,uDetail;uniform float uGround;varying vec2 vUV;varying highp vec2 vWorld;varying float vShade,vDepth;void main(){vec4 c=texture2D(uTex,vUV);if(c.a<.44)discard;if(uGround>.5){float grain=texture2D(uDetail,fract(vWorld*.48)).r;float fade=1.-smoothstep(5.,15.,vDepth);c.rgb*=1.+(grain-.502)*.85*fade;}float fog=smoothstep(21.0,73.0,vDepth)*.55;gl_FragColor=vec4(mix(c.rgb*vShade,vec3(.66,.76,.45),fog),1.0);}`;
  function shader(type,s){let q=gl.createShader(type);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q}
  prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
  attrs=['aPos','aUV','aShade'].map(n=>gl.getAttribLocation(prog,n));uni=Object.fromEntries(['uPos','uCS','uScale','uEye','uHorizon','uTex','uDetail','uGround'].map(n=>[n,gl.getUniformLocation(prog,n)]));
  function buf(data){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b}
  function texture(im){let b=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,b);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);return b}
  gl.activeTexture(gl.TEXTURE0);stat=buf(fixed);const tile=new Float32Array(36);pack20(ground,tile);groundBuffer=buf(tile);dyn=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,stream.byteLength,gl.DYNAMIC_DRAW);yield true;atlasTex=texture(atlas);yield true;groundTex=texture(terrain);yield true;
  gl.activeTexture(gl.TEXTURE1);detailTex=texture(images['world/material14/ground-grain.webp']||terrain);
  gl.activeTexture(gl.TEXTURE0);mode='webgl';
 }
 try{yield* init()}catch(e){console.warn('Farm geometry fallback:',e);gl=null}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();mode='canvas'});canvas.addEventListener('webglcontextrestored',()=>{try{for(const _ of init()){} }catch(e){mode='canvas'}});
 // Canvas fallback for devices without WebGL. Sorting whole triangles by
 // their center depth allowed a sliver of a plank to cover sign lettering,
 // a doorway or the porch. Interpolate reciprocal depth at each pixel and
 // use it for both coverage and perspective-correct atlas coordinates.
 let pixels24,layer24,frame24,depth24;
 function software24(ctx,w,h,triangles){
  if(pixels24===undefined){
   try{pixels24=ac.getImageData(0,0,atlas.width,atlas.height)?.data||null}
   catch{pixels24=null}
  }
  if(!pixels24)return false;
  if(!frame24||w!==frame24.width||h!==frame24.height){
   layer24??=document.createElement('canvas');layer24.width=w;layer24.height=h;
   frame24=layer24.getContext('2d').createImageData(w,h);
   depth24=new Float32Array(w*h)
  }else{frame24.data.fill(0);depth24.fill(0)}
  const dst=frame24.data,src=pixels24,tw=atlas.width,th=atlas.height;
  for(const face of triangles){
   const [[ax,ay],[bx,by],[cx,cy]]=face.dst;
   const xmin=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),xmax=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5)),
         ymin=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),ymax=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
   if(xmax<xmin||ymax<ymin)continue;
   const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
   if(Math.abs(det)<1e-7)continue;
   const [a,b,c]=face.v,ia=1/a[2],ib=1/b[2],ic=1/c[2];
   const dbx=(cy-ay)/det,dby=(ax-cx)/det,dcx=(ay-by)/det,dcy=(bx-ax)/det;
   const ua=a[3]*tw,va=a[4]*th,ub=b[3]*tw,vb=b[4]*th,uc=c[3]*tw,vc=c[4]*th;
   for(let y=ymin;y<=ymax;y++){
    const dy=y+.5-ay;
    let B=(xmin+.5-ax)*dbx+dy*dby,C=(xmin+.5-ax)*dcx+dy*dcy,index=y*w+xmin;
    for(let x=xmin;x<=xmax;x++,B+=dbx,C+=dcx,index++){
     const A=1-B-C;if(A<-.000001||B<-.000001||C<-.000001)continue;
     const k=A*ia,l=B*ib,m=C*ic,z=k+l+m;
     if(z<depth24[index])continue;
     const u=(k*ua+l*ub+m*uc)/z-.5,v=(k*va+l*vb+m*vc)/z-.5;
     const i=u|0,j=v|0,texel=(i+j*tw)*4;
     if(src[texel+3]<112)continue;
     depth24[index]=z;
     const dx=u-i,dy=v-j,t=texel+tw*4,p=index*4;
     const shade=(k*a[5]+l*b[5]+m*c[5])/z;
     const top=(1-dx)*(1-dy)*shade,right=dx*(1-dy)*shade,bottom=(1-dx)*dy*shade,corner=dx*dy*shade;
     for(let n=0;n<3;n++)dst[p+n]=src[texel+n]*top+src[texel+4+n]*right+src[t+n]*bottom+src[t+4+n]*corner;
     dst[p+3]=255
    }
   }
  }
  layer24.getContext('2d').putImageData(frame24,0,0);ctx.drawImage(layer24,0,0);return true
 }
 function render(ctx,w,h,f,horizon,eye,pos,t,reduced,steps=[],runner=0,goal=-1,ribbons=0,quality=1){
   const c=Math.cos(pos.yaw),s=Math.sin(pos.yaw),dynamic=[];
   const hardware=mode==='webgl'&&!gl.isContextLost();
   select20(pos,c,s,w,h,f,horizon,eye,!hardware,quality);
   function seen(x,y,r){const dx=x-pos.x,dy=y-pos.y,z=dx*s-dy*c;return z+r>.22&&Math.abs(dx*c+dy*s)<z*w/(2*f)+r*1.45}
   for(let o of characters){if(!seen(o.x,o.y,1.6))continue;let tex=textures.get(o.src),bob=reduced?0:Math.sin(t*.002+o.x)*.016;plane(dynamic,o.x,o.y,o.width||o.h*tex.ratio,o.waterResident?.018:0,o.h+bob,pos.yaw,o.src,1,o.contact??.5)}
   // Attach three awards per runner to the south face of the trophy rail.
   if(ribbons&&seen(26.95,15.4,2.4))for(let i=0;i<Math.min(12,ribbons);i++){
    const x=24.7+.9*(Math.floor(i/3)+.5)+.205*(i%3-1);
    cuboid(dynamic,x,15.462,.15,.035,.56,.934,0,M+'ribbon.webp',1);
    cuboid(dynamic,x,15.49,.115,.028,.791,.903,0,'track194',1)
   }
   if(!reduced)for(const o of characters)if(o.waterResident&&Math.hypot(pos.x-o.x,pos.y-o.y)<14){
    const phase=(t*.00037)%1,r=.29+.34*phase,q=(x,z)=>point(o.x+x*r,.014,o.y+z*r*.74);
    quad(dynamic,q(-1,-1),q(1,-1),q(1,1),q(-1,1),'track195',.8+.16*Math.sin(phase*Math.PI))
   }
   for(const [i,a] of steps.entries()){
     const size=.16,corner=(x,y)=>point(a.x+size*(a.dx*y-a.dy*x),.009,a.y+size*(a.dy*y+a.dx*x));
     quad(dynamic,corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1),'track19'+runner,reduced?1:1+.12*Math.cos(t*.004-i*.55))
   }
   if(goal>=0){
    const sign=layout.objects.find(o=>o.sign===goal);
    if(sign)for(const level of [.48,.99])cuboid(dynamic,sign.x,sign.y,1.09,.12,level,level+.03,Math.atan2(sign.ay,sign.ax),'track194',1.06)
   }
   let [l,r]=layout.finish8;
   const breeze=reduced?0:Math.sin(t*.002);
   const cloth=(u,v)=>{
     const sag=4*u*(1-u);
     return point(l.x+(r.x-l.x)*u,1.29-v-sag*(.18+.017*breeze),
       l.y+.12+sag*(.07+.024*breeze+.018*Math.sin(12*u+2*breeze)));
   };
   if(seen(32,5.6,1.9))for(let i=0;i<24;i++){
     const a=i/24,b=(i+1)/24;
     quad(dynamic,cloth(a,.21),cloth(b,.21),cloth(b,0),cloth(a,0),M+'ribbon.webp',.96+.07*Math.sin(12*a+2*breeze),[[a,1],[b,1],[b,0],[a,0]]);
   }
   if(hardware){
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
     gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);
     gl.uniform2f(uni.uPos,pos.x,pos.y);gl.uniform2f(uni.uCS,c,s);gl.uniform2f(uni.uScale,2*f/w,2*f/h);gl.uniform1f(uni.uEye,eye);gl.uniform1f(uni.uHorizon,1-2*horizon/h);gl.uniform1i(uni.uTex,0);gl.uniform1i(uni.uDetail,1);
     gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,detailTex);gl.activeTexture(gl.TEXTURE0);
     function bind(b,tex){gl.bindBuffer(gl.ARRAY_BUFFER,b);attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,2,1][i],gl.FLOAT,false,24,[0,12,20][i])});gl.bindTexture(gl.TEXTURE_2D,tex)}
     gl.uniform1f(uni.uGround,1);bind(groundBuffer,groundTex);gl.drawArrays(gl.TRIANGLES,0,6);
     gl.uniform1f(uni.uGround,0);bind(stat,atlasTex);
     // Adjacent visible meshes reuse a single draw, with no index list rebuild.
     let first=0,count=0;
     for(const group of visible){
       if(first+count!==group.start){
         if(count){gl.drawArrays(gl.TRIANGLES,first*3,count*3);stats20.draws++}
         first=group.start;count=0
       }
       count+=group.size
     }
     if(count){gl.drawArrays(gl.TRIANGLES,first*3,count*3);stats20.draws++}
     if(dynamic.length){
       bind(dyn,atlasTex);
       if(dynamic.length*18>stream.length){stream=new Float32Array(dynamic.length*36);gl.bufferData(gl.ARRAY_BUFFER,stream.byteLength,gl.DYNAMIC_DRAW)}
       const end=pack20(dynamic,stream);
       gl.bufferSubData(gl.ARRAY_BUFFER,0,stream.subarray(0,end));gl.drawArrays(gl.TRIANGLES,0,dynamic.length*3)
     }
     ctx.drawImage(canvas,0,0);return true;
   }
   // Same static world geometry in software, with near-plane clipping. No rotating building sprites.
   const triangles=[];
   function clip(vv){let q=vv.map(v=>{let dx=v[0]-pos.x,dy=v[2]-pos.y;return [dx*c+dy*s,v[1],dx*s-dy*c,v[3],v[4],v[5]]});let out=[];for(let i=0;i<q.length;i++){let a=q[i],b=q[(i+1)%q.length],ain=a[2]>=.22,bin=b[2]>=.22;if(ain)out.push(a);if(ain!==bin){let t=(.22-a[2])/(b[2]-a[2]);out.push(a.map((v,k)=>v+(b[k]-v)*t))}}return out}
   function project20(face){let q=clip(face.v);for(let i=1;i<q.length-1;i++){let v=[q[0],q[i],q[i+1]],z=v.reduce((n,a)=>n+a[2],0)/3;let dst=v.map(a=>[w/2+a[0]*f/a[2],horizon+(eye-a[1])*f/a[2]]);if(z>75||dst.every(a=>a[0]<0)||dst.every(a=>a[0]>w)||dst.every(a=>a[1]<0)||dst.every(a=>a[1]>h))continue;triangles.push({v,dst,z,label:face.tex?.startsWith('sign:')})}}
   for(const group of visible)for(const face of group.low)project20(face);
   for(const face of dynamic)project20(face);
   if(software24(ctx,w,h,triangles))return false;
   // A browser can deny all canvas readback. Preserve sign face order in
   // that last-resort path too, while leaving nearby obstacles in front.
   triangles.sort((a,b)=>(b.z-(b.label?.35:0))-(a.z-(a.label?.35:0)));
   for(let {v,dst} of triangles){let [[x0,y0],[x1,y1],[x2,y2]]=v.map(a=>[a[3]*atlas.width,a[4]*atlas.height]),[[a,b],[c,d],[e,g]]=dst,det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(det)<.001)continue;
     let A=((c-a)*(y2-y0)-(e-a)*(y1-y0))/det,B=((d-b)*(y2-y0)-(g-b)*(y1-y0))/det,C=((e-a)*(x1-x0)-(c-a)*(x2-x0))/det,D=((g-b)*(x1-x0)-(d-b)*(x2-x0))/det;
     ctx.save();ctx.beginPath();dst.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,a-A*x0-C*y0,b-B*x0-D*y0);ctx.drawImage(atlas,0,0);ctx.restore()
   }
   return false;
 }
 return {render,mode:()=>mode,triangleCount,faces,atlas,textures,stats:()=>({...stats20})};
}
})();
