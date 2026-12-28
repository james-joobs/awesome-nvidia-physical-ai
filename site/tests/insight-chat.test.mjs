// The real chat with a fake answer server: what the visit statistics record, and what never leaves the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ApiError } from '../src/lib/ask/api.mjs';
import { mountChat } from '../src/lib/ask/chat.mjs';
import { askCopy } from '../src/lib/ask/copy.mjs';
import { createTab } from '../src/lib/ask/tab.mjs';
import { linked, setLinked, setOptOut } from '../src/lib/insight/insight.mjs';
import { failCode } from '../src/lib/insight/chat-stats.mjs';
import { startInsight } from '../src/lib/insight/site.mjs';
import { h, page } from './dom.mjs';

const { document, requests, events } = page('https://learn.falconoon.com/ko/ask/?q=SECRET');
startInsight({ base: 'https://insight.example.org', site: '01234567-89ab-4cde-8f01-23456789abcd' });

const answer = async (request, on) => {
  on.onMeta({});
  on.onSources([
    { n: 1, source_type: 'lab', title: 'SECRET source', path: 'labs/physics', anchor: 'run', snippet: 'SECRET snippet' },
    { n: 3, source_type: 'guide', title: 'SECRET not cited', path: 'topics' },
    { n: 2, source_type: 'video', title: 'SECRET talk', video_id: 'abcdefghijk', url: 'https://www.youtube.com/watch?v=abcdefghijk' },
  ]);
  on.onDelta('SECRET answer [1] and [2].');
  on.onQuality({ quality: 'good', flags: [] });
  on.onFollowups(['SECRET follow-up?', 'SECRET other?']);
  if (request.phase) on.onTutor({ action: 'advance', valid: true, correct: true });
  on.onDone({ answer_id: 'AnswerId0001' });
};
const settle = () => new Promise((done) => { setTimeout(done, 15); });

function chat(opts = {}, reply = answer, { keep = false } = {}) {
  if (!keep) setLinked(false);
  requests.length = 0;
  const root = h('div', { 'data-insight-area': 'chat' }, h('ol', { 'data-thread': '', 'data-insight-private': '' }), h('p', { 'data-live': '' }),
    h('form', { 'data-composer': '' }, h('textarea'), h('button', { type: 'submit' }, h('span', { 'data-icon': '' }), h('span', { class: 'sr-only' }))));
  document.body.replaceChildren(root);
  const backend = { ask: reply, expertAsk: (_, ...rest) => reply(...rest), tutorAsk: (_, ...rest) => reply(...rest), createThread: async () => ({ thread_id: 'SECRETthread' }) };
  const made = mountChat(root, { backend, mode: 'ask', locale: 'en', labels: askCopy.en, base: '/', siteUrl: 'https://learn.falconoon.com/', ...opts });
  const button = (text) => root.querySelectorAll('button').find((node) => node.textContent.includes(text));
  return { root, chat: made, button };
}
const safe = () => assert.doesNotMatch(JSON.stringify(requests), /SECRET/);
const pick = (data, ...keys) => keys.map((key) => data[key]);

test('a typed question and its answer', async () => {
  const { chat: talk } = chat();
  talk.opened();
  talk.composer.textarea.value = 'SECRET question';
  talk.composer.send();
  await settle();
  assert.deepEqual(events().map(([name]) => name), ['chat_open', 'chat_ask', 'chat_answer', 'chat_followups']);
  assert.deepEqual(events('chat_open'), [{ surface: 'ask', scope: '' }]);
  const [asked] = events('chat_ask');
  assert.match(asked.convo, /^[\w-]{12}$/);
  assert.deepEqual(asked, { surface: 'ask', scope: '', convo: asked.convo, turn: 1, how: 'typed', chars: 15, phase: '', step: '' });
  const [{ ms, first_ms: first, ...answered }] = events('chat_answer');
  assert.deepEqual(answered, { surface: 'ask', scope: '', convo: asked.convo, turn: 1, answer_id: '', linked: false, stored: true, quality: 'good', sources: 2, web: false });
  assert.ok(Number.isInteger(ms) && first <= ms);
  assert.deepEqual(events('chat_followups'), [{ surface: 'ask', convo: asked.convo, turn: 1, answer_id: '', linked: false, count: 2 }]);
  assert.doesNotMatch(JSON.stringify(requests), /AnswerId/);
  safe();
});

test('follow-ups, prepared questions and turns are told apart', async () => {
  const { chat: talk, button } = chat({ surface: 'panel' });
  await talk.ask('SECRET home question', {}, { how: 'typed', surface: 'home' });
  button('SECRET follow-up?').click();
  await settle();
  talk.composer.fill('SECRET prepared');
  talk.composer.send();
  await settle();
  talk.composer.fill('SECRET prepared');
  talk.composer.textarea.value += ' and changed';
  talk.composer.send();
  await settle();
  assert.deepEqual(events('chat_ask').map((data) => pick(data, 'surface', 'turn', 'how')), [['home', 1, 'typed'], ['home', 2, 'followup'], ['panel', 3, 'starter'], ['panel', 4, 'typed']]);
  assert.equal(new Set(events('chat_ask').map(({ convo }) => convo)).size, 1);
  safe();
});

test('sources, copy, share and a new conversation', async () => {
  const { root, chat: talk, button } = chat();
  await talk.ask('SECRET question');
  const { convo } = events('chat_ask')[0];
  root.querySelector('.ask-cite').click();
  root.querySelector('.ask-src-title').click();
  root.querySelector('.ask-play').click();
  button(askCopy.en.copyAnswer).click();
  button(askCopy.en.share).click();
  await settle();
  const seen = { surface: 'ask', convo, turn: 1, answer_id: '', linked: false };
  assert.deepEqual(events('chat_source'), [
    { ...seen, rank: 1, to: '/labs/physics/' }, { ...seen, rank: 1, to: '/labs/physics/' }, { ...seen, rank: 2, to: 'www.youtube-nocookie.com' },
  ]);
  assert.deepEqual(events('video'), [{ id: 'abcdefghijk' }]);
  assert.deepEqual([events('chat_copy'), events('chat_share')], [[seen], [seen]]);
  assert.ok(events('click').length >= 5 && events('click').every(({ label, area }) => label === '' && area === 'chat'));
  talk.restart();
  assert.deepEqual(events('chat_new'), [seen]);
  await talk.ask('SECRET again');
  const next = events('chat_ask')[1];
  assert.equal(next.turn, 1);
  assert.notEqual(next.convo, convo);
  safe();
});

test('failures carry a code, and a retry keeps its turn', async () => {
  let calls = 0;
  const { chat: talk, button } = chat({}, async (...args) => {
    calls += 1;
    if (calls === 1) throw new ApiError('stream', 'SECRET message', { code: 'llm_unavailable' });
    if (calls === 2) throw new ApiError('network');
    return answer(...args);
  });
  await talk.ask('SECRET question');
  button(askCopy.en.retry).click();
  await settle();
  button(askCopy.en.retry).click();
  await settle();
  assert.deepEqual(events('chat_fail').map(({ code, turn }) => [code, turn]), [['error', 1], ['error', 1]]);
  assert.deepEqual(events('chat_ask').map(({ how, turn }) => [how, turn]), [['typed', 1], ['retry', 1], ['retry', 1]]);
  assert.equal(events('chat_answer').length, 1);
  safe();
});

test('a retry keeps its number after later questions, and a new one goes on counting', async () => {
  let calls = 0;
  const { chat: talk, button } = chat({}, async (...args) => { calls += 1; if (calls === 1) throw new ApiError('busy'); return answer(...args); });
  await talk.ask('SECRET one');
  await talk.ask('SECRET two');
  button(askCopy.en.retry).click();
  await settle();
  await talk.ask('SECRET three');
  assert.deepEqual(events('chat_ask').map(({ how, turn }) => [how, turn]), [['typed', 1], ['typed', 2], ['retry', 1], ['typed', 3]]);
});

test('failures use the five codes of both sites', () => {
  const aborted = new DOMException('x', 'AbortError');
  assert.equal(failCode(aborted, { partial: true }), 'stopped');
  assert.equal(failCode(new ApiError('stream', 'x', { code: 'llm_timeout' })), 'timeout');
  assert.equal(failCode(new ApiError('http', 'x', { status: 504 })), 'timeout');
  assert.equal(failCode(new ApiError('stream', 'x', { code: 'truncated' }), { partial: true }), 'cut');
  for (const kind of ['busy', 'rate_limited', 'unavailable']) assert.equal(failCode(new ApiError(kind)), 'busy');
  for (const err of [new ApiError('network'), new ApiError('bad_request'), new TypeError('SECRET'), undefined]) assert.equal(failCode(err), 'error');
});

test('stopping is recorded as stopped, under the chat it began in', async () => {
  const wait = (_, on, signal) => new Promise((_done, fail) => { signal.addEventListener('abort', () => fail(new DOMException('SECRET', 'AbortError'))); });
  const { chat: talk } = chat({ mode: 'expert', target: 'sim-physics' }, wait);
  const pending = talk.ask('SECRET question');
  talk.retarget(null, 'ask');
  await pending;
  const [failed] = events('chat_fail');
  assert.deepEqual(pick(failed, 'surface', 'scope', 'code', 'turn'), ['expert', 'expert:sim-physics', 'stopped', 1]);
  safe();
});

test('the tutor adds the place and its control event', async () => {
  const { chat: talk } = chat({ mode: 'tutor', target: 'physics', request: () => ({ phase: 'step', step: 'drop', index: 0 }) });
  await talk.ask('SECRET reply');
  assert.deepEqual(pick(events('chat_ask')[0], 'surface', 'scope', 'phase', 'step'), ['tutor', 'tutor:physics', 'step', 'drop']);
  assert.deepEqual(events('tutor'), [{ scope: 'tutor:physics', phase: 'step', step: 'drop', action: 'advance', correct: true }]);
  safe();
});

test('the conversation keeps its id on the next page, and only in this tab', async () => {
  const tab = createTab();
  const { chat: talk } = chat();
  setLinked(true);
  await talk.ask('SECRET one');
  const { convo } = events('chat_ask')[0];
  tab.save('ask', talk.snapshot());
  const { chat: moved, root } = chat({ surface: 'panel' }, answer, { keep: true });
  moved.restore(createTab().talk('ask'));
  root.querySelector('.ask-src-title').click();
  await moved.ask('SECRET two');
  assert.deepEqual(pick(events('chat_ask')[0], 'convo', 'turn', 'surface'), [convo, 2, 'panel']);
  assert.deepEqual(pick(events('chat_source')[0], 'convo', 'answer_id'), [convo, 'AnswerId0001']);
  assert.equal([...localStorage.data.values()].join().includes(convo), false);
  assert.equal(createTab({ getItem: () => JSON.stringify({ talks: { ask: { id: 'c', turns: [{ q: 'x', n: 'SECRET' }], insight: '<SECRET>' } } }), setItem() {} }).talk('ask').insight, undefined);
  safe();
});

test('an answer opened from a share link sends no id of it', async () => {
  const { root, chat: talk } = chat({ backend: { thread: async () => ({ turns: [{ q: 'SECRET', answer: 'SECRET [1]', answer_id: 'SharedId0001', sources: [{ n: 1, source_type: 'lab', title: 'x', path: 'labs/physics' }] }] }) } });
  await talk.open({ threadId: 'SECRETthread' });
  root.querySelector('.ask-src-title').click();
  assert.deepEqual(events('chat_source'), [{ surface: 'ask', convo: '', turn: 0, answer_id: '', linked: false, rank: 1, to: '/labs/physics/' }]);
  tabRoundTrip(talk);
  assert.doesNotMatch(JSON.stringify(requests), /SharedId/);
  safe();
});
function tabRoundTrip(talk) {
  const { root, chat: next } = chat();
  next.restore(talk.snapshot());
  root.querySelector('.ask-src-title').click();
}

test('only answers that came after consent are connected, and all of them until it is taken back', async () => {
  let n = 0;
  const { root, chat: talk } = chat({}, async (request, on) => { n += 1; await answer(request, { ...on, onDone: () => on.onDone({ answer_id: `AnswerId000${n}` }) }); });
  await talk.ask('SECRET before');
  setLinked(true);
  root.querySelector('.ask-src-title').click(); // the answer from before stays apart
  await talk.ask('SECRET after');
  assert.deepEqual(events('chat_answer').map((data) => pick(data, 'answer_id', 'linked')), [['', false], ['AnswerId0002', true]]);
  assert.deepEqual(pick(events('chat_source')[0], 'turn', 'answer_id', 'linked'), [1, '', false]);
  assert.deepEqual(pick(events('chat_followups')[1], 'answer_id', 'linked'), ['AnswerId0002', true]);
  setLinked(false);
  await settle();
  assert.deepEqual(events('chat_unlink'), [{ answer_id: 'AnswerId0002' }]);
  assert.equal(localStorage.getItem('insight:link'), null);
  talk.restart();
  assert.deepEqual(pick(events('chat_new')[0], 'answer_id', 'linked'), ['', false]);
  safe();
});

test('turning the statistics off takes the consent back', async () => {
  const { chat: talk } = chat();
  setLinked(true);
  await talk.ask('SECRET question');
  requests.length = 0;
  setOptOut(true);
  await settle();
  assert.deepEqual(events(), [['chat_unlink', { answer_id: 'AnswerId0001' }]]);
  setOptOut(false);
  assert.equal(linked(), false);
});

test('sample answers do not count', async () => {
  const { chat: talk } = chat({ mock: true });
  talk.opened();
  await talk.ask('SECRET question');
  assert.deepEqual(events(), []);
});

test('home, panel and Ask page say where a question came from', () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
  assert.match(read('../src/lib/ask/home-chat.mjs'), /surface: 'home'/);
  assert.match(read('../src/lib/ask/panel.mjs'), /surface: 'panel'/);
  assert.match(read('../src/lib/ask/boot.mjs'), /surface: opts\.surface/);
  assert.match(read('../src/components/ask/AskHome.astro'), /chat\.opened\(\)/);
});
