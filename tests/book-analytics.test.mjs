import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const original = await read('analytics.js');
// A stub must not hide a missing or incorrect production stream.
test('production sends opted-in visits to the verified adognamedfrog.com stream', () => {
  const page = simulate('/', {code: original});
  assert.deepEqual(page.requests, []);
  page.click('allow');
  assert.deepEqual(page.requests, ['https://www.googletagmanager.com/gtag/js?id=G-HVZ599LDL5']);
  assert.deepEqual(page.rows().filter(r => r[0] === 'config').map(r => r[1]), ['G-HVZ599LDL5']);
});

// Run the other cases with a fixture rather than a real destination.
const source = original.replace(/const measurementId = '[^']*';/, "const measurementId = 'G-TESTONLY01';");
const domain = 'https://adognamedfrog.com';
const pages = ['index.html', 'big-barnyard-race.html', 'preorder.html'];

test('book pages include the consent loader once, game and privacy pages stay untagged', async () => {
  const published = JSON.parse(await read('site-files.json'));
  for (const asset of ['analytics.js','analytics.css','privacy.html']) assert.ok(published.includes(asset));
  for (const path of pages) {
    const html = await read(path);
    assert.equal(html.match(/src="analytics\.js\?v=[a-z0-9]+"/g)?.length, 1);
    assert.match(html, /data-analytics-settings/);
    assert.match(html, /href="privacy\.html"/);
    assert.doesNotMatch(html, /googletagmanager\.com|google-analytics\.com/);
  }
  for (const path of ['game.html', 'farm-dash/index.html', 'privacy.html', '404.html']) {
    assert.doesNotMatch(await read(path), /analytics\.js|googletagmanager\.com|google-analytics\.com/);
  }
});

function simulate(path, options = {}) {
  const requests = [], actions = {}, store = options.store || new Map();
  const node = name => ({
    addEventListener(event, fn) { actions[name + ':' + event] = fn; },
    setAttribute() {}, focus() {}
  });
  const controls = {};
  function select(name) { return controls[name] ??= node(name); }
  const document = {
    ...node('document'), querySelector: select, referrer: 'https://example.com/private?x=private',
    body: { append() {}, classList: { toggle() {} } },
    head: { append(el) { requests.push(el.src); } },
    createElement(name) { return { ...node(name), querySelector: select }; }
  };
  const window = node('window');
  window.self = window.top = window;
  runInNewContext(options.code ?? source, {
    window, document, URL, navigator: options.navigator || {},
    location: new URL(path + '?email=private#private', options.domain ?? domain),
    sessionStorage: { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) }
  });
  return {requests, actions, store, window,
    click: key => actions['[data-analytics-' + key + ']:click'](),
    rows: () => Array.from(window.dataLayer ?? [], item => Array.from(item))
  };
}

test('no opt-in, no tag. Respect privacy signals and keep testing domains and games out', () => {
  for (const path of ['/', ...pages]) {
    const page = simulate(path);
    assert.deepEqual(page.requests, []);
    page.click('decline');
    assert.deepEqual(page.rows(), []);
    assert.deepEqual(simulate('/', {store:page.store}).requests, []);
  }
  const {store, click} = simulate('/');
  click('allow');
  for (const [path, options] of [
    ['/privacy.html', {}], ['/farm-dash/', {}], ['/', {domain:'https://example.com'}],
    ['/', {navigator:{globalPrivacyControl:true}}], ['/', {navigator:{doNotTrack:'1'}}],
    ['/', {code:source.replace('G-TESTONLY01', '')}]
  ]) assert.deepEqual(simulate(path, {...options, store}).requests, []);
});

test('consented book visit configures one automatic view, no ad permissions, no URL details or fabricated orders', () => {
  const page = simulate('/');
  page.click('allow');
  page.actions['window:pageshow']({persisted:true});
  assert.deepEqual(page.requests, ['https://www.googletagmanager.com/gtag/js?id=G-TESTONLY01']);
  const config = page.rows().find(row => row[0] === 'config')[2];
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  assert.equal(config.send_page_view, true);
  assert.equal(page.rows().filter(row => row[0] === 'config').length, 1);
  assert.ok(!page.rows().some(row => row[0] === 'event' && row[1] === 'page_view'));
  assert.equal(config.cookie_expires, 0);
  assert.equal(config.page_location, domain + '/');
  assert.equal(config.page_referrer, 'https://example.com/');
  const defaults = page.rows()[0][2];
  for (const field of ['ad_storage','ad_personalization','ad_user_data']) assert.equal(defaults[field], 'denied');
  const link = { hostname:'www.amazon.com', pathname:'/dp/ASIN', textContent:'Paperback',
    closest:() => link, matches:() => true };
  const buy = () => page.actions['document:click']({target:link});
  buy();
  page.actions['.trailer video:playing']();
  page.actions['.trailer video:playing']();
  page.click('settings');
  page.click('decline');
  buy();
  assert.equal(page.window['ga-disable-G-TESTONLY01'], true);
  assert.deepEqual(page.rows().filter(row => row[0] === 'event').map(row => row[1]),
    ['amazon_click', 'trailer_play']);
  assert.doesNotMatch(JSON.stringify(page.rows()), /private|ASIN/);
  assert.deepEqual(simulate('/big-barnyard-race.html', {store:page.store}).requests, []);
});
