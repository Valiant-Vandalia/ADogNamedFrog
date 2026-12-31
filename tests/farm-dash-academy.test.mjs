import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, existsSync } from 'node:fs';

const asset = file => new URL('../farm-dash/' + file, import.meta.url);
const read = file => readFileSync(asset(file), 'utf8');
function block(source, from, to) {
  const begin = source.indexOf(from), end = source.indexOf(to, begin + 1);
  assert(begin >= 0 && end > begin, 'Missing course code for ' + from);
  return source.slice(begin, end);
}
const script = read('academy31.js'), game = read('game.js');
const world = vm.createContext({window:{}});
// Use the live course table and both judges. No DOM, storage, timers or media
// are available in this harness, including during the initial script load.
vm.runInContext([
  block(game, 'const RACE_PACE26', 'const cast='),
  block(game, 'const names=', 'const medals='),
  block(read('v6.js'), 'const extraTrials=', 'for(const trial of trials)'),
  block(game, 'const thresholds=', 'function challengeNotes24'),
  script.replace('return Object.freeze({school,', 'return Object.freeze({lessons,subject,clips,diagram,coaching,school,'),
  'globalThis.course = {trials,sideNames,thresholds,trialRank20,challengeSkill24,raceRank};',
].join('\n'), world);
const {lessons,subject,clips,diagram,coaching} = world.window.academy31;
const {trials,sideNames,thresholds,trialRank20,challengeSkill24,raceRank} = world.course;

test('Racing School covers the farm, every ability and all six trails without rewards or writes', () => {
  assert.equal(Object.keys(lessons).length,30);
  assert.doesNotMatch(script, /localStorage|sessionStorage|Math\.random|(?<!\.)\bsave\(|\brecords\b|\bstartGame\(/);
  sideNames.forEach((name, i) => assert.equal(lessons['trail-'+i][0],name));
  for(let i=0;i<4;i++)assert(lessons['runner-'+i]);
  for(const [id,[title,tip,art,bg]] of Object.entries(lessons)){
    assert(title && tip && existsSync(asset(bg+'.webp')),id);
    assert(art.startsWith('@') || existsSync(asset(art+'.webp')),id);
    const d = diagram(id);
    assert(d.steps.length && d.steps.length===d.marks.length,id);
    assert(d.marks.every((v,i) => v > (d.marks[i-1] || 0) && v < 1),id);
    let previous = 0;
    for(let j=0;j<=500;j++){
      const height = d.lift(j/500);
      assert(height >= 0 && height <= 166 && Math.abs(height-previous)<6,id+' at '+j);
      previous = height;
    }
  }
});

test('Every filmed route has a matching title and valid chapter points', () => {
  assert.equal(Object.keys(clips).length,30);
  for(const [kind,labels] of [['trial',trials.map(r=>r[0])],['cup',Array(4).fill('Barnyard Race')],['trail',sideNames]]){
    labels.forEach((label,i)=>{
      const id=kind+'-'+i, clip=clips[id];
      assert(existsSync(asset((kind==='trail'?'academy31/':'academy31/g38/')+id+'.mp4')),id+' missing footage');
      assert.equal(clip.title,label,id);
      assert(clip.cue>=0 && clip.cue<clip.duration,id);
      assert(clip.cues.length && clip.result,id);
      for(const chapter of clip.cues)assert(chapter.time>=0 && chapter.time<clip.duration && chapter.label && chapter.kind,id);
    });
  }
});

test('All twenty Gold rules select a real lesson and chapter for each missed skill', () => {
  assert.equal(trials.length,20);
  const field={precision:'perfect24',rails:'rails20',arcs:'arcs9',highArcs:'highArcs25',carrots:'carrots'};
  for (const [i,trial] of trials.entries()) {
    const rule=trial[5], {key,need}=challengeSkill24(rule);
    const pass={done:true,played23:true,m:trial[3],clean:10,lights:9,babies:10,clears20:5,pads:12,pondClears20:8,
      leafCount:9,carrots:8,starCount:10,hp:3,hits:0,coins:rule.gold,inputs20:rule.jumps,[field[key]]:need};
    assert.equal(trialRank20(i,pass),3,'Expected Gold for '+trial[0]);
    for (const delta of [{[field[key]]:need-1},{coins:rule.gold-1},{inputs20:rule.jumps+1},{done:false},{hits:1}]){
      const run=Object.freeze({...pass,...delta}),rank=trialRank20(i,run);
      assert(rank<3,trial[0]);
      const [cue,topic,line]=coaching('trial',i,run,rank);
      assert(lessons[topic] && lessons[subject[i]] && line,trial[0]);
      if(field[key] in delta)assert(clips['trial-'+i].cues.some(c=>c.kind===cue),trial[0]+' missing '+cue);
    }
  }
});

test('Cup coaching respects the actual strict time and precision thresholds for each runner',()=>{
  Object.entries(thresholds).forEach(([runner,[time]],i)=>{
    const run={runner,time,perfect9:14};
    assert.equal(raceRank(runner,time,14),2);
    assert.equal(raceRank(runner,time-.01,14),3);
    assert.match(coaching('cup',i,run,2)[2],/0\.01 seconds/);
    assert.equal(coaching('cup',i,{...run,perfect9:13},2)[0],'precision');
    assert.equal(coaching('cup',i,{...run,retries:1},2)[1],'damage');
  });
});

test('Barnyard chapters match the encoded film lengths and the race judge',()=>{
  for(const [i,runner] of Object.keys(thresholds).entries()){
    const id='cup-'+i,clip=clips[id],data=readFileSync(asset('academy31/g38/'+id+'.mp4'));
    // Check the ISO movie header in the actual published file, in seconds.
    const header=data.indexOf('mvhd');
    assert.ok(header>0 && header<data.indexOf('mdat'),id);
    const version=data[header+4];
    assert.ok(version===0 || version===1);
    const offset=header+(version===1?24:16),scale=data.readUInt32BE(offset);
    const ticks=version===1?Number(data.readBigUInt64BE(offset+4)):data.readUInt32BE(offset+4);
    assert.ok(Math.abs(ticks/scale-clip.duration)<.02,id+' caption duration');
    const result=/^Gold · ([\d.]+) s · (\d+) precise$/.exec(clip.result);
    assert.ok(result,id);
    assert.equal(raceRank(runner,+result[1],+result[2]),3,id);
    assert.equal(clip.cues.map(c=>c.kind).sort().join(','),'finish,pad,power,precision,rail');
    assert.ok(clip.cues.every(c=>c.time<+result[1]));
  }
});
