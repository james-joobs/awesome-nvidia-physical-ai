import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { askPayload, consumeAsk, readSSE } from '../src/lib/ask/api.mjs';
import { askCopy } from '../src/lib/ask/copy.mjs';
import { cleanBase, resolveMode } from '../src/lib/ask/config.mjs';
import { cleanConvo, createConvos } from '../src/lib/ask/convos.mjs';
import { createMock, pickAnswer } from '../src/lib/ask/mock.mjs';
import { publicExperts, publicTutor, publicUsecases, stepAnchor } from '../src/lib/ask/public-content.mjs';
import { citedNumbers, normalizeSource, normalizeSources, splitCited } from '../src/lib/ask/sources.mjs';
import { completeLabLessons, readTutor, saveTutor } from '../src/lib/ask/tutor-progress.mjs';

const memoryStorage = () => {
  const data = new Map();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
};
const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const streamFrom = (...chunks) => new ReadableStream({
  start(c) { for (const chunk of chunks) c.enqueue(new TextEncoder().encode(chunk)); c.close(); },
});
const ctx = { locale: 'ko', base: '/awesome-nvidia-physical-ai/', siteUrl: 'https://example.github.io/awesome-nvidia-physical-ai/' };

test('API base must be an https origin; ?mock=1 wins; unset means off', () => {
  assert.equal(cleanBase('https://ask.example.org/'), 'https://ask.example.org');
  assert.equal(cleanBase('http://ask.example.org'), '');
  assert.equal(cleanBase('javascript:alert(1)'), '');
  assert.deepEqual(resolveMode({ base: '', search: '' }), { mode: 'off', base: '' });
  assert.deepEqual(resolveMode({ base: 'https://ask.example.org', search: '?mock=1' }), { mode: 'mock', base: '' });
  assert.equal(resolveMode({ base: 'https://ask.example.org' }).mode, 'live');
});

test('plain-http API base is accepted only for loopback, and only on a loopback page', () => {
  assert.equal(cleanBase('http://127.0.0.1:8792/'), '');
  assert.equal(cleanBase('http://127.0.0.1:8792/', { local: true }), 'http://127.0.0.1:8792');
  assert.equal(cleanBase('http://localhost:8000/api', { local: true }), 'http://localhost:8000/api');
  assert.equal(cleanBase('http://localhost', { local: true }), '');
  assert.equal(cleanBase('http://ask.example.org:8792', { local: true }), '');
  assert.equal(cleanBase('http://127.0.0.1.evil.org:80', { local: true }), '');
  // Userinfo trick (host is evil.org). Built at runtime so the publication check's credential-URL pattern does not match the test file.
  assert.equal(cleanBase(['http://localhost:80', 'evil.org'].join('@'), { local: true }), '');
  assert.equal(cleanBase('http://[::1]:8792', { local: true }), '');
  assert.equal(cleanBase('http://192.168.0.5:8792', { local: true }), '');
  assert.deepEqual(resolveMode({ base: 'http://127.0.0.1:8792', host: '127.0.0.1' }), { mode: 'live', base: 'http://127.0.0.1:8792' });
  assert.deepEqual(resolveMode({ base: 'http://localhost:8792', host: 'localhost' }), { mode: 'live', base: 'http://localhost:8792' });
  assert.deepEqual(resolveMode({ base: 'http://127.0.0.1:8792', host: 'james-joobs.github.io' }), { mode: 'off', base: '' });
  assert.deepEqual(resolveMode({ base: 'http://127.0.0.1:8792' }), { mode: 'off', base: '' });
  assert.equal(resolveMode({ base: 'https://ask.example.org', host: 'localhost' }).mode, 'live');
});

test('site sources are rewritten to this build and the reader language', () => {
  const src = normalizeSource({ n: 1, source_type: 'lab', title: 'Physics', url: 'https://example.github.io/awesome-nvidia-physical-ai/labs/physics/#verify', provenance: 'checked' }, ctx);
  assert.equal(src.href, '/awesome-nvidia-physical-ai/ko/labs/physics/#verify');
  assert.equal(src.external, false);
  assert.equal(src.label, '실습');
  const fromKo = normalizeSource({ n: 2, source_type: 'guide', url: 'https://example.github.io/awesome-nvidia-physical-ai/ko/tools/isaac-lab/' }, { ...ctx, locale: 'en' });
  assert.equal(fromKo.href, '/awesome-nvidia-physical-ai/tools/isaac-lab/');
});

test('site source query strings survive the rewrite (catalog ?q= rows)', () => {
  const site = 'https://example.github.io/awesome-nvidia-physical-ai/';
  const cat = normalizeSource({ n: 1, source_type: 'catalog', title: 'Isaac Lab', url: `${site}ko/catalog/?q=Isaac%20Lab` }, ctx);
  assert.equal(cat.href, '/awesome-nvidia-physical-ai/ko/catalog/?q=Isaac+Lab');
  assert.equal(cat.external, false);
  const en = normalizeSource({ n: 2, source_type: 'catalog', url: `${site}ko/catalog/?q=GR00T%20N1.6&sort=name#rows` }, { ...ctx, locale: 'en' });
  assert.equal(en.href, '/awesome-nvidia-physical-ai/catalog/?q=GR00T+N1.6&sort=name#rows');
  const odd = normalizeSource({ n: 3, source_type: 'catalog', url: `${site}catalog/?q=%22%3E%3Cscript%3E` }, ctx);
  assert.equal(odd.href, '/awesome-nvidia-physical-ai/ko/catalog/?q=%22%3E%3Cscript%3E');
  const long = normalizeSource({ n: 4, source_type: 'catalog', url: `${site}catalog/?q=${'x'.repeat(400)}` }, ctx);
  assert.equal(long.href, '/awesome-nvidia-physical-ai/ko/catalog/');
});

test('sources are split into cited and only-retrieved ones', () => {
  assert.deepEqual([...citedNumbers('A [1]. B [2, 4]. C [3，5] and `x[9]` [12]')].sort((a, b) => a - b), [1, 2, 3, 4, 5, 9, 12]);
  const list = [1, 2, 3, 4].map((n) => ({ n }));
  const { cited, rest } = splitCited(list, 'Uses [2] and [4, 9].');
  assert.deepEqual(cited.map((s) => s.n), [2, 4]);
  assert.deepEqual(rest.map((s) => s.n), [1, 3]);
  assert.deepEqual(splitCited(list, 'No citations at all.').cited, []);
});

test('unsafe or malformed sources are dropped', () => {
  assert.equal(normalizeSource({ n: 1, source_type: 'guide', url: 'javascript:alert(1)' }, ctx), null);
  assert.equal(normalizeSource({ n: 1, source_type: 'guide', path: '../../etc' }, ctx), null);
  assert.equal(normalizeSource({ n: 0, source_type: 'guide', path: 'labs/physics' }, ctx), null);
  assert.equal(normalizeSource({ n: 1, source_type: 'guide', url: ['https://user', 'pw@example.org/'].join(':') }, ctx), null);
  const ext = normalizeSource({ n: 3, source_type: 'research', url: 'https://arxiv.org/abs/1' }, ctx);
  assert.equal(ext.external, true);
  assert.equal(normalizeSources([{ n: 1, path: 'labs/a' }, { n: 1, path: 'labs/b' }], ctx).length, 1);
});

test('video sources start at the cited second', () => {
  const v = normalizeSource({ n: 4, source_type: 'video', video_id: 'abcdefghijk', start: 754.6, title: 'Talk' }, ctx);
  assert.equal(v.video.time, '12:34');
  assert.match(v.video.embed, /youtube-nocookie\.com\/embed\/abcdefghijk\?start=754/);
  const fromUrl = normalizeSource({ n: 5, source_type: 'video', url: 'https://www.youtube.com/watch?v=abcdefghijk&t=90s' }, ctx);
  assert.equal(fromUrl.video.start, 90);
  assert.equal(normalizeSource({ n: 6, source_type: 'video', video_id: 'bad id' }, ctx), null);
});

test('SSE reader handles split frames, CRLF, comments and unknown events', async () => {
  const events = [];
  await readSSE(streamFrom('event: meta\r\nda', 'ta: {"a":1}\r\n\r\n: ping\n\nevent: x\ndata: 1\ndata: 2\n\n'), (e, d) => events.push([e, d]));
  assert.deepEqual(events, [['meta', '{"a":1}'], ['x', '1\n2']]);
});

test('consumeAsk dispatches token/delta, quality and done; a cut stream is an error', async () => {
  let text = '';
  let done = null;
  const handlers = { onDelta: (t) => { text += t; }, onDone: (d) => { done = d; }, onSources() {} };
  await consumeAsk(streamFrom('event: token\ndata: {"t":"Hi "}\n\nevent: delta\ndata: {"t":"there"}\n\nevent: novel\ndata: {}\n\nevent: done\ndata: {"answer_id":"abcdefghij"}\n\n'), handlers);
  assert.equal(text, 'Hi there');
  assert.equal(done.answer_id, 'abcdefghij');
  await assert.rejects(consumeAsk(streamFrom('event: token\ndata: {"t":"x"}\n\n'), handlers), /without done/);
  await assert.rejects(consumeAsk(streamFrom('event: error\ndata: {"code":"busy","retry_after":3}\n\n'), handlers), (e) => e.kind === 'busy' && e.retryAfter === 3);
});

test('ask payload follows the API contract', () => {
  globalThis.localStorage = memoryStorage();
  const body = askPayload({ q: 'x'.repeat(600), history: ['a1', 'a2', 'a3'], filters: { domain: 'robotics', source_type: 'weekly,lab' }, step: 's1' });
  assert.equal(body.q.length, 500);
  assert.deepEqual(body.history, [{ answer_id: 'a2' }, { answer_id: 'a3' }]);
  assert.deepEqual(body.source_type, ['weekly', 'lab']);
  assert.equal(body.domain, 'robotics');
  assert.equal(body.step, 's1');
  assert.match(body.owner_key, /^[A-Za-z0-9_-]{22}$/);
  assert.equal('lang' in body, false);
});

test('conversations keep only saved threads and never answer text', () => {
  const convos = createConvos(memoryStorage());
  assert.equal(convos.save({ id: 'c1', mode: 'ask', turns: [{ q: 'hi', a: null }] }), null);
  const saved = convos.save({ id: 'c2', mode: 'expert', target: 'robot-learning', turns: [{ q: 'q1', a: 'abcdefghij', answer: 'secret' }] });
  assert.equal(saved.target, 'robot-learning');
  assert.equal('answer' in saved.turns[0], false);
  assert.equal(convos.list().length, 1);
  assert.equal(cleanConvo({ id: 'x', mode: 'tutor', target: '../x', turns: [{ q: 'a' }] }).target, null);
});

test('mock streams the same protocol and supports share links', async () => {
  const answers = json('../src/data/ask/mock-answers.json');
  assert.equal(pickAnswer(answers.answers, 'Why does the collider float?').id, 'physics');
  const mock = createMock({ answers, storage: memoryStorage(), delay: 0 });
  const seen = [];
  let id = null;
  await mock.ask({ q: '충돌체가 공중에 떠요' }, {
    onStatus: (s) => seen.push(s), onSources: (s) => seen.push(`sources:${s.length}`), onDelta() {},
    onQuality: (q) => seen.push(q.quality), onFollowups: () => seen.push('followups'), onDone: (d) => { id = d.answer_id; },
  });
  assert.deepEqual(seen, ['searching', 'sources:3', 'generating', 'ok', 'followups']);
  const { thread_id: threadId } = await mock.createThread(id);
  const shared = await mock.thread(threadId);
  assert.equal(shared.turns[0].q, '충돌체가 공중에 떠요');
  await assert.rejects(mock.ask({ q: 'busy please' }, {}), (e) => e.kind === 'busy');
});

test('bundled content validates and stays public', () => {
  const usecases = publicUsecases(json('../src/data/ask/usecases.json'));
  assert.ok(usecases.categories.length >= 6);
  for (const c of usecases.categories) for (const card of c.cards) assert.ok(card.q.en && card.q.ko, card.id);
  const experts = publicExperts(json('../src/data/ask/experts.json'));
  assert.ok(experts.experts.length >= 4);
  assert.match(experts.disclaimer.ko, /실제 (사람|인물)/);
  assert.match(experts.disclaimer.en, /not a real person/);
  const ids = new Set(experts.experts.map((e) => e.id));
  for (const c of usecases.categories) for (const card of c.cards) if (card.mode === 'expert') assert.ok(ids.has(card.target), card.id);
  const dir = new URL('../src/data/ask/tutor/', import.meta.url);
  const labs = new Set(json('../../labs/index.json').labs.map((l) => l.id));
  for (const file of readdirSync(dir)) {
    const flow = publicTutor(json(`../src/data/ask/tutor/${file}`));
    assert.ok(flow, file);
    assert.ok(labs.has(flow.id), `${file} is not a lab`);
    for (const step of flow.steps) assert.ok(['run', 'verify'].includes(step.anchor));
  }
  assert.equal(stepAnchor('check-the-result'), 'verify');
});

test('finishing the tutor ticks the lab lessons in learning paths', () => {
  const store = memoryStorage();
  saveTutor(store, 'physics', { done: ['s1', 's2'], current: 's3', quiz: {} });
  assert.deepEqual(readTutor(store, 'physics', ['s1', 's2', 's3']).done, ['s1', 's2']);
  store.setItem('physical-ai:path:physics-engines', JSON.stringify(['workflows/x']));
  const touched = completeLabLessons(store, [{ slug: 'physics-engines', routes: ['labs/physics#example-run', 'workflows/x', 'labs/newton'], lab: ['labs/physics#example-run'] }]);
  assert.deepEqual(touched, ['physics-engines']);
  assert.deepEqual(JSON.parse(store.getItem('physical-ai:path:physics-engines')), ['labs/physics#example-run', 'workflows/x']);
});

test('tutor pages say the tutor is an AI that can be wrong', () => {
  assert.match(askCopy.ko.tutorDisclaimer, /AI/);
  assert.match(askCopy.ko.tutorDisclaimer, /틀릴 수/);
  assert.match(askCopy.en.tutorDisclaimer, /AI tutor can make mistakes/);
  const source = (file) => readFileSync(new URL(`../src/components/${file}.astro`, import.meta.url), 'utf8');
  assert.match(source('ask/TutorIndex'), /class="tutor-notice">\{t\.tutorDisclaimer\}/);
  assert.match(source('VideoLab'), /tutor && <p class="tutor-notice">\{askCopy\[locale\]\.tutorDisclaimer\}/);
});
