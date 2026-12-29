'use strict';
// A view of the active farm. Do not keep mutable slot references, update
// achievements here, or draw random numbers from the course generator.
(()=>{
 const source=()=>window.barnAlbumSource30();
 const names30=['Frog','Blaze','Green Frog','Old Tortoise'];
 const el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!=null)n.textContent=text;return n};
 const picture=(src,alt='')=>{const n=el('img','');n.alt=alt;n.src=src;return n};
 const act=(id,text,fn)=>{const n=el('button','wood',text);n.id=id;n.onclick=()=>{click();fn()};return n};
 const edition=()=>new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
 const friend=i=>picture(avatar(cast[i]));
 const serial=new Map();
 function turn(key,lines){
  const index=serial.get(key)||0;
  serial.set(key,(index+1)%lines.length);
  return lines[index%lines.length]
 }
 // Practice, a tricky finish, a clean finish, a record, a discovery, a regular run.
 const sayings=[
 [
 ['That bale looked much bigger from the ground!','Did you see my ears go up?','I think my tail cleared it, too.','I know the way now. Want to go again?'],
 ['I took a tumble there, too.','I shook off the dust. Ready when you are!','I still get butterflies at the gate.','There’s a little hay in my fur. Worth it.'],
 ['Not a straw in my fur!','A wagging tail all the way!','We made it look easy!','My paws barely touched the ground.'],
 ['My ears are still catching up!','Somebody tell Blaze!','I didn’t know my paws could do that.','That was our best one yet!'],
 ['I thought I smelled a secret.','Can we keep that trail between us?','I’ve got a new favorite hiding spot.','I knew there was a path back there!'],
 ['There’s room for two on the trail.','My nose says we should go again.','I love the part where we fly.','Which way next? I’ll follow you!']
 ],[
 ['Good start. I’m watching those paws.','You’re getting the hang of this.','I might need to practice, too.','I’ll meet you at the big gate.'],
 ['That bale got me yesterday.','Even I have to look where I’m going.','The ribbon can wait. Catch your breath.','I’ve got hay in my ears, too.'],
 ['I saw the whole thing. No bumps!','How did you get through so clean?','I might just have to borrow that move.','I’ll give you that one. Nicely done.'],
 ['Wait. You ran that fast?','I’d better lace up. Oh, right. Paws.','Save a rematch for me!','I blinked and you were gone.'],
 ['How long have you known about that turn?','Show me that shortcut sometime.','I ran right past that opening!','Keep an eye out for another one.'],
 ['Think you can keep up?','I’ll race you to the ribbon!','Better tuck those ears in.','You pick the trail. I’ll set the pace.']
 ],[
 ['Up, over, plop!','I do that one on lily pads.','Nice spring in those paws!','Next stop, the pond!'],
 ['Sometimes I land in the water, too.','A little splash never stopped us.','Let’s get our feet back under us.','One little hop at a time.'],
 ['Smooth as a pond at sunrise!','You barely made a ripple.','That deserves a victory hop.','A whole run without a splash!'],
 ['That deserves two victory hops!','I nearly jumped out of my pond!','What a leap past your old best!','Even my reflection missed you!'],
 ['I love a trail that hides.','A secret worth a splash!','Did you spot the stars on the way in?','Let’s peek around the next bend.'],
 ['A hop, a skip, and a very big grin!','Race you back to my lily pad?','I like to land where the coins are.','The pond looks lovely from up there!']
 ],[
 ['One step. Then another.','Begin with one little jump.','Every race starts with a first step.','You found your feet.'],
 ['A stumble is only one step.','Catch your breath. There’s time.','Try watching the space past the bale.','The gate is still there when you’re ready.'],
 ['Steady feet make a fine finish.','I noticed every careful landing.','You gave each jump just enough room.','You kept your head the whole way.'],
 ['Look how far you’ve come.','All those little steps add up.','Now that is a time to remember.','I’d keep that ribbon somewhere special.'],
 ['You saw what hurried feet can miss.','A turn in the trail can lead somewhere wonderful.','Some paths are worth a second look.','I wondered when you’d find that one.'],
 ['One step, then another. Keep going.','I enjoyed that stretch by the fence.','We can take the long way home.','I’ll walk back with you.']
 ]];
 function quote(i,group){return turn(i+'-'+group,sayings[i][group])}
 function strip(i,head,line){
  const box=el('aside','voice30'),words=el('div','');
  box.dataset.who=i;
  words.append(el('b','',head),el('span','','“'+line+'”'));
  box.append(friend(i),words);return box
 }
 const eventHosts=[0,3,3,2,2,0,0,3,1,0,0,1,2,0,3,1,3,2,1,3];
 const events=[
  'The first stretch is all yours. Can you keep every heart?',
  'Save a steady step for the very last hill.',
  'Today, let your feet do all the work.',
  'Let the lily pads give you a lift!',
  'Keep an eye out for three little lights.',
  'I hear peeping! Let’s get those ducklings home.',
  'Stay close. We’ll find our way by moonlight.',
  'Take the main road with me today.',
  'Two meadows. Just enough room to stretch my legs!',
  'A carrot can turn this whole race around.',
  'Meet me by the hay. I know a good place to jump.',
  'Bet I can make more leaves fly!',
  'I picked out six perfectly bouncy pads.',
  'Let’s see how many tiny feet can follow us.',
  'Land on the low rails. Give your feet a rest.',
  'Those carrots are up high. Think you can reach them?',
  'A little mud is fine. Mind the crates.',
  'A whole sky of stars, just above the path!',
  'I like my coins with a little autumn crunch.',
  'Four quiet stretches. Save the power for tomorrow.'
 ];
 function daily(i,record){
  const box=$('panel').querySelector('.pageScroll25')||$('panel');
  const hero=box.querySelector('.vista'),who=eventHosts[i];
  if(!hero)return;
  const wrap=el('div','dailyArt30');hero.replaceWith(wrap);
  wrap.append(hero,el('b','',record?.done?'✓  Finished today':edition()),friend(who));
  const goal=box.querySelector('h3');goal?.after(strip(who,names30[who]+'’s pick',events[i]));
  const dates=el('div','dates30');
  dates.setAttribute('aria-label','Recent daily challenges');
  for(let n=6;n>=0;n--){
   const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);
   const r=extra6.daily[d.toLocaleDateString('en-CA')];
   const done=!!r?.done&&r.id===dayId6(d);
   const cell=el('span','',d.toLocaleDateString('en-US',{weekday:'short'}));
   cell.append(el('b','',done?'✓':d.getDate()));cell.classList.toggle('done',done);
   cell.setAttribute('aria-label',d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+(done?', completed':''));
   dates.append(cell)
  }
  box.append(dates)
 }
 const clockTalk={
  near:['That was almost too close!','I could feel you right behind me!','You’re closing in on that ribbon.','One good stretch could do it.'],
  gold:['Okay. That was fast.','Gold? I’m going to need a rematch!','That ribbon looks good on you.','I’ll admit it. You flew.'],
  target:['I’ll be waiting at the ribbon.','Let’s see what those paws can do.','My ears say it’s a good day for a race.','Ready for a little friendly competition?']
 };
 function challenge(){
  const who=profile.runner==='Blaze'?0:1,record=runnerTime23(profile.runner);
  const time=preciseTime17(record||thresholds[profile.runner][1]);
  const q=strip(who,who?'Blaze’s challenge':'Frog’s challenge',who?turn('pre',clockTalk.target):quote(0,5));
  q.append(el('strong','target30',(record?'Beat your best':'Beat Silver')+' · '+time));
  const vista=$('panel').querySelector('.vista');if(vista)vista.replaceWith(q)
 }
 // Seven edition types use independent headline and lead rotations. Only
 // verified farm data supplies the facts. No race is inferred from a saved date.
 const columns=[
  [['A nose for adventure','The gate swings open','Four friends, one farm','First tracks in the dirt'],['Follow the paw coins out of the barnyard.','A sign by the trail can open a secret way.','There’s hay to jump and a ribbon to chase.','Practice is open for a warm-up.']],
  [['The farm is on the move','Dust settles at the gate','News from the track','Paws on the ground'],['Here’s the tally from the latest outing.','The results are in from the farm.','The last run made the morning paper.','Our track desk has the figures.']],
  [['A trail off the beaten path','Hidden paths make headlines','A secret in the hedges','Follow the little signs'],['Look for the shining doorway.','A second tap cancels a trail choice.','Make a turn in Adventure to keep your stars.','The Trophy Fence keeps count of every find.']],
  [['The clock tells the tale','A time for the books','All eyes on the ribbon','From the timing tent'],['The race ghost remembers a best run.','A neat jump can save precious time.','A ribbon at the top of the hill marks the finish.','Read the time right down to the hundredth.']],
  [['A story takes shape','Extra pages at the shed','From the bookshelf','An invitation to read'],['Hear Joshua read along at the Storybook Shed.','Listen for Sirius as you play.','Take a reading break between races.','The farm keeps your place in the story.']],
  [['The fence shines a little brighter','Ribbons in the breeze','Medals on display','From the trophy desk'],['A medal begins with the main goal.','Take a peek at the collection.','Try a favorite course with a different friend.','Take a practice run before the next attempt.']],
  [['A new look for the starting line','Dressed for the dash','News from the General Store','Style on the trail'],['See your racing look in the fitting room.','Try a favorite outfit in a victory pose.','Every racer has a wardrobe of their own.','No outfit changes a racer’s speed.']]
 ];
 function gazette(practice){
  const {d,pages}=source(),i=cast.indexOf(profile.runner),last=d.lastRun24;
  const record=runnerTime23(profile.runner),id=dayId6(),who=eventHosts[id];
  const facts=[{id:0,photo:'track',fact:'Twelve places to explore'}];
  const rec=d.stats[i]||{},number=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  if(last&&Number.isInteger(last.runner)&&cast[last.runner]){
   const champion=last.won&&last.mode==='cup'&&medals[number(last.medal)]&&last.medal>0;
   const news=champion?' earned '+medals[last.medal]+' in the Barnyard Race.':' collected '+number(last.coins)+' trail coin'+(last.coins===1?'':'s')+' last time out.';
   facts.push({id:1,photo:'finish',fact:names30[last.runner]+news})
  }
  if(v.secrets)facts.push({id:2,photo:'woods',fact:count(v.secrets)+' of 6 secret trails discovered'});
  if(record)facts.push({id:3,photo:'meadow',fact:names30[i]+'’s best time · '+preciseTime17(record)});
  if(pages)facts.push({id:4,photo:'track',fact:pages+' of 34 pages open'});
  if(won())facts.push({id:5,photo:'finish',fact:won()+' of 20 challenges medaled'});
  if(d.ward15.owned.length)facts.push({id:6,photo:'garden',fact:d.ward15.owned.length+' looks in the collection'});
  const articles=facts.slice(1);if(!articles.length)articles.push(facts[0]);
  const lead=turn('front'+slot6,articles);
  const [heads,copy]=columns[lead.id],no=number(extra6.runs),host=names30[who];
  const issue=no+new Date().getDate(),headline=heads[issue%4],body=copy[(Math.floor(issue/4)+id)%4];
  const news='<article class="paper30" id="gazette30"><header><small>FROG’S FARM DASH &nbsp; ✦ &nbsp; '+edition()+'</small><h3>Barnyard Gazette</h3><div><span>Farm '+(slot6+1)+'</span><span>'+no+' run'+(no===1?'':'s')+'</span></div></header>'+
   '<section><div class="pressPhoto30"><img alt="" src="'+lead.photo+'.webp"><img alt="" src="'+avatar(cast[lead.id===1?last.runner:i])+'"></div>'+
   '<div><h4>'+headline+'</h4><b>'+lead.fact+'</b><p>'+body+'</p></div></section>'+
   '<button id="daily7"><img src="'+avatar(cast[who])+'" alt=""><span><small>'+host+'’s daily pick</small><strong>'+trials[id][0]+'</strong><span>'+events[id]+'</span></span><b>›</b></button>'+
   (window.story31?.chapterNews()||'')+
   '<div class="briefs30"><aside><b>Trail watch</b><p>'+columns[2][1][issue%4]+'</p></aside><aside><b>At the gate</b><p>'+names30[i]+' says, “'+quote(i,5)+'”</p></aside></div>'+
   '<div class="inklinks30"><button id="relay7">Family relay</button><button id="newsAlbum30">Scrapbook</button></div>'+
   '<p class="trackRecords30"><b>'+names30[i]+'’s bests</b><br>'+number(rec.coins)+' coins · '+number(rec.chain)+' streak · '+number(rec.clean)+' clean in a row</p></article>';
  page('Community Board',news,[homeB,button('pract7','Practice',practice)]);
  if(window.story31)link('newsStory31',()=>window.album30.open('story'));
  link('daily7',daily6);link('relay7',relayPage6);link('newsAlbum30',()=>window.album30.open())
 }
 const previous=new WeakMap(),shown=new WeakSet();
 function begin(){
  if(!window.album30||!g)return;
  const earned=window.album30.awards().filter(a=>a.earned).map(a=>a.id);
  previous.set(g,new Set(earned))
 }
 function farmBadge(host){
  if(host&&window.album30?.legend())host.querySelector('div')?.append(el('strong','legend30','★ Barnyard Legend'))
 }
 function remark(rank,k){
  const cup=mode==='cup',pb=cup&&g.best17&&betterTime23(g.time,g.best17);
  if(g.hits>=2||mode==='trial'&&!g.goalMet23)return [3,quote(3,1)];
  if(cup&&rank===3&&k!==1)return [1,turn('gold',clockTalk.gold)];
  if(pb||mode==='run'&&g.record9&&g.previousDistance23){
   const pal=k===1?0:1;
   return [pal,quote(pal,3)]
  }
  if(cup&&rank<3&&k!==1){
   const t=thresholds[g.runner][rank===2?0:1];
   if(g.time>=t&&g.time<t+1)return [1,turn('near',clockTalk.near)]
  }
  if(g.shortcuts)return [k,quote(k,4)];
  if(runKind6==='practice')return [k,quote(k,0)];
  return [k,quote(k,!g.hits&&g.done?2:5)]
 }
 function recap(){
  const sc=$('recapScroll24');
  if(!sc||shown.has(sc))return;
  shown.add(sc);
  const k=cast.indexOf(g.runner);
  serial.delete('front'+slot6);
  if(runKind6==='relay'){
   if($('relayNext'))sc.prepend(strip(k,'Pass the device','Player two, it’s your turn on the same trail!'));
   return
  }
  if(!g.played23||!$('podium24')||k<0)return;
  const cup=mode==='cup',trial=mode==='trial'&&runKind6!=='practice';
  const rank=cup&&g.done?raceRank(g.runner,g.time):trial?trialRank20(mission,g):0;
  const older=previous.get(g),awards=older?window.album30.awards().filter(a=>a.earned&&!older.has(a.id)).sort((a,b)=>Number(b.id==='legend')-Number(a.id==='legend')||b.tier-a.tier):[];
  const [who,message]=remark(rank,k);
  const line=strip(who,names30[who],message);
  line.id='friendQuote30';$('podium24').after(line);
  if(awards.length){
   const legend=awards[0].id==='legend';
   const label=el('div','earned30');label.setAttribute('role','status');
   const badge=el('span','','★');badge.setAttribute('aria-hidden','true');
   label.append(badge,el('b','',awards[0].title),el('small','',awards.length>1?'+'+(awards.length-1)+' more':'New award'));
   line.before(label);
   if(legend){
    label.classList.add('legendWin30');
    label.after(act('winLegend30','View certificate',certificate))
   }
   if(awards.length>1){
    const info=el('details','list30');info.append(el('summary','',awards.length+' new scrapbook awards'));
    for(const a of awards)info.append(el('p','',a.title+' · '+a.tip));
    $('stats24').before(info)
   }
  }
  if(cup&&g.done&&g.best17){
   const diff=Math.round(g.best17*100)-Math.round(g.time*100);
   const delta=diff===0?'Matched your best':(Math.abs(diff)/100).toFixed(2)+' s '+(diff>0?'faster than your best':'behind your best');
   $('verdict24')?.append(el('b','delta30',delta))
  }
  const finish=cup&&g.done;
  const top=finish?preciseTime17(g.time):trial?trials[mission][0]:Math.floor(g.m)+' m';
  const ribbon=rank?medals[rank]+'  ·  '+(cup?'Barnyard Race':'Challenge'):runKind6==='practice'?'Practice':trial?'Challenge run':mode==='step'?'One Step':'Adventure Run';
  const detail=g.coins+' coins    •    '+(g.perfect9||0)+' precision jumps';
  const btn=act('souvenir30','Make a race card',()=>souvenir({k,top,ribbon,detail,rank,photo:finish?'finish':backgrounds[g.zone]||'meadow',look:source().wear(k)}));
  $('stats24').before(btn)
 }
 function certificate(){
  if(!window.album30?.legend())return;
  souvenir({k:cast.indexOf(profile.runner),top:'Barnyard Legend',ribbon:'Certificate of mastery',detail:'20 medals   •   48 stars   •   34 story pages',photo:'finish',cert:true})
 }
 function load(src){
  return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src})
 }
 // All artwork comes from local farm assets. The card contains no player,
 // profile or device identifiers. Never open the share sheet automatically.
 async function paint(c,s){
  const w=1080,h=1350;
  const [bg,logo,coin,...runners]=await Promise.all([s.photo+'.webp','ribbon.webp','coin.webp',...cast.map(avatar),...(s.look?['wardrobe16/'+s.look.id+'-thumb.webp']:[])].map(load));
  const ctx=c.getContext('2d');
  if(!ctx||!bg)throw Error('art');
  const dark='#103f39',gold='#f8cd71',cream='#fff4d5';
  const fill=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  const rect=(x,y,w,h,col,l)=>{ctx.strokeStyle=col;ctx.lineWidth=l;ctx.strokeRect(x,y,w,h)};
  function label(t,x,y,size,ink,font='Farm, sans-serif',max=910){
   ctx.font='bold '+size+'px '+font;ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText(t,x,y,max)
  }
  function fit(im,x,y,bx,by){
   if(!im?.width)return;
   const k=Math.min(bx/im.width,by/im.height);
   ctx.drawImage(im,x-im.width*k/2,y-im.height*k/2,im.width*k,im.height*k)
  }
  fill(dark,0,0,w,h);fill(cream,36,36,w-72,h-72);rect(19,19,1042,1312,gold,4);
  label('A   D O G   N A M E D   F R O G',540,110,30,'#9b531e');
  label('Frog’s Farm Dash',540,222,111,dark,'Georgia, serif');
  ctx.save();ctx.beginPath();ctx.roundRect(65,263,950,575,46);ctx.clip();
  const sc=Math.max(950/bg.width,575/bg.height);
  ctx.drawImage(bg,540-sc*bg.width/2,550-sc*bg.height/2,bg.width*sc,bg.height*sc);
  const shade=ctx.createLinearGradient(0,440,0,852);shade.addColorStop(0,'#10372c00');shade.addColorStop(1,'#10372cca');fill(shade,65,263,950,575);
  ctx.shadowColor='#28160496';ctx.shadowBlur=18;ctx.shadowOffsetY=15;
  if(s.cert)runners.forEach((im,j)=>fit(im,194+j*230,605,246,270));
  else{
   const pose=document.createElement('canvas');pose.width=960;pose.height=774;
   const pc=pose.getContext('2d');pc.scale(3,3);
   const composed=source().portrait(pc,s.k,s.look);
   const art=composed?pose:s.look&&runners[4]?runners[4]:runners[s.k];
   if(!art)throw Error('runner');
   fit(art,540,542,composed?740:570,composed?560:430)
  }
  ctx.restore();
  fill('#96351e',168,786,744,105);rect(180,798,720,81,'#fbcd79',3);
  label(s.cert?'ALL FOUR FRIENDS':names30[s.k].toUpperCase(),540,858,54,cream);
  fit(coin,180,838,101,101);fit(coin,900,838,101,101);
  label(s.ribbon.toUpperCase(),540,967,43,'#94451c');
  label(s.top,540,1090,115,dark,'Georgia, serif');
  label(s.detail,540,1167,42,dark);
  fill('#c6883d',110,1214,860,3);
  label('adognamedfrog.com',540,1277,38,dark);
  if(logo)fit(logo,540,1215,86,64)
 }
 async function souvenir(s){
  if($('post30'))return;
  const dlg=el('dialog','');dlg.id='post30';dlg.setAttribute('aria-label',s.cert?'Barnyard Legend certificate':'Race card');
  const cv=el('canvas',''),close=act('closePost30','Close',()=>dlg.close());
  cv.width=1080;cv.height=1350;
  const opts=el('div',''),notice=el('small','','Drawing your card…');notice.setAttribute('role','status');
  cv.setAttribute('aria-label',s.ribbon+' · '+s.top+' · '+s.detail);cv.setAttribute('role','img');
  opts.append(close);dlg.append(cv,notice,opts);document.body.append(dlg);
  let url;
  dlg.onclose=()=>{dlg.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),20000)};
  dlg.showModal();
  try{
   await paint(cv,s);
   const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
   if(!blob)throw Error('PNG');
   if(!dlg.open)return;
   url=URL.createObjectURL(blob);
   const image=picture(url,cv.getAttribute('aria-label'));cv.replaceWith(image);
   const fileName=s.cert?'Barnyard-Legend.png':'Farm-Dash.png';
   const save=el('a','','Save PNG');save.href=url;save.download=fileName;
   opts.prepend(save);notice.textContent='Keep a copy on this device.';
   if(typeof File==='function'&&navigator.canShare&&navigator.share){
    const file=new File([blob],fileName,{type:'image/png'}),data={files:[file]};
    if(navigator.canShare(data))opts.insertBefore(act('sharePost30','Share',async()=>{
     try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')notice.textContent='Use Save PNG to keep a copy.'}
    }),close)
   }
  }catch{notice.textContent=url?'Use Save PNG to keep a copy.':'The artwork isn’t ready. Close and try again.'}
 }
 window.barn30=Object.freeze({begin,recap,daily,challenge,gazette,profile:farmBadge,certificate})
})();
