'use strict';
// A new view of the active farm, never a second ledger. Reopening after
// changing slots, importing a farm, or earning ribbons reads live evidence.
(()=>{
 const runnerNames=['Frog','Blaze','Green Frog','Old Tortoise'];
 const places=[
  ['A red barn, a crooked fence and a whole day to run.','Follow the arc of coins over the wide bale.'],
  ['As the woods go dark, three tiny lights lead the way.','Hop twice to reach the last firefly.'],
  ['Watch the ripples as the lily pads drift by.','Stay low. Let the pads do the jumping.'],
  ['The tallest carrots seem to grow right up into the sky.','Tap twice to reach the high carrots.'],
  ['The orchard rustles long before you see the leaves.','Run through the leaves to charge your power.'],
  ['Up the hill, one last ribbon flutters in the wind.','Let the pad lift you before the final bale.'],
  ['Keep an eye out for the little yellow tails.','Land between the pools to gather the ducklings.'],
  ['The pigs know a muddy shortcut. It gets a little sticky.','Time your jumps to keep your paws out of the mud.'],
  ['From up on the rails you can see across the farm.','Drop onto the low boards for a string of coins.'],
  ['The trees open up just wide enough for two bales at a time.','Hold your jump across both bales.'],
  ['The sky has dropped a few stars along the path.','Land after each jump to catch a star.'],
  ['A sea of grass rolls all the way to the hill.','Come down between bales to catch the low coins.']
 ];
 const lines=[
  'A little splash starts a great big leap.',
  'A low arch, a high arch and just enough room for a hop.',
  'High above the hay, even the rafters make a path.',
  'Leaves swirl up from the path and take you with them.',
  'In the deep woods, a tiny light wakes a star.',
  'Under a silver moon, a single leap lasts a little longer.'
 ];
 const traits=[
  ['A dog with a big heart and a bigger leap.','Save the extra leap for a high line of coins.',0],
  ['The fastest bunny around has a soft spot for a close finish.','Try a sprint when the path opens up.',11],
  ['Curious eyes, quick feet and a very long tongue.','A row of coins is a perfect chance to use Tongue Snatch.',2],
  ['A patient friend who takes the hills one step at a time.','Save Shell Guard for a tricky group of obstacles.',9]
 ];
 const has=(bits,i)=>!!(bits & (1<<i));
 const num=(bits,n)=>count(bits & ((1<<n)-1));
 const sum=a=>a.reduce((s,n)=>s+Number(n),0);
 function snapshot(){
  const src=window.barnAlbumSource30();
  const {d}=src, racers=cast.map((name,i)=>{
   const pace=paceRecord26(name);
   return {previous:!!pace&&pace.rules36!==1,time:pace?.time||0,medal:pace?.bestMedal20||0,
    finished:!!d.claims['finish'+i]||!!pace?.time, ribbons:num(p.master>>(3*i),3)}
  });
  const stars=sideNames.map((_,i)=>has(p.gold,i)?8:d.stars[i]);
  const milestones=[
   ['Friends ready to race',num(p.open,4),4],
   ['Secret trails found',num(v.secrets,6),6],
   ['Best trail stars',sum(stars),48],
   ['Challenges with medals',won(),20],
   ['Mastery ribbons',num(p.master,12),12],
   ['Story pages unlocked',src.pages,34],
   ['Different Barnyard Race finishers',sum(racers.map(r=>r.finished)),4]
  ];
  return {...src,stars,racers,milestones,done:milestones.filter(([,x,n])=>x>=n).length}
 }
 function awards(s=snapshot()){
  const set=[];
  function entry(id,title,tip,value,total,pic,tier=1){
   value=Math.min(Number(value),total);
   set.push({id,title,tip,value,total,pic,tier,earned:value>=total})
  }
  const [runners,trails,stars,medals,mastered,book,finish]=s.milestones.map(row=>row[1]);
  entry('finish','First Paw Prints','Finish the Barnyard Race.',!!(v.wins||finish),1,'paw');
  entry('clean','Perfect Paws','Finish the Barnyard Race without a hit as Frog or Old Tortoise.',!!(p.clean||p.safe),1,'coin',2);
  entry('speed','Quick Feet','Finish as Blaze in under '+blazeGoal26+' seconds.',p.fast,1,'watch',3);
  ['Dog Gone Fast','Blazing Fast','Leap of Faith','Slow and Steady'].forEach((title,i)=>
   entry('gold'+i,title,'Win Barnyard Race Gold with '+runnerNames[i]+'.',s.racers[i].medal===3,1,i,3));
  entry('four','Four of a Kind','Finish the Barnyard Race with each friend.',finish,4,'ribbon',3);
  entry('aim','Right on Target','Make 25 precision jumps.',v.perfect,25,'carrot',2);

  entry('pads','Pond Hopper','Bounce on 15 lily pads.',v.pads,15,'pad');
  entry('seen','Around the Farm','Visit all 12 places on the race course.',num(v.seen,12),12,'maple',2);
  ['Hidden Treasure','Through the Trees','Up in the Rafters','A Gust of Gold','Into the Woods','Moonlight Explorer'].forEach((title,i)=>
   entry('trail'+i,title,'Take the '+sideNames[i].replace(/^The /,'')+' trail from '+names[gateZones[i]]+'.',has(v.secrets,i),1,'fork'+i,1));
  entry('secrets','No Stone Unturned','Find every secret trail in Adventure.',trails,6,'maple',2);
  entry('stars','Star Chaser','Collect eight stars on each secret trail in Adventure.',stars,48,'fork5',3);

  entry('team','The Whole Team','Unlock every racing friend.',runners,4,'baby');
  runnerNames.forEach((name,i)=>entry('master'+i,name+'’s Best','Earn all three mastery ribbons with '+name+'.',s.racers[i].ribbons,3,i,2));
  entry('master','Master of the Farm','Earn every runner’s mastery ribbons.',mastered,12,'ribbon',3);

  entry('champ','Barnyard Champion','Earn a medal in every challenge.',medals,20,'coin',2);
  entry('pure','Pure Gold','Earn Gold in all 20 challenges.',v.medals.filter(n=>n===3).length,20,'coin',3);
  entry('book','Bookworm','Unlock the whole storybook.',book,34,'book',2);
  entry('journey','One Step, Then Another','Finish the four Adventure chapters.',!!s.d.finished19,1,3,3);
  entry('legend','Barnyard Legend','Complete all seven goals on the Legend card.',s.done,s.milestones.length,'crown',3);
  return set
 }
 const picture=(src,cls='')=>'<img alt="" decoding="async" class="'+cls+'" src="'+src+'">';
 const marks={
  paw:'<g fill="#ffcd70"><ellipse cx="12" cy="28" rx="6" ry="8" transform="rotate(-28 12 28)"/><ellipse cx="52" cy="28" rx="6" ry="8" transform="rotate(28 52 28)"/><ellipse cx="24" cy="16" rx="6" ry="9"/><ellipse cx="40" cy="16" rx="6" ry="9"/><path d="M32 28C22 28 13 43 13 49Q14 58 24 55Q32 52 40 55Q50 58 51 49C51 43 42 28 32 28Z"/></g>',
  watch:'<g stroke="#ffdf7a" fill="none" stroke-width="5" stroke-linecap="round"><circle cx="32" cy="36" r="21"/><path d="M32 14V6M26 6H38M48 20L52 16M32 25V36L41 40"/></g>',
  crown:'<path fill="#ffcd50" stroke="#fff2a6" stroke-width="2" d="M12 46L7 18L22 30L32 10L42 30L57 18L52 46ZM13 51H51V55H13Z"/><path fill="#c54c31" d="M32 27L38 35L32 42L26 35Z"/>'
 };
 function seal(pic,tier,lit){
  const face=Number.isInteger(pic)?picture(avatar(cast[pic])):
   marks[pic]||pic.startsWith('fork')?'<svg viewBox="0 0 64 64" aria-hidden="true">'+(marks[pic]||forkEmblem29[Number(pic.slice(4))])+'</svg>':
   picture(pic==='book'?'story/00.webp':pic+'.webp');
  return '<span aria-hidden="true" class="sealA30 tierA30'+tier+(lit?' litA30':'')+'"><i>'+face+'</i></span>'
 }
 const meter=(value,total)=>'<span class="meterA30" aria-hidden="true"><i style="width:'+100*value/total+'%"></i></span>';
 const heading=(title,n,total)=>'<div class="barA30"><strong>'+title+'</strong><span>'+n+' / '+total+'</span></div>';
 function goal(label,value,total){
  return '<div class="goalA30">'+heading(label+(value===total?' ✓':''),value,total)+meter(value,total)+'</div>'
 }
 function awardsPage(s){
  const all=awards(s),complete=s.done===s.milestones.length;
  const banner='<details class="bannerA30"><summary><small>'+all.filter(a=>a.earned).length+' of '+all.length+' awards earned</small>'+
   '<strong>Barnyard Legend</strong><span>'+s.done+' of 7 '+(complete?'complete ✓':'complete')+' · <b>Goals</b></span></summary>'+
   '<div class="detailsA30">'+s.milestones.map(row=>goal(...row)).join('')+'</div></details>';
  const cert=complete?'<button class="certA30" id="albumCertificate30">Get my Legend certificate</button>':'';
  const group=(label,rows)=>heading(label,rows.filter(a=>a.earned).length,rows.length)+
   '<div class="awardsA30">'+rows.map(a=>'<article class="badgeA30 '+(a.earned?'earnedA30':'')+'">'+seal(a.pic,a.tier,a.earned)+
   '<div><strong>'+a.title+'</strong><small>'+a.tip+'</small><div class="statusA30">'+
   (a.earned?'✓ Earned':meter(a.value,a.total)+a.value+' / '+a.total)+'</div></div></article>').join('')+'</div>';
  return banner+cert+group('Race day',all.slice(0,9))+group('Exploring',all.slice(9,19))+
   group('Friends',all.slice(19,25))+group('Farm honors',all.slice(25))
 }
 function friendsPage(s,k){
  const r=s.racers[k],name=runnerNames[k],stat=s.d.stats[k]||{},[story,tip,favorite]=traits[k];
  const wear=s.wear(k),owned=window.FarmWardrobe15.forCharacter(k).filter(item=>s.owns(item));
  const art=wear?artPathRC('wardrobe16/'+wear.id+'-thumb.webp'):avatar(cast[k]);
  const block=(n,label)=>'<div><strong>'+n+'</strong><small>'+label+'</small></div>';
  return '<div class="pickA30">'+cast.map((id,j)=>'<button aria-pressed="'+(j===k)+'" aria-label="'+runnerNames[j]+'" data-friend="'+j+'">'+picture(avatar(id))+'</button>').join('')+'</div>'+
   '<div class="porchA30" style="background-image:url('+backgrounds[favorite]+'.webp)">'+picture(art)+
   '<div><small>'+(available(k)?'Racing friend':'Meet through Adventure')+'</small><strong>'+name+'</strong></div></div>'+
   '<div class="storyA30"><strong>'+story+'</strong><small>Favorite place · '+names[favorite]+'</small>'+
   '<div>'+skills[k]+' '+tip+'</div></div>'+
   '<div class="statsA30">'+block(r.time?preciseTime17(r.time):'—',r.previous?'Previous rules':'Best race')+block(r.medal?medals[r.medal]:'—','Best race medal')+
   block(stat.coins||0,'Best run coins')+block(stat.chain||0,'Paw streak')+block(stat.clean||0,'Clean sections')+block(owned.length,'Outfits')+'</div>'+
   heading('Mastery ribbons',r.ribbons,3)+mastery(k).map(([label,value,total],i)=>goal(label,has(p.master,k*3+i)?total:Math.min(total,value),total)).join('')+
   (owned.length?'<div class="storyA30"><strong>Wardrobe</strong><div>'+owned.map(item=>item.name+(item===wear?' ✓':'')).join(' · ')+'</div></div>':'')
 }
 function placesPage(){
  return heading('Places visited',num(v.seen,12),12)+'<div class="platesA30">'+mainRoute.map((id,index)=>{
   const found=has(v.seen,id),gate=gateZones.indexOf(id);
   return '<article><div class="vistaA30">'+picture(backgrounds[id]+'.webp')+'<b>'+(index+1)+' · '+names[id]+'</b></div>'+
    '<div class="captionA30"><em>'+(found?'✓ Visited':'To explore')+'</em> '+places[id][0]+'<small>'+places[id][1]+'</small>'+
    (gate>=0?'<button data-trail="'+gate+'">Fork · '+sideNames[gate]+' ›</button>':'')+'</div></article>'
  }).join('')+'</div>'
 }
 function trailsPage(s){
  return heading('Adventure stars',sum(s.stars),48)+'<div class="platesA30">'+sideNames.map((name,i)=>{
   const seen=has(v.secrets,i),n=s.stars[i],gold=n===8;
   const stamps=Array.from({length:8},(_,k)=>'<i class="'+(k<n?'wonA30':'')+'">★</i>').join('');
   return '<article id="leaf30-'+i+'" class="trailA30 '+(gold?'goldA30':'')+'">'+
    '<div class="vistaA30">'+picture(forkLook29[i][3]+'.webp')+'<b>'+name+'</b></div>'+
    '<div class="captionA30">'+seal('fork'+i,gold?3:1,seen)+
    '<em>'+(gold?'Gold keepsake':seen?'✓ Found':'Look in '+names[gateZones[i]])+'</em>'+
    '<div class="skyA30"><span aria-hidden="true">'+stamps+'</span> '+n+' / 8</div>'+lines[i]+'<small>'+tasks[i]+'</small>'+
    (seen?'<small>From '+names[gateZones[i]]+'</small>':'')+'</div></article>'
  }).join('')+'</div>'
 }
 function open(tab='awards'){
  if(typeof window.barnAlbumSource30!=='function')return;
  const tabs={awards:'Awards',friends:'Friends',places:'Places',trails:'Trails',story:'Story'};
  let section=Object.hasOwn(tabs,tab)?tab:'awards',k=Math.max(0,cast.indexOf(profile.runner));
  page('Farm Scrapbook','<div id="album30">'+
   '<nav aria-label="Scrapbook">'+Object.entries(tabs).map(([key,name])=>'<button data-tab="'+key+'">'+name+'</button>').join('')+'</nav>'+
   '<div id="albumPages30" role="region" tabindex="0"></div></div>');
  const root=$('album30'),content=$('albumPages30');
  function update(anchor){
   const s=snapshot();
   for(const b of root.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===section));
   content.setAttribute('aria-label',tabs[section]);
   content.innerHTML=section==='story'?window.story31.gallery():section==='friends'?friendsPage(s,k):section==='places'?placesPage():section==='trails'?trailsPage(s):awardsPage(s);
   content.scrollTop=0;
   if(anchor){
    const target=$('leaf30-'+anchor);
    content.scrollTop=target.getBoundingClientRect().top-content.getBoundingClientRect().top;
    target.tabIndex=-1;target.focus({preventScroll:true})
   }
  }
  root.onclick=e=>{
   const btn=e.target.closest('button');
   if(!btn)return;
   click();
   const {tab,friend,trail}=btn.dataset;
   if(btn.dataset.film)window.story31.film(Number(btn.dataset.film));
   else if(btn.dataset.learn)window.story31.study(btn.dataset.learn);
   else if(tab){section=tab;update()}
   else if(friend){k=Number(friend);update();content.querySelector('[data-friend="'+k+'"]').focus({preventScroll:true})}
   else if(trail){section='trails';update(trail)}
   else if(btn.id==='albumCertificate30')window.barn30.certificate()
  };
  update()
 }
 window.album30=Object.freeze({open,awards:()=>awards(),legend:()=>{const s=snapshot();return s.done===s.milestones.length}})
})();
