import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../farm-dash/adventure31.js', import.meta.url), 'utf8');
function fixture() {
  let starts = 0, stops = 0;
  const topics = [];
  const d = {};
  const farm = vm.createContext({
    p: {open:1}, v: {secrets:0}, g: {}, rehearsal28:null, state:'run',
    sleepGameRC: () => stops++,
    wakeGame11: () => starts++,
    clearJump23() {},
    canvas: {focus() {}},
    document: {hidden:false, addEventListener() {}},
    window: {
      addEventListener() {},
      barnAlbumSource30: () => ({d}),
      academy31: {teach(topic, done) {topics.push(topic);done()}}
    }
  });
  // No element creation, timers, storage, race or reward functions available.
  // A locked movie request must return before interacting with any of them.
  vm.runInContext(source, farm);
  return {farm, d, story:farm.window.story31, topics, clocks:() => [stops,starts]};
}

test('The gallery follows the active farm and loading a completed farm never starts a film', () => {
  const {farm, d, story} = fixture();
  for (const [open,finished,n] of [[1,false,1],[3,false,2],[7,false,3],[15,false,4],[15,true,5],[1,false,1]]) {
    farm.p = Object.freeze({open});
    d.finished19 = finished;
    const page = story.gallery();
    assert.deepEqual([...page.matchAll(/data-film="(\d)"/g)].map(m=>Number(m[1])),
      Array.from({length:n},(_,i)=>i+1));
    assert.equal(page.match(/class="locked31"/g)?.length || 0,5-n);
    assert.match(story.chapterNews(),new RegExp('Scene '+n+'<'));
    assert.doesNotMatch(page,/\.(mp4|vtt)/);
    for (let i = n+1; i <= 5; i++) story.film(i);
    for (const bad of [0,-1,1.5,NaN,6,'1']) story.film(bad);
    assert.equal(story.active,false);
  }
});

test('An incoming Adventure trail can teach once, before the swap, without rewarding discovery', () => {
  const {farm, story, topics, clocks} = fixture();
  for (let id=0; id<6; id++) {
    const incoming = {id, out:false,t:.17,swapped:false};
    farm.g.transition = incoming;
    farm.v = Object.freeze({secrets:0});
    assert.equal(story.teachTrail(),false);
    incoming.t = .2;
    farm.rehearsal28 = {id};
    assert.equal(story.teachTrail(),false);
    farm.rehearsal28 = null;
    farm.v = Object.freeze({secrets:1<<id});
    assert.equal(story.teachTrail(),false);
    farm.v = Object.freeze({secrets:0});
    assert.equal(story.teachTrail(),true);
    assert.equal(story.teachTrail(),false);
    farm.g.transition = {...incoming,out:true};
    assert.equal(story.teachTrail(),false);
    farm.g.transition = {...incoming,swapped:true};
    assert.equal(story.teachTrail(),false);
    assert.deepEqual(clocks(),[id+1,id+1]);
    assert.equal(topics[id],'trail-'+id);
  }
});
