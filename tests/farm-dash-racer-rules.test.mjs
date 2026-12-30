import test from 'node:test';
import assert from 'node:assert/strict';
import {rig,runners} from '../tools/check-racers.mjs';

test('Equal pace, double jumps, pad height, slip, precision boost, health and recovery',()=>{
 for(const mode of ['run','trial','cup'])for(const assisted of [true,false]){
  const rows=runners.map(name=>{
   const w=rig(name),{g}=w;
   w.mode=mode;g.assisted=assisted;g.items=[];
   const speeds=[];
   for(const m of [0,80,152,235,900,1190]){
    g.chapter=Math.floor(m/100);g.m=m;g.scroll=m*32;
    for(const [slip,flow] of [[0,0],[1,0],[0,1]]){
     g.slip=slip;g.flow17=flow;
     w.updateMotion(.01);speeds.push(g.velocity)
    }
   }
   w.jump();const j=g.v;w.jump();const jj=g.v;
   g.jumps=g.v=0;w.events({kind:'pad'},0);
   const pad=g.v;
   w.hit(0);return {speeds,j,jj,pad,hp:g.hp,hit:g.hit}
  });
  for(const row of rows)assert.deepEqual(row,rows[0]);
  assert.equal(rows[0].jj,635);assert.equal(rows[0].pad,940)
 }
});
test('Only Frog leaps, only Blaze accelerates, only Green Frog reaches, only Tortoise blocks',()=>{
 for(const [i,name] of runners.entries()){
  const w=rig(name),{g}=w;
  g.charge=11;w.power();assert.equal(g.dashes,0);
  w.charge(1);w.power();w.power();assert.equal(g.dashes,1);assert.equal(g.charge,0);
  assert.equal(g.v,i===0?910:0);
  w.updateMotion(.01);
  assert.equal(g.velocity,i===1?g.speed*1.20:g.speed);
  const high={kind:'coin',x:220,y:265};w.events(high,220);
  assert.equal(!!high.dead,i===2,name+' distant pickup');
  const vertical={kind:'coin',x:0,y:290};w.events(vertical,0);
  assert.equal(!!vertical.dead,false,name+' vertical magnet');
  const cue=w.FrogTrail14.cue({...g,items:[{kind:'hay',x:g.scroll+167,w:95}]},{mode:'cup'});
  assert.equal(cue.action==='Protected',i===3);
  w.events({kind:'hay',w:95,h:88,x:0},0);
  assert.equal(g.hp,i===3?3:2);assert.equal(w.earnedStats.blocks,i===3?1:0)
 }
});
test('A charged leap cancels buffered input and never becomes a dash',()=>{
 const w=rig('Frog'),{g}=w;
 w.jump();w.jump();Object.assign(g,{charge:12,buffer:.13,shortHop:true,shortBuffer23:650,y:124});
 w.power();assert.equal(g.jumps,3);assert.equal(g.v,910);
 assert.equal(g.boost,0);assert.equal(g.buffer,0);assert.equal(g.shortHop,false);
 assert.equal(g.shortBuffer23,false);assert.equal(g.super,true)
});
test('A wide bale, its trailing edge alone and a falling bale give one block each',()=>{
 const w=rig('Tortoise'),{g}=w;
 g.charge=12;w.power();
 const a={kind:'log',x:0,w:78,h:62,pair:true},b={...a,pair:false,tail:true,x:78};
 g.items=[a,b];w.events(a,0);assert(b.dead);
 assert.equal(w.earnedStats.blocks,1);
 w.events({...b,dead:false,x:200},0);assert.equal(w.earnedStats.blocks,2);
 const fall={kind:'apple',x:0,w:65,h:60,y:52};
 w.events(fall,0);assert.equal(w.earnedStats.blocks,3);
 g.items=[];g.boost=.001;w.step(.01);assert.equal(g.hit,0);w.hit(0);assert.equal(g.hp,2)
});
test('All four respect countdown, paused state, locked powers and trail banking',()=>{
 for(const name of runners){
  const w=rig(name),{g}=w;g.charge=12;
  g.wait=1;w.power();g.wait=0;
  w.state='paused';w.power();w.state='run';
  g.challenge24={powers:false};w.power();g.challenge24=null;
  g.transition={};w.power();g.transition=null;
  for(let i=0;i<6;i++){g.side=i;w.power()}
  assert.equal(g.dashes,0);assert.equal(g.charge,12)
 }
});
