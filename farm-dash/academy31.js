'use strict';
// A practice stage and an on-demand cinema. Neither starts a real race or
// writes a score. The only route into a rematch is the existing race button.
window.academy31=(()=>{
 const clips=/* verified films */{"trial-0":{"title":"First Steps","duration":14.167,"cue":1.5,"cues":[{"kind":"precision","time":1.5,"label":"Perfect jump"},{"kind":"jump","time":1.367,"label":"First jump"},{"kind":"coins","time":3.067,"label":"Coin curve"}],"result":"Gold · 27 coins · 3 jumps (3 Perfect)","version":"g38-5327dcd9fd93"},"trial-1":{"title":"Then Another","duration":23.5,"cue":1.567,"cues":[{"kind":"highArcs","time":1.567,"label":"High coin arc"},{"kind":"jump","time":1.367,"label":"First jump"},{"kind":"pad","time":15.433,"label":"Pad bounce"},{"kind":"coins","time":3.033,"label":"Coin curve"},{"kind":"precision","time":4.767,"label":"Perfect jump"}],"result":"Gold · 61 coins · 7 high arcs · 8 jumps","version":"g38-7c6309d2c99c"},"trial-2":{"title":"Slow and Steady","duration":23.967,"cue":8.333,"cues":[{"kind":"highArcs","time":8.333,"label":"High coin arc"},{"kind":"jump","time":0.8,"label":"First jump"},{"kind":"light","time":3.033,"label":"Fireflies"},{"kind":"coins","time":10.633,"label":"Coin curve"},{"kind":"precision","time":4.467,"label":"Perfect jump"}],"result":"Gold · 39 coins · 3 high arcs · 7 jumps","version":"g38-d3dfe1ab9ce1"},"trial-3":{"title":"Frog at Heart","duration":29.5,"cue":1.833,"cues":[{"kind":"pad","time":1.833,"label":"Pad bounce"},{"kind":"highArcs","time":0.433,"label":"High coin arc"},{"kind":"jump","time":0.4,"label":"First jump"},{"kind":"coins","time":3.933,"label":"Coin curve"},{"kind":"precision","time":7.2,"label":"Perfect jump"}],"result":"Gold · 75 coins · 4 high arcs · 4 jumps","version":"g38-05c9a0d0e04b"},"trial-4":{"title":"Follow the Light","duration":17.4,"cue":10.8,"cues":[{"kind":"double","time":10.8,"label":"Jump again"},{"kind":"precision","time":7.733,"label":"Perfect jump"},{"kind":"jump","time":7.6,"label":"First jump"},{"kind":"light","time":9.733,"label":"Fireflies"}],"result":"Gold · 18 coins · 3 jumps (1 Perfect)","version":"g38-67f8a5e4dc4e"},"trial-5":{"title":"Helping Hands","duration":17.4,"cue":0.7,"cues":[{"kind":"duck","time":0.7,"label":"Gather ducks"},{"kind":"highArcs","time":1.467,"label":"High coin arc"},{"kind":"jump","time":1.433,"label":"First jump"},{"kind":"coins","time":3.5,"label":"Coin curve"},{"kind":"precision","time":5.6,"label":"Perfect jump"}],"result":"Gold · 19 coins · 6 high arcs · 6 jumps","version":"g38-64dac1a5308c"},"trial-6":{"title":"Brave Little Dog","duration":17.4,"cue":7.467,"cues":[{"kind":"highArcs","time":7.467,"label":"High coin arc"},{"kind":"jump","time":0.967,"label":"First jump"},{"kind":"stars","time":8.233,"label":"Star catch"},{"kind":"coins","time":3.567,"label":"Coin curve"},{"kind":"precision","time":9.5,"label":"Perfect jump"}],"result":"Gold · 27 coins · 3 high arcs · 5 jumps","version":"g38-bb7f38fe7053"},"trial-7":{"title":"The Long Way Home","duration":40.467,"cue":1.567,"cues":[{"kind":"highArcs","time":1.567,"label":"High coin arc"},{"kind":"jump","time":1.367,"label":"First jump"},{"kind":"light","time":7.833,"label":"Fireflies"},{"kind":"leaf","time":25.967,"label":"Stay low"},{"kind":"pad","time":14.067,"label":"Pad bounce"},{"kind":"coins","time":3.033,"label":"Coin curve"},{"kind":"precision","time":4.767,"label":"Perfect jump"}],"result":"Gold · 101 coins · 6 high arcs · 10 jumps","version":"g38-6376bb1ce243"},"trial-8":{"title":"Against the Wind","duration":15.867,"cue":0.667,"cues":[{"kind":"highArcs","time":0.667,"label":"High coin arc"},{"kind":"jump","time":0.5,"label":"First jump"},{"kind":"coins","time":2.367,"label":"Coin curve"},{"kind":"precision","time":4.233,"label":"Perfect jump"}],"result":"Gold · 48 coins · 6 high arcs · 6 jumps","version":"g38-77a670bf2386"},"trial-9":{"title":"Keep Going","duration":23.9,"cue":1.6,"cues":[{"kind":"carrots","time":1.6,"label":"High carrot"},{"kind":"jump","time":0.2,"label":"First jump"},{"kind":"double","time":4.1,"label":"Jump again"},{"kind":"pad","time":15.8,"label":"Pad bounce"},{"kind":"coins","time":3.1,"label":"Coin curve"}],"result":"Gold · 52 coins · 2 high carrots · 12 jumps","version":"g38-e134afef12c5"},"trial-10":{"title":"Morning Practice","duration":10.867,"cue":1.5,"cues":[{"kind":"precision","time":1.5,"label":"Perfect jump"},{"kind":"jump","time":1.367,"label":"First jump"},{"kind":"coins","time":3.067,"label":"Coin curve"}],"result":"Gold · 22 coins · 3 jumps (3 Perfect)","version":"g38-d240ae74253c"},"trial-11":{"title":"Golden Orchard","duration":10.867,"cue":0.6,"cues":[{"kind":"leaf","time":0.6,"label":"Stay low"},{"kind":"highArcs","time":1.633,"label":"High coin arc"},{"kind":"jump","time":1.567,"label":"First jump"},{"kind":"coins","time":4.067,"label":"Coin curve"}],"result":"Gold · 16 coins · 2 high arcs · 2 jumps","version":"g38-22a969359a15"},"trial-12":{"title":"Pond Friends","duration":17.4,"cue":1.833,"cues":[{"kind":"pad","time":1.833,"label":"Pad bounce"},{"kind":"highArcs","time":0.433,"label":"High coin arc"},{"kind":"jump","time":0.4,"label":"First jump"},{"kind":"coins","time":3.933,"label":"Coin curve"},{"kind":"precision","time":7.2,"label":"Perfect jump"}],"result":"Gold · 36 coins · 2 high arcs · 2 jumps","version":"g38-c10400b47cef"},"trial-13":{"title":"Duck Parade","duration":17.4,"cue":0.7,"cues":[{"kind":"duck","time":0.7,"label":"Gather ducks"},{"kind":"highArcs","time":1.467,"label":"High coin arc"},{"kind":"jump","time":1.433,"label":"First jump"},{"kind":"coins","time":3.5,"label":"Coin curve"},{"kind":"precision","time":5.6,"label":"Perfect jump"}],"result":"Gold · 21 coins · 6 high arcs · 6 jumps","version":"g38-e6a887b0df01"},"trial-14":{"title":"Over the Fence","duration":17.4,"cue":0.767,"cues":[{"kind":"rail","time":0.767,"label":"Rail landing"},{"kind":"jump","time":0.633,"label":"First jump"},{"kind":"precision","time":3.467,"label":"Perfect jump"}],"result":"Gold · 36 coins · 4 rail landings · 4 jumps","version":"g38-d88c706bd2e2"},"trial-15":{"title":"The Garden Harvest","duration":17.4,"cue":1.6,"cues":[{"kind":"carrots","time":1.6,"label":"High carrot"},{"kind":"coins","time":0.467,"label":"Full coin arc"},{"kind":"jump","time":0.333,"label":"First jump"},{"kind":"double","time":4.233,"label":"Jump again"},{"kind":"precision","time":3.167,"label":"Perfect jump"}],"result":"Gold · 20 coins · 6 full arcs · 14 jumps","version":"g38-1ba47be58d1e"},"trial-16":{"title":"Mud and Mettle","duration":11.267,"cue":1.567,"cues":[{"kind":"highArcs","time":1.567,"label":"High coin arc"},{"kind":"jump","time":1.533,"label":"First jump"},{"kind":"coins","time":3.967,"label":"Coin curve"},{"kind":"precision","time":5.933,"label":"Perfect jump"}],"result":"Gold · 19 coins · 3 high arcs · 3 jumps","version":"g38-4ecab042ed14"},"trial-17":{"title":"Starry Night","duration":17.4,"cue":1.6,"cues":[{"kind":"stars","time":1.6,"label":"Star catch"},{"kind":"highArcs","time":0.8,"label":"High coin arc"},{"kind":"jump","time":0.767,"label":"First jump"},{"kind":"coins","time":2.567,"label":"Coin curve"},{"kind":"precision","time":4.367,"label":"Perfect jump"}],"result":"Gold · 20 coins · 6 high arcs · 6 jumps","version":"g38-3fcd0ae1d4c6"},"trial-18":{"title":"Autumn Relay","duration":16.633,"cue":0.6,"cues":[{"kind":"leaf","time":0.6,"label":"Stay low"},{"kind":"highArcs","time":1.633,"label":"High coin arc"},{"kind":"jump","time":1.567,"label":"First jump"},{"kind":"coins","time":4.067,"label":"Coin curve"},{"kind":"precision","time":7.433,"label":"Perfect jump"}],"result":"Gold · 33 coins · 5 high arcs · 5 jumps","version":"g38-7f8f75dfdbd7"},"trial-19":{"title":"One Step More","duration":29.433,"cue":1.567,"cues":[{"kind":"highArcs","time":1.567,"label":"High coin arc"},{"kind":"jump","time":1.367,"label":"First jump"},{"kind":"pad","time":21.533,"label":"Pad bounce"},{"kind":"coins","time":3.033,"label":"Coin curve"},{"kind":"precision","time":4.767,"label":"Perfect jump"}],"result":"Gold · 69 coins · 4 high arcs · 8 jumps","version":"g38-1297abe749ec"},"cup-0":{"title":"Barnyard Race","duration":67.867,"cue":41.733,"cues":[{"kind":"power","time":41.733,"label":"Frog Leap"},{"kind":"precision","time":1.5,"label":"Precision jump"},{"kind":"pad","time":13.667,"label":"Pad bounce"},{"kind":"rail","time":37.967,"label":"Rail landing"},{"kind":"finish","time":59.833,"label":"Final stretch"}],"result":"Gold · 63.87 s · 31 precise","version":"g38-ce412f2b9df5"},"cup-1":{"title":"Barnyard Race","duration":63.033,"cue":3.467,"cues":[{"kind":"power","time":3.467,"label":"Sprint"},{"kind":"precision","time":1.5,"label":"Precision jump"},{"kind":"pad","time":12.833,"label":"Pad bounce"},{"kind":"rail","time":35.4,"label":"Rail landing"},{"kind":"finish","time":55.367,"label":"Final stretch"}],"result":"Gold · 59.04 s · 31 precise","version":"g38-9652a6cea713"},"cup-2":{"title":"Barnyard Race","duration":67.867,"cue":3.467,"cues":[{"kind":"power","time":3.467,"label":"Tongue Snatch"},{"kind":"precision","time":1.5,"label":"Precision jump"},{"kind":"pad","time":13.667,"label":"Pad bounce"},{"kind":"rail","time":37.967,"label":"Rail landing"},{"kind":"finish","time":59.833,"label":"Final stretch"}],"result":"Gold · 63.87 s · 31 precise","version":"g38-3f1b6a53bfb6"},"cup-3":{"title":"Barnyard Race","duration":68.167,"cue":7.233,"cues":[{"kind":"power","time":7.233,"label":"Shell Guard"},{"kind":"precision","time":1.5,"label":"Precision jump"},{"kind":"pad","time":13.733,"label":"Pad bounce"},{"kind":"rail","time":38.1,"label":"Rail landing"},{"kind":"finish","time":60.067,"label":"Final stretch"}],"result":"Gold · 64.19 s · 26 precise","version":"g38-a98de8062d87"},"trail-0":{"title":"Hidden Pond","duration":18.37,"cue":0,"cues":[{"kind":"double","time":0,"label":"Tap in air"},{"kind":"pad","time":0,"label":"Pad bounce"},{"kind":"stars","time":0.03,"label":"Star catch"},{"kind":"last","time":12.02,"label":"Last two stars"}],"result":"8 of 8 stars · No hits"},"trail-1":{"title":"Tortoise’s Hollow","duration":20.17,"cue":0.23,"cues":[{"kind":"jump","time":0.23,"label":"First jump"},{"kind":"stars","time":0,"label":"Star catch"},{"kind":"last","time":13.79,"label":"Last two stars"}],"result":"8 of 8 stars · No hits"},"trail-2":{"title":"The Forgotten Hayloft","duration":19.0,"cue":0,"cues":[{"kind":"rail","time":0,"label":"Rail landing"},{"kind":"jump","time":0,"label":"First jump"},{"kind":"stars","time":0.02,"label":"Star catch"},{"kind":"last","time":12.63,"label":"Last two stars"}],"result":"8 of 8 stars · No hits"},"trail-3":{"title":"Autumn Shortcut","duration":16.83,"cue":0,"cues":[{"kind":"leaf","time":0,"label":"Stay low"},{"kind":"jump","time":0,"label":"First jump"},{"kind":"stars","time":0,"label":"Star catch"},{"kind":"last","time":10.48,"label":"Last two stars"}],"result":"8 of 8 stars · No hits"},"trail-4":{"title":"Firefly Hollow","duration":19.87,"cue":0.31,"cues":[{"kind":"stars","time":0.31,"label":"Star catch"},{"kind":"light","time":0,"label":"Fireflies"},{"kind":"jump","time":0.43,"label":"First jump"},{"kind":"double","time":6.5,"label":"Jump again"},{"kind":"last","time":13.51,"label":"Last two stars"}],"result":"8 of 8 stars · No hits"},"trail-5":{"title":"Moonlight Meadow","duration":18.87,"cue":0.13,"cues":[{"kind":"jump","time":0.13,"label":"First jump"},{"kind":"stars","time":0.17,"label":"Star catch"},{"kind":"double","time":1.98,"label":"Jump again"},{"kind":"last","time":12.49,"label":"Last two stars"}],"result":"8 of 8 stars · No hits"}};
 const racers=['Frog','Blaze','Green Frog','Old Tortoise'];
 const byId=id=>document.getElementById(id);
 function make(tag,cls,text){
  const n=document.createElement(tag);n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n
 }
 function action(text,fn,cls=''){
  const n=make('button','a31action '+cls,text);n.type='button';n.onclick=fn;return n
 }
 function icon(src){
  const im=make('img','');im.alt='';im.src=src;im.draggable=false;return im
 }
 const filmName=(kind,i)=>kind==='cup'?racers[i]+' · Barnyard Race':kind==='trial'?trials[i][0]:sideNames[i];
 const still=()=>typeof reduced!=='undefined'&&reduced||document.body.classList.contains('calm21')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function show(title,cleanup){
  const dialog=window.story31.open(title,cleanup);
  const article=make('section','academy31');
  dialog.append(article);return article
 }
 const stop=()=>window.story31.close();
 const clamp01=n=>Math.max(0,Math.min(n,1));
 const current=()=>Math.max(0,cast.indexOf(profile.runner));
 // Each lesson models a single choice on a small diagram of the actual course.
 // Action names stay consistent with the HUD. Timing windows wait for the child.
 const lessons={
  jump:['Your first jump','Tap Jump as the hay comes close. Let your paws land before jumping again.','hay','track',['Jump']],
  high:['Jump higher','Hold Jump to reach the top coin. Land before you jump again.','coin','meadow',['Hold Jump']],
  double:['Double jump','Tap Jump, lift your finger, then tap again in the air for a high carrot.','carrot','garden',['Jump','Jump again']],
  precision:['Perfect jump','One jump. Time it so the top of your leap is directly over the bale.','hay','track',['Jump']],
  coins:['Coin curves','Start at the first paw coin. Follow the whole curve to collect them all.','coin','meadow',['Hold Jump']],
  momentum:['Keep your speed','A well-timed jump gives you extra speed in the big race. Land before the next jump.','maple','finish',['Jump','Jump']],
  damage:['Save a heart','A hit costs a heart. Jump over the bale, then reach for a carrot to get a heart back.','carrot','garden',['Jump','Jump','Jump again']],
  power:['Power up','Paw coins charge your meter. At 12, use the power button. Watch Frog leap over the hay.','coin','meadow',['Leap!']],
  fork:['Take a secret trail','Tap the trail sign to turn. Tap it again to cancel. Leave it alone to stay on the main track.','maple','orchard',['Take trail']],
  gold:['Earn Gold','Meet the goal, collect enough coins and finish clean. Check the skill and jump limit on each challenge.','ribbon','finish',['Hold Jump']],
  pads:['Lily pads','Jump over the bale. Stay low to let the lily pad bounce you.','pad','pond',['Jump']],
  rails:['Land on a rail','Jump onto the low rail. Leave enough room to land on top.','rail','fence',['Jump']],
  ducks:['Bring them home','Stay low for each duckling. Jump over trouble, then land near your friends.','baby','crossing',['Jump']],
  lights:['Catch a firefly','Stay low for a low light. Jump again in the air for a high one.','coin','woods',['Jump','Jump again']],
  stars:['Reach a star','Some stars hang low. Let your paws land after each bale.','moon','moon',['Jump']],
  leaves:['Fill up on leaves','Run through the leaves to charge your power. Jump over the falling hay bale.','pile','orchard',['Jump']],
  mud:['Mud and speed','Hold Jump over the puddle to keep your speed. Running through mud slows you down but adds two power bars.','puddle','mud',['Hold Jump']],
  falling:['Falling hay','Watch the bale drop. Hold Jump as it falls toward the arrow to sail over it.','apple','orchard',['Hold Jump']],
  pair:['Two in a row','Hold Jump once to clear both wide bales. Aim the middle of your leap between them.','log','hollow',['Hold Jump']],
  frenzy:['Golden Paw Frenzy','Keep collecting to build a streak. Every 50 in a row starts a Golden Paw Frenzy. These last five take you there!','coin','meadow',['Hold Jump']],
  'runner-0':['Frog Leap','Tap Leap for a high jump. Try it after two jumps to reach even higher!','@0','track',['Jump','Jump again','Leap!']],
  'runner-1':['Lightning Dash','Tap Sprint on open ground for a burst of speed. You still need to jump over hazards!','@1','meadow',['Sprint!']],
  'runner-2':['Tongue Snatch','Tap Snatch near a line of treats. Green Frog pulls them in. Keep jumping over hazards!','@2','pond',['Snatch!']],
  'runner-3':['Shell Guard','With a full meter, tap Guard. Run through the hay while your shell shines.','@3','hollow',['Guard!']],
  'trail-0':['Hidden Pond','Let the pad launch you. Tap again in the air to reach the star.','pad','pond',['Jump again']],
  'trail-1':['Tortoise’s Hollow','Tap for a low ring. Hold for a high ring. Use just one jump for each.','tortoise','hollow',['Jump','Hold Jump']],
  'trail-2':['The Forgotten Hayloft','Jump onto the rafter. Land first, then jump off the board to reach the star.','hay','track',['Jump','Jump']],
  'trail-3':['Autumn Shortcut','Run through the leaves. Jump on the gust for an extra lift.','maple','orchard',['Jump']],
  'trail-4':['Firefly Hollow','Catch the little light before you reach its star. The star lights up when it’s ready.','coin','woods',['Jump']],
  'trail-5':['Moonlight Meadow','Jump to float up, then tap again for a high star.','moon','moon',['Jump','Jump again']]
 };
 const subject=['precision','high','high','pads','lights','ducks','pair','coins','high','double','jump','leaves','pads','ducks','rails','double','high','stars','leaves','gold'];
 const imgOf=name=>name[0]==='@'?avatar(cast[Number(name.slice(1))]):name+'.webp';
 function school(tab='lessons',section=null,anchor=null){
  const films=tab==='films',panel=show(films?'Gold Academy':'Racing School');
  panel.classList.add('a31library');
  const tabs=make('nav','a31tabs');
  for(const [key,label] of [['lessons','Learn to race'],['films','Watch the runs']]){
   const b=action(label,()=>{if(tab!==key)school(key)});
   b.setAttribute('aria-pressed',String(tab===key));b.dataset.section=key;tabs.append(b)
  }
  const body=make('div','a31shelf');body.tabIndex=0;panel.append(tabs,body);
  const hero=make('div','a31hero'),intro=make('div','');
  intro.append(make('strong','',films?'From start to ribbon':'One step, then another'),
    make('span','',films?'24 Gold runs · 6 eight-star trails. Tap a film to load it.':'Try each move without losing hearts or spending coins.'));
  hero.append(icon(avatar(cast[films?1:3])),intro);body.append(hero);
  function group(id,title,rows){
   const h=make('h3','',title);h.dataset.group=id;
   const grid=make('div','a31grid');body.append(h,grid);
   rows.forEach(({key,pic,title,note,open})=>{
    const line=action('',open,'a31tile'),label=make('span','');
    line.dataset.topic=key;
    label.append(make('b','',title),make('small','',note));line.append(icon(pic),label);
    const arrow=make('i','',films?'▶':'›');arrow.setAttribute('aria-hidden','true');line.append(arrow);
    grid.append(line)
   })
  }
  if(films){
   for(const [kind,title,count] of [['cup','Barnyard Race',4],['trial','Challenges',20],['trail','Eight-star trails',6]]){
    group(kind,title,Array.from({length:count},(_,i)=>{
     const key=kind+'-'+i;
     return {key,pic:kind==='cup'?avatar(cast[i]):imgOf(kind==='trial'?backgrounds[trials[i][2][0]]:trinkets[i]),
      title:kind==='cup'?racers[i]:filmName(kind,i),note:(kind==='trail'?'8 stars':kind==='cup'?'Gold · Standard':'Frog · Gold')+(clips[key]?' · '+clock(Math.ceil(clips[key].duration)):''),
      open:()=>film(kind,i,null,null,()=>school('films',null,key))}
    }))
   }
  }else{
   const entries=Object.keys(lessons);
   for(const [key,title,ids] of [
    ['essentials','First steps',entries.slice(0,10)],['runner','Meet the racers',entries.filter(k=>k.startsWith('runner-'))],
    ['track','Around the farm',entries.slice(10,entries.indexOf('runner-0'))],['trail','Secret trails',entries.filter(k=>k.startsWith('trail-'))]
   ]){
    group(key,title,ids.map(id=>{
     const [name,,pic,,steps]=lessons[id];
     return {key:id,title:name,pic:imgOf(pic),note:id.startsWith('runner-')?racers[+id.slice(-1)]:steps.join(' → '),open:()=>lesson(id,()=>school('lessons',null,id))}
    }))
   }
  }
  if(section||anchor){
   const dest=[...body.querySelectorAll('[data-topic],[data-group]')].find(x=>anchor?x.dataset.topic===anchor:x.dataset.group===section);
   if(dest){dest.scrollIntoView({block:anchor?'center':'start'});if(anchor)dest.focus({preventScroll:true})}
  }
 }
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 // The podium and Racing School share a single next medal. Compare rounded
 // hundredths just like raceRank, including a displayed tie at the cutoff.
 function nextMedal(kind,i,run,rank){
  if(rank!==1&&rank!==2)return null;
  const gold=rank===2,medal=gold?'Gold':'Silver';
  if(kind==='cup'){
   const cutoff=thresholds[run.runner][gold?0:1];
   const gap=Math.max(0,Math.round(run.time*100)-Math.round(cutoff*100)+1);
   const missing=gold?Math.max(0,goldJumps20-(run.perfect9||0)):0;
   return {medal,cutoff,gap,missing}
  }
  const rule=challengeRule24(i),coins=gold?rule.gold:rule.silver;
  const skill=gold?challengeSkill24(rule,run):null,needs=[];
  if(gold&&run.hits)needs.push({goal:'Finish without a hit',cue:'jump',topic:'precision'});
  if(skill&&skill.got<skill.need){
   const [verb,cue,topic]={
    highArcs:['Trace','highArcs','high'],rails:['Make','rail','rails'],carrots:['Pick up','carrots','double'],
    arcs:['Trace','coins','coins'],precision:['Make','precision','precision']
   }[skill.key];
   const goal=verb+' '+skill.label(skill.need-skill.got).replace(' ',' more ');
   needs.push({goal,cue,topic,value:skill.got,max:skill.need,unit:skill.label(skill.need)})
  }
  const more=coins-run.coins;
  if(more>0){
   // Two films have no coin chapter. Show the nearby jump or rail instead.
   const cues=clips['trial-'+i].cues;
   const cue=cues.some(c=>c.kind==='coins')?'coins':i===14?'rail':'jump';
   needs.push({goal:'Collect '+more+' more paw coin'+(more===1?'':'s'),
    cue,topic:'coins',value:run.coins,max:coins,unit:'Paw coins'})
  }
  if(gold&&run.inputs20>rule.jumps)needs.push({goal:'Use '+rule.jumps+' jumps or fewer',cue:'jump',topic:'precision'});
  return {medal,coins,skill,needs}
 }
 function coaching(kind,i,run,rank,target=nextMedal(kind,i,run,rank)){
  if(kind==='cup'){
   if(!target)return ['precision','precision','Watch a clean jump'];
   const {missing,gap,medal}=target;
   if(missing>0)return ['precision','precision',missing+' more precision jump'+(missing===1?'':'s')+' for Gold'];
   const line='Cut '+(gap/100).toFixed(2)+' seconds for '+medal;
   if(run.retries)return ['precision','damage',line];
   if(gap>0)return [i===1?'power':'precision',i===1?'runner-1':'momentum',line];
   return ['precision','precision','Watch a clean jump']
  }
  if(!rank)return [({3:'pad',4:'light',5:'duck',9:'carrots',11:'leaf',12:'pad',13:'duck',14:'rail',15:'carrots',17:'stars',18:'leaf'})[i]||'jump',i===19?'jump':subject[i],trials[i][1]];
  const first=target?.needs[0];
  if(first)return [first.cue,first.topic,first.goal+' for '+target.medal];
  return [clips['trial-'+i].cues[0].kind,subject[i],'Follow Frog’s route']
 }
 function film(kind,i,retry=null,coach=null,back=null){
  const key=kind+'-'+i,clip=clips[key];
  let movie,closed=false,failed=false,watchdog,lastTime;
  function cancelWatch(){clearTimeout(watchdog)}
  function releaseMovie(){
   cancelWatch();
   if(movie){movie.pause();movie.removeAttribute('src');movie.load()}
  }
  // A server can stop sending bytes without ever raising a media error.
  // Only time active playback. Manual start, pausing and backgrounding are safe.
  function monitor(){
   cancelWatch();
   if(closed||failed||movie.paused||movie.ended)return;
   lastTime=movie.currentTime;
   watchdog=setTimeout(()=>{
    if(closed||failed||movie.paused||movie.ended)return;
    if(!document.hidden && movie.currentTime===lastTime)fail();
    else monitor()
   },12000)
  }
  const panel=show(filmName(kind,i),()=>{
   closed=true;releaseMovie()
  });
  panel.classList.add('a31film');
  const cues=clip?.cues||[],preferred=coach&&cues.find(q=>q.kind===coach[0]);
  let start=coach?(preferred?.time??clip?.cue??0):0;
  const frame=make('div','a31frame'),controls=make('div','a31controls'),options=make('div','a31row');
  const note=make('div','a31note','Loading the film…');note.setAttribute('role','status');
  const topics=make('div','a31topics');
  const who=kind==='cup'?racers[i]:'Frog';
  const player=make('div','a31player'),transport=make('div','a31transport');
  panel.append(player,controls);player.append(frame,transport);controls.append(note,options,topics);
  const lower=make('div','a31row');controls.append(lower);
  if(back)lower.append(action('‹ All runs',back));
  if(coach)lower.append(action('Try the move',()=>lesson(coach[1],()=>film(kind,i,retry,coach,back),retry)));
  if(retry)lower.append(action(retryLabel(retry),()=>pressRetry(retry),'a31green'));
  else if(!back)lower.append(action('Back',stop,'a31green'));
  function fail(){
   if(closed||failed)return;
   failed=true;releaseMovie();transport.remove();
   frame.replaceChildren(icon(avatar(cast[kind==='cup'?i:0])));
   frame.classList.add('a31offline');
   note.textContent='The film couldn’t load. Try again when you’re connected.';
   topics.replaceChildren();options.replaceChildren(action('Load again',()=>film(kind,i,retry,coach,back)));
   if(!coach)options.append(action('Practice instead',()=>lesson(kind==='trial'?subject[i]:kind==='cup'?'runner-'+i:'trail-'+i,back,retry)))
  }
  if(!clip||!['trial','cup','trail'].includes(kind)){fail();return}
  movie=make('video','');movie.playsInline=true;movie.muted=true;movie.preload='none';
  movie.setAttribute('aria-label',filmName(kind,i)+' · '+clip.result+' · silent with on-screen controls');
  movie.disablePictureInPicture=true;
  frame.append(movie);
  function seek(at){
   start=Math.max(0,Math.min(at,Math.max(0,(movie.duration||clip.duration)-.1)));
   if(movie.readyState>=1)movie.currentTime=start
  }
  function watch(at){
   if(closed||failed)return;
   if(Number.isFinite(at))seek(at);
   movie.play()?.catch(e=>{if(!closed&&e.name==='NotSupportedError')fail()})
  }
  // The bottom of each film contains the actual inputs. Place every control
  // outside the picture, including on touch devices with large native controls.
  const toggle=()=>movie.paused?watch(movie.ended?0:undefined):movie.pause();
  const play=action('Play',toggle,'a31green'),range=make('input',''),time=make('span','');
  range.type='range';range.min=0;range.max=clip.duration;range.step=.05;range.value=start;
  range.setAttribute('aria-label','Film position');
  function update(t=movie.currentTime){
   range.value=t;time.textContent=clock(t)+' / '+clock(Math.ceil(Number(range.max)));
   range.setAttribute('aria-valuetext',time.textContent)
  }
  range.oninput=()=>{seek(+range.value);update(start)};
  movie.onplay=()=>{play.textContent='Pause';monitor()};
  movie.onpause=()=>{play.textContent='Play';cancelWatch()};
  movie.ontimeupdate=()=>{
   if(closed||failed)return;
   update();
   if(movie.currentTime!==lastTime)monitor()
  };
  movie.onclick=toggle;
  transport.append(play,range,time);update(start);
  const slow=action('Slow · ½×',()=>{movie.playbackRate=movie.playbackRate===.5?1:.5});
  slow.setAttribute('aria-pressed','false');
  movie.onratechange=()=>slow.setAttribute('aria-pressed',String(movie.playbackRate===.5));
  const restart=action('Replay',()=>watch(0));
  options.append(restart,slow);
  movie.onloadedmetadata=()=>{
   if(closed||failed)return;
   note.textContent=who+(kind==='trail'?' · Standard pace · ':' · ')+clip.result;
   if(Number.isFinite(movie.duration))range.max=movie.duration;
   if(start>0)seek(start);
   update(start)
  };
  movie.onended=()=>{cancelWatch();restart.textContent='Watch again'};
  movie.onerror=fail;
  const chapters=preferred?[preferred]:[];
  for(const cue of cues)if(!chapters.some(c=>Math.abs(c.time-cue.time)<.55))chapters.push(cue);
  for(const cue of chapters.sort((a,b)=>a.time-b.time)){
   const chip=action(cue.label,()=>watch(cue.time),'a31chip');
   chip.setAttribute('aria-label',cue.label+' at '+clock(cue.time));
   if(cue===preferred)chip.classList.add('a31pick');
   topics.append(chip)
  }
  // A film and its cue sheet always use the same content revision.
  const version=kind==='trail'?'s31-135':clip.version;
  // Keep older tabs on their original media, even after an uncached seek.
  const folder=kind==='trail'?'academy31/':'academy31/g38/';
  movie.src=folder+key+'.mp4?v='+version;movie.preload='metadata';
  if(!still())watch()
 }
 const retryLabel=button=>button.id==='dailyStart'?'Play today':button.id==='dailyAgain'?'Retry today’s trail':
  ['raceStart','accept'].includes(button.id)?'Start race':button.id==='again28'?'Try the trail':'Race again';
 function pressRetry(button){
  stop();
  if(button?.isConnected&&!button.disabled&&!document.hidden&&button.getClientRects().length)button.click()
 }
 // One diagram per move. Screen positions use a normalized trail length.
 // Consecutive jumps have a distinct landing unless it is an aerial move.
 function diagram(id){
  const [, , ,bg,steps]=lessons[id],runner=id.startsWith('runner-')?Number(id.slice(-1)):0;
  const items=[];
  const emit=(key,t,h=0,w=52)=>items.push({key,t,h,w});
  const arc=(t,a,b,h)=>{const f=clamp01((t-a)/(b-a));return 4*f*(1-f)*h};
  let lift=t=>arc(t,.24,.8,100),marks=[.24],power=false;
  if(['high','coins','gold','frenzy'].includes(id)){
   lift=t=>arc(t,.22,.86,124);marks=[.22];
   const count=id==='frenzy'?5:7;
   for(let i=0;i<count;i++){const t=.22+i*.64/(count-1);emit('coin',t,lift(t)+15,37)}
  }else if(['mud','falling','pair'].includes(id)){
   lift=t=>arc(t,.24,.80,122);
   if(id==='mud')emit('puddle',.52,0,139);
   else if(id==='falling')emit('apple',.52,0,63);
   else{emit('log',.46,0,60);emit('log',.58,0,60)}
  }else if(['double','lights','trail-5','runner-0','trail-0'].includes(id)){
   const leap=id==='runner-0',pond=id==='trail-0';
   power=leap;marks=pond?[.42]:leap?[.16,.34,.5]:[.21,.42];
   const a=leap?.16:.21,b=leap?.34:.42,first=leap?62:77;
   lift=t=>t<b?arc(t,a,a+2*(b-a),first):leap&&t<.5?first+arc(t,b,.66,36):
    (leap?98:77)*(1-clamp01((t-(leap?.5:b))/(.93-(leap?.5:b))))+arc(t,leap?.5:b,.93,leap?83:93);
   if(pond)emit('pad',.21,0,84);
   if(id==='lights')emit('glow',.12,11);
   emit(id==='lights'?'glow':id==='double'||leap?'carrot':'star',.65,lift(.65)+13,47)
  }else if(['runner-1','runner-2','runner-3','power'].includes(id)){
   marks=[.33];power=true;lift=()=>0;
   if(id==='power'){emit('coin',.2,12,48);lift=t=>arc(t,.33,.92,141)}
   if(id==='runner-2')for(let i=0;i<5;i++)emit(i===3?'carrot':'coin',.52+i*.10,85-10*i,40);
   else if(id!=='runner-1')emit('hay',.64,0,72)
  }else if(['momentum','damage','trail-1'].includes(id)){
   marks=id==='damage'?[.14,.53,.64]:[.14,.56];
   lift=t=>arc(t,.14,.49,86)+arc(t,marks[1],.94,id==='damage'?133:id==='trail-1'?115:86);
   if(id==='trail-1'){emit('ring',.315,85);emit('ring',.75,114)}
   else{emit('hay',.315,0,62);if(id==='damage')emit('carrot',.74,142);else emit('hay',.75,0,62)}
  }else if(id==='fork'){
   marks=[.31];lift=t=>68*clamp01((t-.36)/.47);
   emit('star',.86,85)
  }else if(id==='pads'){
   marks=[.13];lift=t=>arc(t,.13,.55,99)+arc(t,.64,.98,101);
   emit('hay',.34,0,64);emit('pad',.64,0,92);emit('coin',.81,121,39)
  }else if(id==='rails'||id==='trail-2'){
   marks=id==='rails'?[.17]:[.17,.59];
   lift=t=>arc(t,.17,.47,77)+52*clamp01((t-.17)/.30)*(1-clamp01((t-(id==='rails'?.7:.59))/(id==='rails'?.14:.36)))+(id==='rails'?0:arc(t,.59,.95,92));
   emit('rail',.56,23,142);emit(id==='rails'?'coin':'star',id==='rails'?.58:.76,id==='rails'?69:130,46)
  }else if(id==='leaves'||id==='trail-3'){
   marks=[.40];lift=t=>arc(t,.40,.93,126);
   emit('pile',.29,0,96);emit(id==='leaves'?'apple':'star',.66,id==='leaves'?0:140,id==='leaves'?61:52)
  }else if(id==='trail-4'){
   marks=[.37];lift=t=>arc(t,.37,.95,117);
   emit('glow',.24,17);emit('star',.66,130)
  }else{
   emit('hay',.52,0,76);
   if(id==='ducks'){emit('baby',.13,0,49);emit('baby',.9,0,49)}
   if(id==='stars')emit('star',.9,9);
  }
  return {marks,items,lift,power,bg,runner,steps}
 }
 function stage31(canvas,id,d){
  const c=canvas.getContext('2d'),cache=new Map();
  // Keep the same endpoints and accelerate after the Sprint prompt.
  const x=t=>56+488*(id==='runner-1'?(t+.20*Math.max(0,t-.33))/(1+.20*.67):t);
  let last=0,runnerPaint=null;
  // The diagrams remain usable offline with only a cached portrait.
  if(d.power&&window.run7?.lesson){
   window.run7.lesson(d.runner).then(render=>{
    if(canvas.isConnected){runnerPaint=render;paint(last)}
   },()=>{})
  }
  function get(src){
   if(!cache.has(src)){
    const image=icon(src);cache.set(src,image);
    image.onload=()=>{if(canvas.isConnected)paint(last)}
   }
   return cache.get(src)
  }
  function draw(src,cx,bottom,w,h=w){
   const im=get(src);if(!im.naturalWidth||!im.complete)return;
   const k=Math.min(w/im.width,h/im.height);
   c.drawImage(im,cx-im.width*k/2,bottom-im.height*k,im.width*k,im.height*k)
  }
  function oval(cx,y,rx,ry,color){
   c.beginPath();c.ellipse(cx,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  function star(cx,y){
   c.beginPath();
   for(let i=0;i<10;i++){
    const a=i*Math.PI*.2-Math.PI*.5,r=i%2?13:27;
    c.lineTo(cx+Math.cos(a)*r,y+Math.sin(a)*r)
   }
   c.closePath();c.fillStyle='#ffdc40';c.strokeStyle='#92400c';c.lineWidth=5;c.stroke();c.fill()
  }
  function paint(t){
   last=t;
   c.save();c.scale(2,2);
   const bg=get(d.bg+'.webp');
   c.fillStyle='#8fc4c1';c.fillRect(0,0,600,278);
   if(bg.complete&&bg.naturalWidth){
    const k=Math.max(600/bg.width,278/bg.height);
    c.drawImage(bg,0,(278-bg.height*k)*.46,bg.width*k,bg.height*k)
   }
   const night=['moon','woods'].includes(d.bg);
   c.fillStyle=night?'#0929356b':'#fff1cf36';c.fillRect(0,0,600,278);
   c.fillStyle=night?'#204749':'#81983b';c.fillRect(0,229,600,49);
   const ground=c.createLinearGradient(0,235,0,278);
   ground.addColorStop(0,night?'#745249':'#b66522');ground.addColorStop(1,night?'#403035':'#edb556');
   c.fillStyle=ground;c.fillRect(0,235,600,43);
   for(let n=0;n<24;n++)oval(n*27,243+(n*7)%29,6,2,'#71411838');
   if(id==='fork'){
    c.beginPath();c.moveTo(200,240);c.bezierCurveTo(310,240,370,164,520,164);
    c.lineWidth=25;c.strokeStyle='#894f23';c.stroke();c.lineWidth=19;c.strokeStyle='#e7a951';c.stroke();
    c.fillStyle='#215845';c.fillRect(140,106,171,52);
    c.strokeStyle='#ffe49c';c.lineWidth=3;c.strokeRect(140,106,171,52);
    c.font='bold 26px Georgia';c.fillStyle='#fff6cd';c.fillText('Trail  ↗',177,141)
   }
   if(d.power){
    const full=id!=='power'||t>=.2,spent=t>d.marks.at(-1);
    c.fillStyle='#103b33';c.fillRect(18,15,167,28);
    c.fillStyle=spent?'#34654f':full?'#ffdc55':'#79e7e4';
    for(let n=0;n<(full?12:11);n++)c.fillRect(25+13*n,21,10,16)
   }
   if(id==='damage'){
    c.fillStyle='#56251d';c.fillRect(18,13,102,42);
    for(let n=0;n<3;n++){c.fillStyle=n===2&&t<.74?'#e9baa0':'#ff695d';c.font='bold 29px serif';c.fillText('♥',27+n*29,44)}
   }
   const h=d.lift(t),cx=x(t),cy=236-h;
   if(id==='frenzy'){
    const count=45+d.items.filter(o=>o.t<=t).length;
    c.fillStyle='#153d30';c.fillRect(16,15,122,40);
    c.fillStyle='#ffeb91';c.font='bold 25px Georgia';c.fillText(count+' / 50',35,43);
    if(count===50)oval(cx,cy-37,58,55,'#ffdd49ba')
   }
   for(let n=0;n<=40;n++){
    const a=n/40,y=203-d.lift(a);
    oval(x(a),y,4.2,4.2,'#402300b0');oval(x(a),y,2.8,2.8,a>t?'#fff6c8':'#ffb510')
   }
   let target=null;
   for(const {key,t:at,h:height,w} of d.items){
    // Catch each treat in sequence, while it is still ahead of Green Frog.
    const pull=id==='runner-2'?clamp01((t-d.marks[0]-(at-d.items[0].t))/.10):0;
    const xx=x(at)*(1-pull)+pull*(cx+25),y=236-height+pull*(height-20);
    if(pull>0&&pull<1){
     target={x:xx-cx,y:y-cy-w/2,reach:Math.min(1,pull*4,(1-pull)*4)}
    }
    if(key==='star'){if(t<at){c.globalAlpha=id==='trail-4'&&t<.24?.5:1;star(xx,y-20);c.globalAlpha=1}}
    else if(key==='glow'){if(t<at){oval(xx,y-24,28,28,'#ffff8277');oval(xx,y-24,14,14,'#fff68e');oval(xx,y-24,8,8,'#fffeef')}}
    else if(key==='ring'){if(t<at){oval(xx,y-26,39,39,'#47260c52');c.strokeStyle='#ffda48';c.lineWidth=7;c.stroke();star(xx,y-25)}}
    else if(key==='rail')draw('rail.webp',xx,y,w,31);
    else if(key==='apple'){
     if(t<.33){c.font='bold 42px Farm';c.fillStyle='#593710';c.fillText('↓',xx-16,y-18)}
     draw('apple.webp',xx,y-164*(1-clamp01(t/.46)**2),w);
    }
    else if((key==='log'||key==='crate')&&window.drawHazard14)window.drawHazard14(c,key,xx,y,w,key==='log'?50:62);
    else if(!(t>=at&&['coin','baby','carrot'].includes(key))&&!(id==='runner-3'&&t>=at&&key==='hay')&&pull<1)draw(imgOf(key),xx,y,w);
   }
   oval(cx,236,42,7,'#38221054');
   if(d.power&&t>d.marks.at(-1)){
    if(id==='runner-1'){
     c.strokeStyle='#ffeb94';c.lineWidth=4;c.lineCap='round';
     for(let n=0;n<3;n++){
      c.beginPath();c.moveTo(cx-42,cy-23-11*n);
      c.lineTo(cx-(n===1?93:74),cy-23-11*n);c.stroke()
     }
    }
    oval(cx,cy-35,48,46,'#ffee806e');
    if(id==='runner-3'){c.strokeStyle='#fff5ad';c.lineWidth=4;c.stroke()}
    if(target&&!runnerPaint){c.beginPath();c.moveTo(cx+18,cy-41);c.lineTo(cx+target.x,cy+target.y);c.strokeStyle='#cc5469';c.lineWidth=6;c.stroke()}
   }
   c.translate(cx,cy);
   if(runnerPaint){
    const rise=(d.lift(clamp01(t+.004))-d.lift(clamp01(t-.004)))/5.6;
    runnerPaint(c,cx-x(0),t>d.marks.at(-1),still(),target,h,rise)
   }
   else{
    if(d.runner===3)c.scale(-1,1);
    c.shadowColor='#48230770';c.shadowBlur=9;c.shadowOffsetY=5;draw(avatar(cast[d.runner]),0,0,96,80)
   }
   c.restore()
  }
  return paint
 }
 function teach(id,onward){lesson(id,null,null,onward)}
 function lesson(id,back=null,retry=null,onward=null){
  if(!Object.hasOwn(lessons,id)){onward?.();return}
  const d=diagram(id),[title,tip]=lessons[id];
  let frame=0,hold=0,closed=false,down=false,blocked=false;
  const cancel=()=>{cancelAnimationFrame(frame);clearTimeout(hold);down=false};
  const panel=show(title,()=>{closed=true;cancel();if(d.power)stopCall36();onward?.()});
  panel.classList.add('a31lesson');
  const stage=make('div','a31stage'),canvas=make('canvas',''),flag=make('span','a31flag');
  canvas.width=1200;canvas.height=556;canvas.setAttribute('aria-label',tip);canvas.setAttribute('role','img');
  stage.append(canvas,flag);
  const below=make('div','a31copy'),lead=make('p','',tip),prompt=make('div','a31cue'),input=action('',null,'a31green a31input');
  const nav=make('div','a31row');prompt.setAttribute('role','status');
  below.append(lead,prompt,input,nav);panel.append(stage,below);
  const paint=stage31(canvas,id,d),{marks,steps}=d;
  let step=0,phase='show',label='';
  const set=(title,info,cta)=>{
   if(title===label&&input.textContent===cta&&prompt.textContent===info)return;
   flag.textContent=title;label=title;prompt.textContent=info;input.textContent=cta
  };
  const move=(a,b,ms,end,watching=false)=>{
   const began=performance.now();
   function tick(now){
    if(closed)return;
    const f=still()?1:clamp01((now-began)/ms),t=a+(b-a)*f;
    paint(t);
    if(watching){
     const k=marks.findLastIndex(at=>t>=at);
     const cue=k>=0&&t-marks[k]<.165?steps[k]:'Watch';
     set(cue,'Watch once, or try it now.','My turn')
    }
    if(f<1)frame=requestAnimationFrame(tick);else end()
   }
   tick(began)
  };
  function ready(){
   phase='ready';paint(marks[step]);
   set('Your turn',steps.length===1?'Practice here · No hearts at risk':(step+1)+' of '+steps.length+' · Take your time',steps[step])
  }
  function finish(){
   phase='done';set('Nice work!','You did it!','Try again')
  }
  function go(){
   if(phase!=='ready')return;
   const at=marks[step],dest=marks[++step]??1;
   if(d.power&&step===marks.length){unlock();sample(d.runner,1,'lesson',panel)}
   phase='moving';set('Keep going','Follow the dotted path.',steps[step]||'Landing…');
   move(at,dest,Math.max(260,(dest-at)*1420),step<steps.length?ready:finish)
  }
  function startDemo(){
   cancel();step=0;phase='show';label='';
   if(still())ready();else move(0,1,2700,ready,true)
  }
  function press(){
   if(closed||down||phase==='moving')return;
   down=true;
   if(phase==='show'){cancel();ready();return}
   if(phase==='done'){step=0;ready();return}
   if(steps[step]==='Hold Jump'){
    input.classList.add('a31held');
    prompt.textContent='Keep holding…';
    hold=setTimeout(()=>{hold=0;input.classList.remove('a31held');go()},240)
   }else go()
  }
  function release(){
   down=false;
   if(hold){clearTimeout(hold);hold=0;input.classList.remove('a31held');prompt.textContent='A little longer. Press and hold.'}
  }
  input.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   input.setPointerCapture?.(e.pointerId);blocked=true;press()
  };
  input.onpointerup=input.onpointercancel=input.onlostpointercapture=input.onblur=release;
  input.onkeydown=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat){blocked=true;press()}}};
  input.onkeyup=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();release();blocked=false}};
  input.onclick=e=>{
   if(blocked||e.detail){blocked=false;return}
   // Native assistive activations need no sustained press.
   if(phase==='ready')go();else{press();release()}
  };
  if(!still())nav.append(action('Watch again',startDemo));
  if(back)nav.append(action('‹ Back',back));
  else if(id.startsWith('trail-')&&!onward)nav.append(action('Watch 8 stars',()=>film('trail',Number(id.slice(-1)),retry)));
  if(onward)nav.append(action('Continue',stop,'a31amber'));
  else if(retry)nav.append(action(retryLabel(retry),()=>pressRetry(retry),'a31amber'));
  else if(!back)nav.append(action('Done',stop,'a31amber'));
  startDemo()
 }
 function brief(kind,i){
  const panel=byId('panel'),body=panel?.querySelector('.pageScroll25')||panel;
  if(!body||body.querySelector('.a31brief'))return;
  const box=make('div','a31brief');
  if(kind==='intro'){
   box.append(action('Try one jump',()=>lesson('jump')));
   panel.querySelector('.primer22')?.after(box);return
  }
  if(kind==='trails'){
   box.append(action('Learn the turns',()=>school('lessons','trail')),action('▶  Eight-star runs',()=>school('films','trail'),'a31green'));
   body.querySelector('.modes28')?.before(box);return
  }
  if(kind==='runner'){
   box.append(action('Try '+lessons['runner-'+i][0],()=>lesson('runner-'+i)));
   body.querySelector('.stable')?.after(box);return
  }
  const topic=kind==='cup'?'precision':subject[i],s=lessons[topic];if(!s)return;
  const row=make('div','a31row');
  row.append(action('Try the move',()=>lesson(topic)),action('▶  Watch Gold',()=>film(kind,i,byId(kind==='cup'?'raceStart':byId('dailyStart')?'dailyStart':'accept')),'a31green'));
  const hero=make('div','a31short'),caption=make('span','');
  const picture=make('div','a31picture');
  picture.style.backgroundImage='url("'+s[3]+'.webp")';
  picture.append(icon(avatar(cast[kind==='cup'?i:current()])));
  caption.append(make('b','',s[0]),make('small','',s[1]));
  hero.append(picture,caption);
  box.classList.add('a31guide');
  box.append(hero,row);
  const daily=body.querySelector('.dailyArt30');
  if(daily||kind==='cup'){
   const line=body.querySelector('.voice30');
   if(line)line.after(box);else body.prepend(box)
  }else{
   const vista=body.querySelector('img.vista');
   if(vista)vista.replaceWith(box);else body.prepend(box)
  }
 }
 function recap(){
  const sc=byId('recapScroll24');
  if(!sc||sc.querySelector('.a31recap')||!g||g.nonRanked||!['trial','cup'].includes(mode))return;
  const cup=mode==='cup',i=cup?cast.indexOf(g.runner):mission;
  if(i<0||!g.played23||!byId('podium24'))return;
  const rank=cup?raceRank(g.runner,g.time):trialRank20(i,g);
  if(rank===3)return;
  const target=nextMedal(mode,i,g,rank);
  const advice=coaching(mode,i,g,rank,target),[,topic,line]=advice;
  // Reuse the original action, including its daily rollover and save guards.
  const tip=lessons[topic],retry=byId('dailyAgain')||byId('replay'),kind=mode;
  const box=make('div','a31brief a31guide a31recap');
  const row=make('div','a31row'),top=make('div','a31help');
  // Keep the lesson beside the action. The medal card already has the goal.
  const words=make('span','');
  if(byId('goal07')||byId('nextTip24'))words.append(make('small','','Racing School'),make('b','',tip[0]));
  else words.append(make('small','',line),make('b','',tip[1]));
  top.append(icon(imgOf(tip[2])),words);
  row.append(action('Try the move',()=>lesson(topic,null,retry)),action('▶  Watch a run',()=>film(kind,i,retry,advice),'a31green'));
  box.append(top,row);
  if(!cup&&target){
   const rule=challengeRule24(i),{medal,skill,coins}=target;
   const details=make('details','a31checks');
   details.append(make('summary','','Your run · '+medal+' goals'));
   const checks=[
    ['Finish the task',g.goalMet23?'Done':'Try again',g.goalMet23],
    ['Paw coins',g.coins+' / '+coins,g.coins>=coins]
   ];
   if(skill)checks.push(
    [skill.label(skill.need).replace(/^\d+ /,''),skill.got+' / '+skill.need,skill.got>=skill.need],
    ['No hits',String(g.hits),!g.hits],
    ['Jump limit',g.inputs20+' / '+rule.jumps,g.inputs20<=rule.jumps]
   );
   for(const [label,text,ok] of checks){
    const item=make('div','');
    item.append(make('span','',label),make('strong',ok?'a31met':'',(ok?'✓ ':'')+text));details.append(item)
   }
   box.append(details)
  }
  const at=byId('goal07')||byId('nextTip24')||byId('friendQuote30')||byId('podium24');at.after(box)
 }
 return Object.freeze({school,film,brief,lesson,teach,recap,nextMedal})
})();
