import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { farmDashChecks } from '../scripts/book-contract.mjs';

const read = file => readFile(new URL('../' + file, import.meta.url));
const source = async file => (await read('farm-dash/' + file)).toString();
const [game, v7, html, sw, manifest, inventory] = await Promise.all([
  source('game.js'), source('v7.js'), source('index.html'), source('sw.js'),
  source('manifest.webmanifest').then(JSON.parse), read('site-files.json').then(JSON.parse)
]);

test('standalone launch stays in game scope with both actual icon sizes', async () => {
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.icons.length, 2);
  for (const size of [192, 512]) {
    const item = manifest.icons.find(icon => icon.sizes === size + 'x' + size);
    assert.equal(item.type, 'image/png');
    const png = await read('farm-dash/' + item.src);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size]);
  }
});

test('worker and HTML identity agree, runtime URLs match and private entries are rejected', () => {
  const name = html.match(/name="farm-cache" content="(frog-dash-build-[a-f0-9]{16})"/)[1];
  assert.ok(sw.includes("const key='" + name + "'"));
  const known = JSON.parse(sw.match(/const known=(\[.*\]);/)[1]);
  assert.equal(new Set(known).size, known.length);
  const expected = inventory.filter(f => f.startsWith('farm-dash/') && !f.startsWith('farm-dash/story/')
    && !['farm-dash/sw.js', 'farm-dash/OFL.txt'].includes(f)).map(f => './' + f.slice(10));
  assert.deepEqual(known.map(k => k.split('?')[0]).sort(), expected.sort());
  for (const k of known.filter(s => /\.(css|js|webmanifest)\?/.test(s))) {
    assert.ok(html.includes('"' + k.slice(2) + '"'), k);
  }
  for (const invalid of ['story/05.webp', 'story/34.mp3', 'story/movie.mp4', 'backup.json', '../dump.webp']) {
    assert.ok(!Object.values(farmDashChecks([...inventory, 'farm-dash/' + invalid])).every(Boolean));
  }
});

// Evaluate the production queue in isolation. Fake decodes are resolved manually,
// so the test can observe concurrency, priority, entry identity and failed retries.
function assets() {
  const jobs = [];
  class Image {complete=false;naturalWidth=0}
  const code = game.slice(game.indexOf('function artPathRC'), game.indexOf('let W,H,ground')) +
    v7.slice(v7.indexOf('const pieceNames11='),v7.indexOf('const dogPivots=')) +
    v7.slice(v7.indexOf('function runnerReady23('),v7.indexOf('function paintFace23('));
  const api = runInNewContext(code + `
    decodeImage11 = (url,im) => new Promise((resolve,reject) => jobs.push({url,im,resolve,reject}));
    ({loadImage11,imageEntry11,coursePlan11,runnerFiles11,loadRunner11,runnerReady23,active:()=>activeImages11})
  `, {jobs, Image, URL, document:{baseURI:'https://example.invalid/farm-dash/'}});
  return {...api, jobs};
}
test('Green Frog and Tortoise load just their active painting and one fitted overlay', async () => {
  for (const [k, plate, id] of [[2,'spring.webp','pond-01'], [3,'tortoise.webp','tortoise-01']]) {
    const {runnerFiles11,loadRunner11,runnerReady23,jobs} = assets();
    const outfit = 'wardrobe16/' + id + '-0.webp';
    assert.deepEqual([...runnerFiles11(k,null)], [plate]);
    assert.deepEqual([...runnerFiles11(k,{id})], [plate,outfit]);
    assert.ok(inventory.includes('farm-dash/' + outfit));
    const request = loadRunner11(k,{id});
    assert.equal(jobs.length,2);
    assert.equal(runnerReady23(k),false);
    jobs[0].reject(new Error('missing plate'));
    jobs[1].resolve(jobs[1].im);
    await assert.rejects(request,/missing plate/);
    assert.equal(runnerReady23(k),false);
    const retry = loadRunner11(k,{id});
    assert.equal(jobs.length,3);
    assert.ok(jobs[2].url.endsWith('/' + plate));
    jobs[2].resolve(Object.assign(jobs[2].im,{complete:true,naturalWidth:400}));
    await retry;
    assert.equal(runnerReady23(k),true);
  }
});
test('Practice requests the short course with optional rooster, longer routes include the other zones', () => {
  const {coursePlan11} = assets();
  const short = coursePlan11(true), long = coursePlan11(false);
  assert.deepEqual([...short.required].sort(), ['coin.webp','hay.webp','road.webp','track.webp']);
  assert.deepEqual([...short.optional], ['rooster.webp']);
  assert.ok(long.required.includes('moon.webp') && long.required.includes('pond.webp'));
  assert.ok(long.optional.includes('tortoise.webp') && !long.required.includes('tortoise.webp'));
  for (const name of [...long.required, ...long.optional]) assert.ok(inventory.includes('farm-dash/' + name));
});
test('one decoded request per resolved URL, six simultaneous decodes, raised priority and selective retry', async () => {
  const {loadImage11:load, imageEntry11:entry, jobs, active} = assets();
  const tick = () => new Promise(resolve => setImmediate(resolve));
  const promises = Array.from({length:8}, (_,i) => load('asset-' + i + '.webp'));
  assert.equal(active(), 6);
  assert.equal(jobs.length, 6);
  assert.equal(load('./asset-7.webp', 5), promises[7]);
  jobs[0].resolve(jobs[0].im);
  await tick();
  assert.equal(jobs[6].url.split('/').pop(), 'asset-7.webp');
  jobs[1].reject(new Error('fixture'));
  await assert.rejects(promises[1], /fixture/);
  await tick();
  assert.equal(entry('asset-1.webp').status, 'failed');
  for (const job of jobs.slice(2)) job.resolve(job.im);
  await tick();
  const retry = load('asset-1.webp');
  assert.equal(load('asset-0.webp'), promises[0]);
  assert.equal(jobs.length, 9);
  jobs[8].resolve(jobs[8].im);
  assert.equal(await retry, jobs[1].im);
  await tick();
  assert.equal(active(), 0);
  assert.equal(entry('asset-1.webp').status, 'ready');
});
