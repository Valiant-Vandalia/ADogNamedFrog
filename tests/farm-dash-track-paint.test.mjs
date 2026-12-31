import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const game=readFileSync(new URL('../farm-dash/game.js',import.meta.url),'utf8');
function section(start,end){
 const i=game.indexOf(start),j=game.indexOf(end,i+start.length);
 assert(i>=0&&j>i,start);
 return game.slice(i,j)
}
const paint=new vm.Script([
 section('function shadow(','function picture('),
 section('function baleTwine37(','const sectionInk29='),
 section('function touchdown37(','const secretPainting27=')
].join('\n'));
function render(name,options={},reduced=false){
 const ops=[],stack=[];
 const ctx=new Proxy({globalAlpha:1},{
  get(o,k){
   if(k in o)return o[k];
   if(k==='save')return ()=>stack.push({...o});
   if(k==='restore')return ()=>{
    assert(stack.length);
    for(const key in o)delete o[key];
    Object.assign(o,stack.pop())
   };
   if(k==='createRadialGradient')return ()=>({addColorStop(){}});
   return (...args)=>{
    assert(args.every(v=>typeof v!=='number'||Number.isFinite(v)),k);
    assert(o.globalAlpha>=0&&o.globalAlpha<=1);
    ops.push([k,...args])
   }
  }
 });
 const s=vm.createContext({
  ctx,ground:510,px:132,state:'run',reduced,art:{rail:'rail',post:'post'},
  hasArt23:()=>true,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  Math:Object.create(Math,{random:{value(){assert.fail('paint used random')}}}),
  g:Object.freeze({time:5,velocity:510,y:0,v:0,jumps:0,zone:0,...options})
 });
 paint.runInContext(s);
 if(name==='rail')s.ornament(Object.freeze({kind:'rail',w:415,h:116}),211);
 else if(name==='water')s.waterLip37(240,460,190,50);
 else s[name]();
 assert.equal(stack.length,0);assert.deepEqual(ctx,{globalAlpha:1});
 return ops
}
test('A rafter casts a contact shadow only with the runner on top',()=>{
 const supported=render('rail',{y:116,land:.07});
 const airborne=render('rail',{y:116,jumps:1});
 assert(supported.some(([key])=>key==='clip'));
 assert(!airborne.some(([key])=>key==='clip'));
 assert.deepEqual(airborne,render('rail'))
});
test('Touchdowns spread at foot level for 220 ms and respect reduced motion',()=>{
 const contact={land8:4.94};
 assert(render('touchdown37',contact).some(([k])=>k==='quadraticCurveTo'));
 assert(render('touchdown37',{...contact,zone:2}).some(([k])=>k==='ellipse'));
 for(const option of [{time:5.17},{time:4.87},{y:10},{wait:1},{transition:{}}]){
  assert.deepEqual(render('touchdown37',{...contact,...option}),[])
 }
 assert.deepEqual(render('touchdown37',contact,true),[]);
 assert.deepEqual(render('water',{time:7},true),render('water',{time:8},true))
});
test('Frog Leap trails behind the player and Shell Guard retains a steady reduced-motion rim',()=>{
 const launch={super:true,launchY20:116,y:116,v:910};
 assert.deepEqual(render('leapWake37',launch),[]);
 const peak={...launch,y:353,v:0};
 assert.deepEqual(render('leapWake37',peak,true),[]);
 const rising=render('leapWake37',{...peak,v:500});
 assert(rising.some(([k,x])=>k==='translate'&&x<132));
 assert.notDeepEqual(rising,render('leapWake37',{...peak,v:-500}));
 const guard=(boost,quiet)=>render('shellGuard37',{boost,duration:6},quiet);
 assert.notDeepEqual(guard(1,false),guard(5,false));
 assert.deepEqual(guard(1,true),guard(5,true))
});
