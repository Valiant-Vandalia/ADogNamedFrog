'use strict';
// All progress comes from the active farm. Looking at a chapter, a lesson
// or a film never grants a medal, advances a chapter or claims a reward.
window.story31=(()=>{
 const scenes=[
  ['The Challenge',222,'Blaze has a question. Frog has butterflies.','Blaze challenges Frog to a race',''],
  ['A Bunny’s Secret',206,'Did Blaze ever get butterflies, too?','Blaze joins the starting line','Meet Blaze'],
  ['Beyond the Pond',114,'Green Frog grins. What did Frog run right past?','A new friend by the lilies','Meet Green Frog'],
  ['One Step',220,'Old Tortoise shares a secret for a very long road.','Old Tortoise takes the trail','Meet Old Tortoise'],
  ['The Finish Ribbon',204,'Old Tortoise hears a mighty cheer. Who could it be?','Four friends, one ribbon','Finish the last chapter']
 ];
 const chapters=['The Fastest Bunny Around','A Friend Among the Lilies','Slow and Steady','One Step, Then Another'];
 const earned=()=>[true,!!(p.open&2),!!(p.open&4),!!(p.open&8),!!window.barnAlbumSource30().d.finished19];
 const current=()=>{const flags=earned();return flags.lastIndexOf(true)};
 const el=(name,cls,text)=>{
  const n=document.createElement(name);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n
 };
 const button=(cls,text,fn)=>{
  const n=el('button',cls,text);n.type='button';n.onclick=fn;return n
 };
 let session=null;
 // One accessible, modal host for story and coaching. Close synchronously
 // before re-entering an existing course action. A native Escape follows
 // the same cleanup path as the visible close control.
 function close(){
  const s=session;if(!s)return;
  session=null;
  const {box,trigger,after}=s;
  for(const video of box.querySelectorAll('video')){
   video.pause();video.removeAttribute('src');video.replaceChildren();video.load()
  }
  if(box.open)box.close();
  box.remove();
  if(trigger?.isConnected&&!trigger.closest('[hidden],[inert]'))trigger.focus?.({preventScroll:true});
  try{after?.()}finally{if(!session)window.storyAudio31?.(false)}
 }
 function open(label,after){
  close();
  const box=el('dialog'),bar=el('header'),name=el('strong',null,label);
  box.id='storyDialog31';bar.id='dialogHead31';name.id='dialogTitle31';
  box.setAttribute('aria-labelledby',name.id);
  const leave=button('','Close',close);leave.id='close31';
  bar.append(name,leave);box.append(bar);
  const trigger=document.activeElement;
  box.oncancel=e=>{e.preventDefault();if(session?.box===box)close()};
  box.onclose=()=>{if(session?.box===box)close()};
  document.body.append(box);session={box,trigger,after};
  window.storyAudio31?.(true);
  try{box.showModal()}catch(error){close();throw error}
  return box
 }
 function pauseMedia(){
  session?.box.querySelectorAll('video').forEach(movie=>movie.pause())
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseMedia()});
 window.addEventListener('pagehide',pauseMedia);
 function film(n){
  if(!Number.isInteger(n)||!earned()[n-1]||document.hidden)return;
  const [title,card,summary]=scenes[n-1];
  let slow;
  const box=open(title,()=>clearTimeout(slow));
  box.className='cinema31';
  const stage=el('div','cinemaStage31'),video=el('video'),captions=el('track');
  const status=el('p','cinemaStatus31','Opening the film…');
  status.setAttribute('role','status');
  const fallback=el('div','cinemaError31');
  fallback.hidden=true;
  const img=el('img');img.alt='';img.src='cards/'+card+'.webp';
  const words=el('div');words.append(el('b',null,title),el('p',null,summary));
  words.append(button('againFilm31','Try again',()=>film(n)));fallback.append(img,words);
  video.id='storyFilm31';video.playsInline=true;video.controls=true;
  video.setAttribute('aria-label',title);video.disablePictureInPicture=true;
  video.muted=!!muted||!window.barnAlbumSource30().d.narr;
  video.volume=Math.max(0,Math.min(1,(window.barnAlbumSource30().d.narr??95)/100));
  captions.kind='captions';captions.srclang='en';captions.label='English';captions.default=true;
  captions.src='cinema31/'+n+'.vtt';
  video.append(captions);
  // Native text tracks also follow the movie to iOS full screen.
  captions.track.mode='showing';
  const end=button('continueFilm31','Continue',close);end.hidden=true;
  const skip=box.querySelector('#close31');skip.textContent='Skip';
  const hide=()=>{clearTimeout(slow);status.hidden=true};
  slow=setTimeout(()=>{
   if(box.open&&!video.error&&!status.hidden)status.textContent='Still loading. You can watch later from Story in your Scrapbook.'
  },6000);
  video.onplaying=()=>{hide();end.hidden=true;skip.textContent='Skip'};
  video.oncanplay=hide;
  video.onended=()=>{
   if(!box.open)return;
   hide();skip.textContent='Close';end.hidden=false;end.focus({preventScroll:true})
  };
  video.onerror=()=>{
   if(!box.open)return;
   clearTimeout(slow);status.textContent='The film couldn’t load.';status.hidden=false;
   skip.textContent='Close';end.hidden=true;fallback.hidden=false;video.hidden=true
  };
  stage.append(video,status,fallback,end);box.append(stage);
  video.src='cinema31/'+n+'.mp4';
  video.play().catch(()=>{
   if(box.open&&!video.error){hide();skip.textContent='Close'}
  })
 }
 function hero(n){
  const [title,card]=scenes[n-1];
  return '<button type="button" id="watchStory31" class="sceneCard31"><img alt="" src="cards/'+card+'.webp"><span><small>Watch scene '+n+' of 5</small><strong>'+title+'</strong></span><i aria-hidden="true"></i></button>'
 }
 function gallery(){
  const flags=earned(),i=current();
  const reel=scenes.map(([title,card,summary,,requirement],j)=>{
   const content='<span><small>'+(j+1)+' · '+(flags[j]?'Watch scene':requirement)+'</small><b>'+title+'</b>'+
    (flags[j]?'<em>'+summary+'</em>':'')+'</span>';
   if(!flags[j])return '<div class="locked31"><i aria-hidden="true">'+(j+1)+'</i>'+content+'</div>';
   return '<button type="button" class="sceneCard31" data-film="'+(j+1)+'"><img src="cards/'+card+'.webp" alt="">'+content+'<i aria-hidden="true"></i></button>'
  }).join('');
  return '<section class="shelf31"><div class="storyRibbon31"><small>Our Story · '+flags.filter(Boolean).length+' of 5 scenes</small><strong>'+
   (i===4?'Adventure complete':chapters[i])+'</strong></div>'+links(false)+reel+'</section>'
 }
 function links(withStory=true){
  return '<div class="study31">'+
   (withStory?'<button type="button" data-learn="story">Our story</button>':'')+
   '<button type="button" data-learn="school">Racing School</button>'+
   '<button type="button" data-learn="films">Gold runs</button></div>'
 }
 function study(key){
  if(key==='story')return window.album30.open('story');
  if(key==='films')return window.academy31.school('films');
  window.academy31.school()
 }
 function teachMenu(node){
  const row=el('div');
  row.innerHTML=links();
  for(const b of row.querySelectorAll('[data-learn]'))b.onclick=()=>study(b.dataset.learn);
  node.before(row.firstChild)
 }
 function chapterLink(n){
  const [title,,line]=scenes[n-1];
  return '<button id="watchChapter31" type="button"><strong>Watch '+title+' ›</strong><span>'+line+'</span></button>'
 }
 function chapterNews(){
  const i=current();
  return '<button id="newsStory31" type="button"><small>Our story · Scene '+(i+1)+'</small><strong>'+scenes[i][3]+' ›</strong></button>'
 }
 // Offer the mechanics at actual scene entry, on the existing curtain,
 // before any playable tick on the new track. Rehearsals and repeat visits
 // are immediate. Do not use pause(), which writes a checkpoint.
 const shown=new WeakSet();
 function teachTrail(){
  const transition=g.transition;
  if(!transition||transition.out||transition.swapped||transition.t<.18||
     shown.has(transition)||rehearsal28||v.secrets&(1<<transition.id)||
     !window.academy31?.teach||session||document.hidden)return false;
  shown.add(transition);
  const run=g;
  sleepGameRC();clearJump23();
  const resume=()=>{
   if(g!==run||state!=='run'||document.hidden)return;
   canvas.focus({preventScroll:true});wakeGame11()
  };
  try{window.academy31.teach('trail-'+transition.id,resume)}
  catch(error){if(session)close();resume();console.error('Trail lesson unavailable',error)}
  return true
 }
 return Object.freeze({get active(){return !!session},open,close,film,hero,gallery,chapterLink,chapterNews,study,teachMenu,teachTrail})
})();
