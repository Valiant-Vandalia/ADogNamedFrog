/* A second paint layer on the existing starting whistle, road and finish clock.
   Read the simulation only. No runner positions, saves or timers belong here. */
(()=>{
 'use strict';
 const gold='#ffde85',cream='#ffefc2',brown='#582e1d',evergreen='#123e39';
 const palette=['#1a5a4d','#9a3a1d','#33642b','#514072'];
 const accent=['#a9fff4','#ffd153','#9ff56b','#d7c4ff'];
 const wards=['Frog','Blaze','Green Frog','Old Tortoise'];
 const crowd=['duck','hen','pig','rooster'];
 const twoPi=2*Math.PI;
 let race,atArc=-1,fullArcs=0,rank=0,ring=false,finalCall=0,budget=0,priorTime=0;
 function oval(x,y,w,h,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,twoPi);ctx.fill()
 }
 function trace(fill,stroke,lw=2){
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
 }
 function flare(x,y,s,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(x-s,y);
  ctx.quadraticCurveTo(x,y,x,y-s*1.4);ctx.quadraticCurveTo(x,y,x+s,y);
  ctx.quadraticCurveTo(x,y,x,y+s*1.4);ctx.quadraticCurveTo(x,y,x-s,y);ctx.fill()
 }
 // Two short effects use the same audio ownership and stop list as the game.
 // A wooden strike with three decaying partials, then a bed of distant claps.
 // Separate deterministic noise keeps the existing simulation stream intact.
 let applauseClip;
 function applause(level){
  if(!canSound11()||ac?.state!=='running'||guideSpeaking27||typeof ac.createBuffer!=='function')return;
  if(!applauseClip||applauseClip.sampleRate!==ac.sampleRate){
   const hz=ac.sampleRate;
   applauseClip=ac.createBuffer(1,Math.round(hz*.95),hz);
   const ch=applauseClip.getChannelData(0);
   let s=39;
   for(let j=0;j<64;j++){
    const a=Math.floor(hz*.81*((j*.618)%1)),n=Math.floor(hz*(.038+j%6*.014));
    for(let i=0;i<n;i++){
     s=(Math.imul(s,1664525)+1013904223)>>>0;
     const u=1-i/n;
     ch[a+i]+=(s/2147483648-1)*u*u*.44
    }
   }
  }
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),bus=ac.createGain();
  src.buffer=applauseClip;filter.type='bandpass';filter.frequency.value=1280;filter.Q.value=.93;
  bus.gain.value=level*p.fx/100;
  src.connect(filter).connect(bus).connect(typeof effectsOut37==='function'?effectsOut37():ac.destination);scheduleFX11(src);src.start()
 }
 function bell(){
  if(!canSound11()||ac?.state!=='running')return;
  const t=ac.currentTime;
  for(const [freq,amp,life] of [[928,.058,.52],[1853,.028,.32],[2992,.016,.17]]){
   const src=ac.createOscillator(),bus=ac.createGain();
   src.frequency.value=freq;
   bus.gain.setValueAtTime(.0001,t);bus.gain.exponentialRampToValueAtTime(amp*p.fx/100,t+.006);
   bus.gain.exponentialRampToValueAtTime(.0001,t+life);
   src.connect(bus).connect(typeof effectsOut37==='function'?effectsOut37():ac.destination);scheduleFX11(src);src.start(t);src.stop(t+life+.01)
  }
 }
 // Source fractions keep land and water details attached to the illustration
 // when the camera crops for a landscape phone or pans over an extra-tall one.
 function air(z,bg,cut,pan,w,h){
  if(reduced||g.transition||g.side!=null||!cut||g.wait)return;
  const t=g.time,soft=budget>=10,depth=h*bg.naturalHeight/cut;
  const u=g.done?1:(g.m%100)/100;
  const alpha=ctx.globalAlpha,drift=W+180;
  ctx.save();ctx.lineCap='round';
  const spread=(i,rate)=>((i*347-g.scroll*rate)%drift+drift)%drift-90;
  if(z===0||z===7||z===8){
   // Straw in the Barnyard, seed heads by the fence and dusty little clouds
   // over the pen. All stay behind the pig and the track's collectible row.
   const pen=z===7;
   if(pen){
    const x=w*.46-pan,y=h-depth*.16;
    for(let i=0;i<5;i++){
     const f=(i*.21+t*.8)%1;
     ctx.globalAlpha=alpha*.46*Math.sin(f*Math.PI);
     oval(x+Math.cos(i*2.3)*(20+f*50),y-40*f,5+f*12,4+f*10,'#ffe7b1')
    }
   }
   for(let i=0;i<(soft?4:9);i++){
    const x=spread(i,.14),y=(.24+(i*.33%1)*.38)*h+22*Math.sin(i+t*1.2);
    const a=t*2+i*2.3,len=pen?4:10;
    ctx.globalAlpha=alpha*.7;ctx.strokeStyle=z===8?'#ffffeb':'#fff2a8';
    ctx.lineWidth=pen?2:2.9;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+len*Math.cos(a),y+len*.73*Math.sin(a));ctx.stroke();
    if(z===8){
     ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x-4,y-3);ctx.quadraticCurveTo(x,y+1,x+4,y-3);ctx.stroke()
    }
   }
  }else if(z===1||z===4||z===9||z===5){
   // The light shafts fall from the tree canopy. Shift the glow in autumn
   // and bring it towards the finish as the sun sinks behind Ribbon Hill.
   const dark=z===1||z===9;
   const sun=dark?'#fffce2':z===4?'#ffe6ac':'#ffe388';
   const origin=W*(dark?.62:.36)+Math.sin(t*.42)*32;
   const down=h*(dark?.94:.72),slant=(z===4||z===5?1:-1)*h*.46;
   const wash=ctx.createLinearGradient(0,0,0,down);
   wash.addColorStop(0,sun+'36');wash.addColorStop(1,sun+'00');
   ctx.fillStyle=wash;
   for(let i=0;i<(soft?2:4);i++){
    const x=origin+(i-2)*75,l=12+10*(i%3);
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+l,0);ctx.lineTo(x+l*2+slant,down);ctx.lineTo(x+slant-l,down);ctx.fill()
   }
   if(dark&&!soft)for(let i=0;i<9;i++){
    const x=spread(i,.076),y=h*(.22+.054*i)+8*Math.sin(t+i),a=t*1.8+3*i;
    ctx.globalAlpha=alpha*(.45+.39*Math.sin(a));flare(x,y,z===9?3:4,'#fffee4')
   }
   if(z===4){
    // Foliage in the far treetop only. Falling bale hazards remain unique.
    for(let i=0;i<4;i++){
     const x=.86*w-pan+(i%2)*43+35*Math.sin(i+t*.83),f=(t*.31+.27*i)%1;
     ctx.globalAlpha=alpha*.68*Math.sin(f*Math.PI);
     ctx.save();ctx.translate(x,h*(.11+.54*f));ctx.rotate(i+4*f);picture('maple',0,10,24);ctx.restore()
    }
   }
  }else if(z===2||z===6){
   const crossing=z===6;
   // A dragonfly stays on the pond's own side of the tree. Water highlights
   // track the camera crop, as do the existing ripples.
   const x=w*(crossing?.285:.35)-pan+52*Math.sin(t*1.2),y=h-depth*(crossing?.265:.165)+10*Math.sin(t*3);
   if(z===2&&x>-20&&x<W+20){
    const f=4+2.2*Math.cos(25*t);
    ctx.globalAlpha=alpha*.84;
    oval(x-6,y-f,8,2.9,'#c6fffd');oval(x+5,y-f,7,2.9,'#c6fffd');
    oval(x-2,y,9,1.8,'#185069');oval(x+7,y-1,3,2.7,'#0e495c')
   }
   for(let j=0;j<(soft?3:7);j++){
    const x=w*((crossing?.125:.23)+(j*.109% .198))-pan;
    const y=h-depth*((crossing?.067:.029)+(j*.032% (crossing?.069:.017)));
    const q=(j*.4+t*1.3)%1;
    ctx.globalAlpha=alpha*.85*Math.sin(q*Math.PI);
    if(crossing){
     ctx.strokeStyle='#d6f9ff';ctx.lineWidth=1.9;
     ctx.beginPath();ctx.ellipse(x,y,1+q*9,1+2*q,0,.4,2.9);ctx.stroke();
     oval(x+q*7,y-4*q*(1-q)*13,1.8,2.4,'#ffffff')
    }else flare(x,y,3.3,'#e5fbff')
   }
  }else if(z===3||z===11){
   // Tiny moths over the raised beds and a drift of wildflowers on the ridge.
   const meadow=z===11;
   for(let i=0;i<(soft?2:4);i++){
    const x=spread(i,.11)+12*Math.cos(3*t+i),y=h*(.31+i*.085)+12*Math.sin(i+t*4);
    const c=i%2?'#fff6ce':'#ffa144';
    ctx.save();ctx.translate(x,y);ctx.rotate(.53*Math.sin(i+4*t));
    ctx.globalAlpha=alpha*.9;
    const wing=2+Math.abs(5*Math.sin(i+t*11));
    for(const d of [-1,1]){
     oval(d*wing*.85,-2,wing,6,c);oval(d*wing*.62,3,wing*.78,4,cream)
    }
    oval(0,-1,1.1,4,'#6e361c');ctx.restore()
   }
   if(meadow&&!soft){
    const x=w*.798-pan;
    for(let i=0;i<14;i++){
     const a=3.27*i;ctx.globalAlpha=alpha*.82;
     oval(x+77*Math.cos(a)+4*Math.sin(t*3+a),h-depth*(.14+.087*(.5+.5*Math.sin(a))),3.5,2.6,i%2?'#fbfcd7':'#ffe4ae')
    }
   }
  }else if(z===10){
   // This star has no target halo. It stays in the sky, away from pickups.
   if(u>.22&&u<.58){
    const f=(u-.22)/.36,tx=W*(.83-.46*f),ty=h*(.14+.28*f);
    ctx.globalAlpha=alpha*Math.sin(f*Math.PI)*.9;
    const light=ctx.createLinearGradient(tx,ty,tx+108,ty-32);
    light.addColorStop(0,'#f1ffff');light.addColorStop(1,'#abdfff00');
    ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(tx,ty-3);ctx.lineTo(tx+108,ty-32);ctx.lineTo(tx,ty+3);ctx.fill();
    flare(tx,ty,7,'#eeffff')
   }
  }
  ctx.restore()
 }
 // Vintage enamel on a folded satin ribbon. The same badge anchors the
 // starting call and the finish. Text fits the actual runner and card width.
 function letters(txt,y,pxSize,font,ink,width){
  ctx.font='bold '+pxSize+'px '+font;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=ink;ctx.fillText(txt,0,y,width)
 }
 function contour(w,h){
  const x=w/2,y=h/2;
  ctx.beginPath();ctx.moveTo(-x+13,-y);ctx.quadraticCurveTo(0,-y-10,x-13,-y);
  ctx.quadraticCurveTo(x-11,-y+11,x,-y+13);ctx.lineTo(x,y-13);
  ctx.quadraticCurveTo(x-11,y-10,x-13,y);ctx.quadraticCurveTo(0,y+10,-x+13,y);
  ctx.quadraticCurveTo(-x+11,y-11,-x,y-13);ctx.lineTo(-x,-y+13);
  ctx.quadraticCurveTo(-x+11,-y+11,-x+13,-y);ctx.closePath()
 }
 function enamel(width,height,color){
  const y=height/2,w=width/2;
  ctx.lineJoin='round';
  const glaze=ctx.createLinearGradient(0,-y,0,y);
  glaze.addColorStop(0,color);glaze.addColorStop(1,'#0f2829');
  contour(width,height);trace(glaze,brown,10);trace(null,gold,5);
  contour(width-14,height-14);trace(null,'#ffebb37f',1.5);
  for(const d of [-1,1])oval((w-19)*d,0,3.6,3.6,gold)
 }
 function tails(w){
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);ctx.translate(w,0);
   ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-22,-16);ctx.lineTo(80,-23);
   ctx.lineTo(61,9);ctx.lineTo(88,37);ctx.lineTo(-22,50);ctx.closePath();trace('#a7311c',brown,5);
   ctx.beginPath();ctx.moveTo(-19,-10);ctx.lineTo(72,-16);ctx.moveTo(0,41);ctx.lineTo(74,33);trace(null,gold,2);
   ctx.beginPath();ctx.moveTo(-22,50);ctx.lineTo(8,29);ctx.lineTo(-22,20);trace('#661e1d');
   ctx.restore()
  }
 }
 function checks(x,y,size,cols=4,rows=3){
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#fff2ce';
  ctx.fillRect(0,0,size*cols,size*rows);ctx.fillStyle='#39291f';
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)if((i+j)%2===0)ctx.fillRect(i*size,j*size,size,size);
  ctx.restore()
 }
 // The same label, queue boundary and duration are used at every size.
 function countdown(call){
  if(g.side!=null||g.transition||g.resume21||g.retries||g.time>.01)return false;
  const start=g.wait<=jumpWindow07();
  const k=cast.indexOf(g.runner);
  const title=mode==='cup'?'Barnyard Race':mode==='run'?'Adventure Run':
   mode==='step'?'One Step':typeof runKind6!=='undefined'&&runKind6==='relay'?'Family relay':
   g.practice25?'Practice':trials[mission][0];
  const center=Math.max(H*.49,Math.min(H*.565,ground-168));
  const scale=Math.min(W/645,H/630,ground/455,1.75);
  ctx.save();ctx.fillStyle='#27161064';ctx.fillRect(0,0,W,H);
  ctx.translate(W*.5,center);ctx.scale(scale,scale);
  tails(163);
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);ctx.translate(180,0);ctx.rotate(-.49);
   ctx.fillStyle=brown;ctx.fillRect(-4,-82,8,118);ctx.fillStyle=gold;ctx.fillRect(-2,-82,3,118);
   oval(0,-82,5.6,5.6,gold);ctx.transform(1,0,.11,1,0,0);
   ctx.fillStyle=brown;ctx.fillRect(0,-77,71,49);checks(2,-75,11,6,4);ctx.restore()
  }
  enamel(378,110,start?'#1a7145':palette[k]);
  letters(title+'  ·  '+wards[k],-28,22,'Farm,sans-serif',gold,312);
  letters(call,18,59,'Georgia,serif',start?'#fff9ab':'#fff7dc',294);
  if(start)for(let i=0;i<8;i++){
   const d=i%2?-1:1;
   flare(d*(190+16*(i%4)),(i>>1)*37-49,i%3?6:10,'#fffadc')
  }
  ctx.restore();
  return true
 }
 function pennants(x,y,len,drop,t,size,checkered){
  const n=Math.max(3,Math.floor(Math.abs(len)/size));
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.5,2*drop,len,0);
  trace(null,'#3a271a',3);trace(null,'#ffe6a1',1.2);
  for(let i=0;i<n;i++){
   const f=(i+.5)/n,h=size*.83;
   ctx.save();ctx.translate(len*f,4*f*(1-f)*drop);
   ctx.rotate(Math.atan((4-8*f)*drop/len));
   const swing=reduced?0:Math.sin(t*5+i)*.12;
   ctx.transform(1,0,swing,1,0,0);
   const color=['#d95331','#fad477','#327869','#ffefe0'][i%4];
   if(checkered&&i%3===0)checks(-.28*size,0,size*.14);
   else{
    ctx.beginPath();ctx.moveTo(-size*.38,0);ctx.lineTo(size*.38,0);
    ctx.lineTo(0,h);ctx.closePath();trace(color,'#7136109a',1.5);
    ctx.beginPath();ctx.moveTo(-size*.30,2);ctx.lineTo(size*.25,2);trace(null,'#fff4bd',2)
   }
   ctx.restore()
  }
  ctx.restore()
 }
 // Confetti and reaction marks follow the finish coast, never an active jump.
 function cheer(x,y,t,k){
  const ink=['#b2fff0','#ffe881','#dcff8c','#ffd5ef'][k];
  ctx.save();ctx.globalAlpha*=clamp(1-t,0,1);ctx.lineCap='round';ctx.translate(x,y);
  for(let i=0;i<7;i++){
   const r=40+102*t+12*(i%3),a=Math.PI*(.13+i*.121);
   const u=Math.cos(a)*r,v=-Math.sin(a)*r-t*(k===2?45:24);
   if(k===0){
    ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u*1.19,v*1.14);trace(null,ink,5)
   }else if(k===1){
    ctx.beginPath();ctx.moveTo(u-7,v);ctx.lineTo(u+5,v-12);ctx.lineTo(u+1,v);
    ctx.lineTo(u+9,v-2);ctx.lineTo(u-7,v+13);ctx.lineTo(u-2,v);ctx.closePath();trace(ink)
   }else if(k===2){
    ctx.beginPath();ctx.arc(u,v,4+i%4*2,0,twoPi);trace('#8edeea4d',ink,2);oval(u-2,v-3,2,2,cream)
   }else flare(u,v,6+i%3*2,ink)
  }
  ctx.restore()
 }
 // Mirror the ghost split without invoking pace17's passing effects.
 function ahead(){
  if(!g.best17)return false;
  if(g.done)return betterTime23(g.time,g.best17);
  const a=g.ghost;if(!a||a.length<2||g.m<a[0][1]||g.m>a[a.length-1][1])return false;
  let lo=0,hi=a.length-1;
  while(hi-lo>1){let m=(lo+hi)>>1;if(a[m][1]<g.m)lo=m;else hi=m}
  const b=a[lo],c=a[hi],dt=c[0]-b[0];
  return dt>0&&dt<=1.2&&c[1]>b[1]&&g.time<b[0]+dt*(g.m-b[1])/(c[1]-b[1])-.1
 }
 function finale(){
  const left=g.limit-g.m;
  if(mode!=='cup'||left>100||g.wait||g.transition||!g.done&&state!=='run')return;
  const finish=px+left*32,elapsed=g.done&&g.goalMet23?1.05-g.fall:0;
  const t=reduced?0:g.time+elapsed;
  const record=ahead();
  const high=clamp(ground*.59,202,340);
  const y=ground-high;
  ctx.save();
  // A slow distant streamer high in the sky opens the home straight.
  const x=px+left*9;
  if(left>20){
   ctx.globalAlpha=clamp((left-20)/16,0,1)*clamp((100-left)/9,0,1)*.94;
   pennants(x-940,0,610,ground*.17,t,46,true);
   ctx.globalAlpha=1
  }
  // Sideline groups are placed at a shallower depth, behind a rail.
  // A visible wash separates their feet from the interactive ground.
  const base=Math.min(ground*.832,ground-113);
  for(let row=0;row<3;row++){
   const start=px+left*22-[239,1065,1770][row];
   const spread=row===0?585:322;
   if(start+spread<-65||start>W+65)continue;
   ctx.save();ctx.globalAlpha=clamp((100-left)/13,0,1)*.89;
   const total=row===0?4:3;
   for(let i=0;i<total;i++){
    const dx=start+spread*(i+.5)/total;
    if(dx< -50||dx>W+50||Math.abs(dx-finish)<115)continue;
    const which=(i+row)%4;
    const key=crowd[which];
    if(!hasArt23(key))continue;
    const r=reduced?0:Math.max(0,Math.sin(i*2.46+t*7))*13;
    shadow(dx,base,31,.25);
    picture(key,dx,base-r,78,which===2?63:76)
   }
   // Low fence stakes sit above the playable track.
   for(const stake of [start,start+spread]){
    ctx.fillStyle='#78411e';ctx.fillRect(stake-3,base-31,6,47);
    oval(stake,base-31,5,5,gold)
   }
   pennants(start,base-20,spread,10,t,38,false);ctx.restore()
  }
  if(finish<W+360&&y>0){
   ctx.save();ctx.translate(finish,y);
   const tall=ground>640;
   const scale=clamp(ground/475,.73,1.23);
   ctx.scale(scale,scale);
   const rise=high/scale;
   // The finishing arch ends behind the painted foreground ribbon.
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    ctx.fillStyle=brown;ctx.fillRect(138,0,12,rise*.71);
    ctx.fillStyle='#ba7440';ctx.fillRect(141,0,7,rise*.71);
    ctx.fillStyle='#ffdb9a';ctx.fillRect(142,0,2,rise*.71);
    ctx.save();ctx.translate(144,-16);ctx.rotate(-.08);
    ctx.fillStyle=brown;ctx.fillRect(-3,-60,6,74);oval(0,-58,7,7,gold);
    checks(2,-51,11,6,4);ctx.restore();
    pennants(144,0,277,-44,t,36,false);
    ctx.fillStyle='#78411e';ctx.fillRect(418,-10,6,rise*.69);
    oval(421,-10,6,6,gold);
    ctx.restore()
   }
   tails(122);enamel(316,68,record?'#81420d':'#a82426');
   letters('FINISH',3,43,'Georgia,serif',cream,204);
   if(tall&&!reduced)for(let i=0;i<7;i++)flare((i-3)*34,-65+Math.sin(i+t*3)*8,3+i%3,gold);
   ctx.restore()
  }
  if(g.done&&g.goalMet23&&!reduced){
   // Confetti streams over the outside edges only after the finish is earned.
   for(let i=0;i<(budget>=10?16:38);i++){
    const f=elapsed-.032*(i%7);
    if(f<=0)continue;
    const side=i%2?-1:1;
    const dx=side<0?0:W;
    const py=ground-(353+i*47%425)*f+384*f*f;
    if(py>ground)continue;
    ctx.save();ctx.translate(dx-side*f*(151+i*29%395),py);
    ctx.rotate(i+f*9);ctx.globalAlpha=clamp(4*(1.05-elapsed),0,1);
    ctx.fillStyle=[cream,'#ef5140',gold,'#72dbb6',accent[rank]][i%5];
    ctx.fillRect(-8,-2.8,16,6*Math.cos(f*13+i));ctx.restore()
   }
   cheer(px+(g.coastRC||0),ground-g.y-68,elapsed,rank)
  }
  ctx.restore()
 }
 function stage(){
  if(!g||g.side!=null||g.transition)return;
  const k=cast.indexOf(g.runner);
  if(k<0)return;
  if(g!==race){
   race=g;priorTime=g.time;ring=false;finalCall=0;
   fullArcs=g.arcs9||0;atArc=-1;rank=k
  }
  // Under load only thin out decoration, without touching the simulation step.
  const dt=g.time-priorTime;priorTime=g.time;
  if(dt>0&&dt<.18)budget=clamp(budget+(dt>.045?2:-1),0,24);
  const arcs=g.arcs9||0;
  if(arcs!==fullArcs){
   atArc=arcs>fullArcs?g.time:-1;fullArcs=arcs
  }
  if(!ring&&mode==='cup'&&!g.wait&&state==='run'){
   ring=true;if(g.time<.16)bell()
  }
  if(mode==='cup'&&g.m>=1100){
   const call=g.done&&g.goalMet23?3:g.m>=1175?2:1;
   if(finalCall<call){finalCall=call;applause(call===3?.33:call===2?.21:.15)}
   finale()
  }
  if(g.wait&&!g.resume21&&!g.retries&&!g.time&&mode==='cup'){
   pennants(0,0,W,ground*.19,reduced?0:-g.wait,Math.max(44,W/21),true);
   if(!reduced)cheer(px,ground-69,.26+(1-g.wait)*.58,k)
  }
  if(reduced||g.done||g.wait||state!=='run')return;
  // The completed arc traces out behind the animal, away from oncoming cues.
  const age=(g.time-atArc)/.45;
  if(age>=0&&age<1){
   ctx.save();ctx.lineCap='round';ctx.translate(px-32,ground-g.y-52);
   ctx.globalAlpha=.9*(1-age);
   for(let i=0;i<6;i++){
    const a=2.57+i*.39,l=52+59*age;
    flare(Math.cos(a)*l,Math.sin(a)*l,5+(i%3)*1.5,i%2?cream:gold)
   }
   ctx.restore()
  }
  if(g.boost>0){
   const power=g.duration-g.boost;
   ctx.save();
   ctx.translate(px-5,ground-g.y-58);
   ctx.globalAlpha=clamp(g.boost/.32,0,1)*clamp(1-power/.43,0,1);
   for(let j=0;j<3;j++){
    ctx.beginPath();
    ctx.arc(0,0,58+112*power-j*9,Math.PI*.53,Math.PI*1.47);
    trace(null,j===1?cream:accent[k],3+j)
   }
   ctx.restore()
  }
 }
 // Optional ornament failures must never suppress the next obstacle or cue.
 window.raceDay30=Object.freeze({air,stage,countdown,ahead});
})();
