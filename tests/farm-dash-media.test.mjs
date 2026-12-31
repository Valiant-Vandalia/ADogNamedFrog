import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { farmDashChecks } from '../scripts/book-contract.mjs';
const read = name => readFileSync(new URL('../' + name, import.meta.url));
const inventory = JSON.parse(read('site-files.json'));
const shots = [20,12,14,20,24];
const films = shots.flatMap((_, n) => ['vtt','mp4'].map(ext => 'cinema31/'+(n+1)+'.'+ext));
for (const [kind, count] of [['trial',20],['cup',4],['trail',6]])
  for (let n=0; n<count; n++) films.push('academy31/'+kind+'-'+n+'.mp4');

// Retain the old URLs for existing tabs. Only these 24 additional runs are public.
for (const [kind,count] of [['trial',20],['cup',4]])
  for (let n=0; n<count; n++) films.push('academy31/g38/'+kind+'-'+n+'.mp4');

test('the complete film library is declared and extra footage and source files are rejected', () => {
  assert.deepEqual(inventory.filter(s => /^farm-dash\/(academy31|cinema31)\//.test(s)).sort(),
    films.map(s => 'farm-dash/'+s).sort());
  for (const extra of ['cinema31/0.mp4','cinema31/6.vtt','academy31/trial-20.mp4',
    'academy31/trial-01.mp4','academy31/cup-4.mp4','academy31/trail-6.mp4',
    'academy31/g38/trial-20.mp4','academy31/g38/trail-1.mp4','academy31/g38/cup-4.mp4',
    'academy31/g38/trial-01.mp4','academy31/g39/cup-1.mp4','academy31/../trial-1.mp4','cinema31/1.jpg','cinema31/source.pdf','story/5.mp3']) {
    assert.equal(farmDashChecks([...inventory,'farm-dash/'+extra])['runtime-and-media-only'],false,extra);
  }
});

test('movie metadata precedes the first media fragment and the chapter subtitles fit each film', () => {
  for (const name of films) {
    const data = read('farm-dash/'+name);
    if (name.endsWith('.mp4')) {
      assert.ok(data.length>30000 && data.toString('ascii',4,8)==='ftyp',name);
      assert.ok(data.indexOf('moov')>0 && data.indexOf('moov')<data.indexOf('mdat'),name);
    } else {
      const time = s => Number(s.split(' ')[0].split(':')[2]);
      const [intro,...lines] = data.toString().trim().split(/\n\n/);
      assert.equal(intro,'WEBVTT');
      assert.ok(lines.length>=3);
      let next=0;
      for(const cue of lines) {
        const [interval,...words]=cue.split('\n');
        const [start,end]=interval.split(' --> ').map(time);
        assert.ok(words.join('').length>0 && start>=next && end>start && end<=shots[Number(name[9])-1],name);
        next=end;
      }
    }
  }
});
