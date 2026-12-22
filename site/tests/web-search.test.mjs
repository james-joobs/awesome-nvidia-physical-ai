import test from 'node:test';
import assert from 'node:assert/strict';
import { askPayload, consumeAsk } from '../src/lib/ask/api.mjs';
import { askCopy } from '../src/lib/ask/copy.mjs';
import { nextSteps, normalizeSource } from '../src/lib/ask/sources.mjs';
import { cleanTalk } from '../src/lib/ask/tab.mjs';
import { allowWeb, webAllowed, webFeature } from '../src/lib/ask/web-search.mjs';

const memory = () => { const data = new Map(); return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) }; };
const ctx = { locale: 'ko', base: '/', siteUrl: 'https://learn.falconoon.com/' };
const web = (extra) => normalizeSource({ n: 3, source_type: 'web', title: 'Isaac Lab 3.0', url: 'https://github.com/isaac-sim/IsaacLab/releases', host: 'github.com', service: 'GitHub', checked: false, date: '2026-12-01', date_kind: 'published', snippet: 'Release notes', ...extra }, ctx);

test('a web source is a link away with the host it really opens', () => {
  assert.deepEqual([web().host, web().date, web().external, web().label], ['github.com', '2026-12-01', true, '외부 자료']);
  assert.equal(web({ host: 'nvidia.com', url: 'https://www.evil.example/x' }).host, 'evil.example');
  // Our own address or a video from a search stays an outside page: no rewriting, no player.
  assert.equal(web({ url: 'https://learn.falconoon.com/labs/physics/' }).href, 'https://learn.falconoon.com/labs/physics/');
  assert.equal(web({ url: 'https://www.youtube.com/watch?v=kJRVwaYwvt0' }).video, null);
  assert.deepEqual(nextSteps([web()], 'x [3]', { ...ctx, pages: {} }), []);
});

test('web sources that cannot be trusted as links are dropped; odd text is made plain', () => {
  for (const url of ['http://github.com/a', 'javascript:alert(1)', 'data:text/html,x', `https://${['user', 'pw'].join(':')}@github.com/`, 'https://10.0.0.1/', 'https://[::1]/', 'https://localhost/', 'https://github.com:8443/', '//github.com', '', null]) assert.equal(web({ url }), null, String(url));
  assert.match(web({ url: 'https://gіthub.com/' }).host, /^xn--/); // a Cyrillic look-alike shows as what it is
  const odd = web({ title: '<b>Lab</b>\n\u202Egnp.exe\u200B', date: '2026-13-45', snippet: 'a\u0000b' });
  assert.deepEqual([odd.title, odd.date, odd.snippet], ['<b>Lab</b> gnp.exe', '', 'a b']);
  assert.equal(web({ date: '2026-02-31' }).date, '');
  assert.equal(web({ date: '<img>' }).date, '');
});

test('the request says so only when search is turned off', () => {
  assert.equal('web' in askPayload({ q: 'x' }), false);
  assert.equal(askPayload({ q: 'x', web: false }).web, false);
});

test('the choice stays on the device', () => {
  const store = memory();
  assert.equal(webAllowed(store), true);
  allowWeb(false, store);
  assert.equal(webAllowed(store), false);
  allowWeb(true, store);
  assert.equal(webAllowed(store), true);
  assert.equal(webAllowed({ getItem() { throw new Error('blocked'); } }), true);
});

test('the feature is off unless the server says otherwise, and is not asked for again at once', async () => {
  let calls = 0;
  const server = (body) => ({ meta: async () => { calls += 1; if (body instanceof Error) throw body; return body; } });
  for (const body of [{}, null, { features: { web_search: false } }, { features: { web_search: 'yes' } }, new Error('down')]) assert.equal(await webFeature(server(body), memory()), false);
  assert.equal(await webFeature({}, memory()), false);
  const store = memory();
  calls = 0;
  const on = server({ features: { web_search: true } });
  assert.equal(await webFeature(on, store, 1000), true);
  assert.equal(await webFeature(on, store, 2000), true);
  assert.equal(calls, 1);
  await webFeature(on, store, 1000 + 11 * 60 * 1000);
  assert.equal(calls, 2);
});

test('the words that were sent come with the status, and the tab remembers them', async () => {
  const body = 'event: status\ndata: {"stage":"web_searching","query":"Isaac Lab"}\n\nevent: done\ndata: {"answer_id":null,"not_stored":"web"}\n\n';
  const seen = [];
  await consumeAsk(new Blob([body]).stream(), { onStatus: (stage, detail) => seen.push(stage, detail.query) });
  assert.deepEqual(seen, ['web_searching', 'Isaac Lab']);
  const turn = (value) => cleanTalk({ id: 'c', turns: [{ q: 'q', web: value }] }).turns[0].web;
  assert.deepEqual([turn({ query: 'Isaac Lab', x: 1 }), turn(undefined), turn('yes'), turn({ query: 5 })], [{ query: 'Isaac Lab' }, null, null, { query: '' }]);
  for (const locale of ['en', 'ko']) assert.match(askCopy[locale].webSearching, /\{words\}/);
});
