import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { insightOrigin, withPolicy } from '../scripts/add-csp.mjs';
import { hosts, insightConfig, ownPage } from '../src/lib/insight/config.mjs';
import { event, h, page } from './dom.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const SITE = '01234567-89ab-4cde-8f01-23456789abcd';
const env = { PUBLIC_INSIGHT_BASE: 'https://insight.example.org', PUBLIC_INSIGHT_SITE: SITE };
const learn = 'https://learn.falconoon.com/ko/ask/';
let copies = 0;
/** The tracker keeps its state in the module, so each page gets a fresh one. */
const tracker = () => import(`../src/lib/insight/insight.mjs?page=${copies += 1}`);
const config = { base: 'https://insight.example.org/', site: SITE, hosts };

test('statistics need a valid address and site id', () => {
  assert.deepEqual(insightConfig(env), { base: 'https://insight.example.org', site: SITE });
  for (const bad of [{}, { ...env, PUBLIC_INSIGHT_BASE: '' }, { ...env, PUBLIC_INSIGHT_SITE: '' }, { ...env, PUBLIC_INSIGHT_BASE: 'http://insight.example.org' }, { ...env, PUBLIC_INSIGHT_SITE: 'my-site' }]) {
    assert.equal(insightConfig(bad), null, JSON.stringify(bad));
  }
});

test('the content policy names the collector only when statistics are on', () => {
  const html = '<head><meta charset="utf-8"></head>';
  assert.equal(insightOrigin({}), '');
  assert.equal(insightOrigin({ ...env, PUBLIC_INSIGHT_BASE: 'https://insight.example.org/in' }), 'https://insight.example.org');
  assert.equal(withPolicy(html, 'https://ask.example.org', '', ''), withPolicy(html, 'https://ask.example.org'));
  const directives = withPolicy(html, '', '', insightOrigin(env)).split('; ').filter((part) => part.includes('insight.example.org'));
  assert.equal(directives.length, 1);
  assert.match(directives[0], /^connect-src .* https:\/\/insight\.example\.org$/);
  assert.match(read('../scripts/hosting.mjs'), /policyFor\([^\n]*insightOrigin\(\)\)/);
});

test('only the two addresses of this site are measured', () => {
  const own = (url) => ownPage(new URL(url));
  assert.ok(own('https://learn.falconoon.com/ko/') && own('https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/ask/'));
  for (const other of ['https://james-joobs.github.io/', 'https://james-joobs.github.io/other-project/', 'https://falconoon.com/', 'http://localhost:4321/', 'https://learn.falconoon.com.example.org/']) assert.equal(own(other), false, other);
});

test('nothing starts and nothing is sent without the settings', async () => {
  const { requests } = page(learn);
  const { startInsight, measuring } = await import('../src/lib/insight/site.mjs?unset');
  const { track } = await import('../src/lib/insight/insight.mjs');
  assert.equal(startInsight(), false); // no <meta name="insight"> on the page
  track('search', { q: 'Bosch' });
  assert.equal(measuring(), false);
  assert.equal(requests.length, 0);
  const base = read('../src/layouts/Base.astro');
  assert.match(base, /\{insight && <>\s*<meta name="insight"/);
  assert.match(base, /\{insight && <InsightNotice/);
});

test('a browser that asks not to be tracked, a choice to opt out and automation are respected', async () => {
  for (const nav of [{ globalPrivacyControl: true }, { doNotTrack: '1' }, { webdriver: true }]) {
    const { requests } = page(learn, { nav });
    assert.equal((await tracker()).start(config), false, JSON.stringify(nav));
    assert.equal(requests.length, 0);
  }
  const { requests } = page(learn);
  const { start, track, setOptOut } = await tracker();
  setOptOut(true);
  assert.equal(start(config), false);
  setOptOut(false);
  assert.equal(start(config), true);
  assert.equal(requests.length, 1);
  setOptOut(true); // also ends it on the page that is open
  track('video', { id: 'x' });
  assert.equal(requests.length, 1);
});

test('a page view carries no query, share id or hash', async () => {
  const { requests } = page(`${learn}?thread=SECRETthread&a=SECRETanswer&q=SECRETquestion&utm_source=news#SECREThash`, { referrer: 'https://learn.falconoon.com/ko/search/?q=SECRETsearch' });
  (await tracker()).start(config);
  const [{ to, init, body }] = requests;
  assert.equal(to, 'https://insight.example.org/e');
  assert.equal(init.credentials, 'omit');
  assert.deepEqual([body.host, body.path, body.ref, body.utm], ['learn.falconoon.com', '/ko/ask/', 'https://learn.falconoon.com/ko/search/', { source: 'news' }]);
  assert.doesNotMatch(JSON.stringify(requests), /SECRET/);
});

test('a click names the button, unless a visitor or the chat wrote what is on it', async () => {
  const { document, events } = page(learn);
  const secret = h('ol', { 'data-insight-private': '' }, h('button', {}, 'SECRET words'), h('a', { href: '/ko/labs/physics/?q=SECRET#x', 'aria-label': 'SECRET title' }, 'x'));
  document.body.append(h('main', {}, h('button', {}, 'Copy code'), h('section', { 'data-insight-area': 'chat' }, secret), h('a', { href: 'https://example.org/path?token=SECRET', 'data-insight-cta': 'github' }, 'GitHub')));
  (await tracker()).start(config);
  for (const node of document.querySelectorAll('button, a')) node.click();
  assert.deepEqual(events('click'), [
    { label: 'Copy code', area: 'main', kind: 'button', to: '' },
    { label: '', area: 'chat', kind: 'button', to: '' },
    { label: '', area: 'chat', kind: 'link', to: '/ko/labs/physics/' },
    { label: 'GitHub', area: 'main', kind: 'outbound', to: 'example.org' },
  ]);
  assert.deepEqual([events('cta_view'), events('cta_click')], [[{ cta: 'github' }], [{ cta: 'github' }]]); // clicked at once: it was seen
  assert.doesNotMatch(JSON.stringify(events()), /SECRET/);
});

test('everything that shows conversation text or a question is marked private', () => {
  const marked = (file, pattern) => assert.match(read(`../src/components/ask/${file}.astro`), pattern, file);
  marked('AskChat', /data-thread data-insight-private/);
  marked('AskHome', /data-recent data-insight-private/);
  marked('HomeChat', /data-starters [^>]*data-insight-private/);
  marked('ChatPanel', /data-intro data-insight-private/);
  marked('AskPrompt', /<a class="ask-prompt" data-insight-private/);
  assert.match(read('../src/lib/ask/inquiry.mjs'), /insightPrivate: ''/);
});

test('leaving a page that was never scrolled still tells how much of it was seen', async () => {
  const { document, events } = page(learn);
  (await tracker()).start(config);
  await new Promise((done) => { setTimeout(done, 5); });
  document.visibilityState = 'hidden';
  document.dispatchEvent(event('visibilitychange'));
  document.dispatchEvent(event('pagehide'));
  assert.deepEqual(events('scroll'), [{ depth: 25 }, { depth: 50 }]);
  assert.deepEqual(events('engage'), [{ seconds: 0, depth: 50 }]);
});

test('a collector that is down, or throws, does not reach the page', async () => {
  page(learn);
  globalThis.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
  const { start, track } = await tracker();
  assert.equal(start(config), true);
  globalThis.fetch = () => { throw new Error('blocked'); };
  assert.doesNotThrow(() => track('video', { id: 'x' }));
});

test('the switch says what is recorded, in both languages and at both addresses', () => {
  assert.match(read('../src/layouts/Base.astro'), /\{insight && <InsightNotice locale=\{locale\} \/>\}/);
  const notice = read('../src/components/InsightNotice.astro');
  for (const text of ['방문 통계 끄기', 'Turn off visit statistics', '직접 쓴 내용과 답변은 제외', 'never what you write or the answers']) assert.ok(notice.includes(text), text);
  assert.match(notice, /<label><input type="checkbox"/);
  assert.match(notice, /aria-describedby="insight-what"/);
});

test('events keep to the names and keys the collector accepts', () => {
  const names = ['scroll', 'engage', 'click', 'cta_view', 'cta_click', 'search', 'search_click', 'chat_open', 'chat_ask', 'chat_answer', 'chat_fail', 'chat_source', 'chat_followups', 'chat_copy', 'chat_share', 'chat_new', 'tutor', 'lab_done', 'inquiry', 'demo', 'video'];
  const files = readdirSync(new URL('../src/', import.meta.url), { recursive: true }).filter((file) => /\.(mjs|ts|astro)$/.test(file));
  const used = files.flatMap((file) => [...read(`../src/${file}`).matchAll(/\b(?:track|emit|send)\('([a-z_]+)'/g)].map((m) => m[1]));
  assert.ok(new Set(used).size > 12);
  for (const name of used) assert.ok(names.includes(name), name);
});
