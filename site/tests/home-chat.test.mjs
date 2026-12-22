import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { homeStarters, STARTER_IDS } from '../src/lib/ask/home-chat.mjs';
import { once } from '../src/lib/ask/panel-entry.mjs';
import { rememberConvo, rememberedConvo, rememberScroll } from '../src/lib/ask/resume.mjs';
import { ApiError } from '../src/lib/ask/api.mjs';
import { errorNote, shareUrl } from '../src/lib/ask/chat.mjs';
import { askCopy, chatLabels } from '../src/lib/ask/copy.mjs';
import { publicUsecases, updateQuestion } from '../src/lib/ask/public-content.mjs';
import { homeCopy } from '../src/lib/home.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const usecases = publicUsecases(JSON.parse(read('../src/data/ask/usecases.json')));

test('home starter questions exist in both languages and a missing one fails the build', () => {
  const cards = homeStarters(usecases);
  assert.deepEqual(cards.map((card) => card.id), STARTER_IDS);
  for (const card of cards) assert.ok(card.q.en && card.q.ko, card.id);
  assert.throws(() => homeStarters({ categories: [] }), /Missing starter/);
});

test('the chat code loads once, and again only after a failure', async () => {
  let calls = 0;
  const load = once(async () => { calls += 1; if (calls === 1) throw new Error('offline'); return calls; });
  await assert.rejects(load(), /offline/);
  assert.deepEqual(await Promise.all([load(), load()]), [2, 2]);
  assert.equal(calls, 2);
});

test('the open conversation is kept in history state beside other state', () => {
  const state = rememberConvo({ demo: 'robotics' }, 'c123');
  assert.deepEqual(state, { demo: 'robotics', askConvo: 'c123' });
  assert.equal(rememberedConvo(state), 'c123');
  assert.deepEqual(rememberConvo(state, null), { demo: 'robotics' });
  assert.equal(rememberedConvo(null), null);
  assert.equal(rememberedConvo({ askConvo: 7 }), null);
});

test('share links from the home page open on the Ask page', () => {
  const href = 'https://example.github.io/repo/ko/?demo=robotics#ask';
  assert.equal(shareUrl({ href, path: '/repo/ko/ask/', param: 'thread', id: 'abc' }), 'https://example.github.io/repo/ko/ask/?thread=abc');
  assert.equal(shareUrl({ href: 'https://example.github.io/repo/ask/?q=x', param: 'a', id: 'abc', mock: true }), 'https://example.github.io/repo/ask/?a=abc&mock=1');
});

test('home passes every label the chat reads', () => {
  const used = new Set([...read('../src/lib/ask/chat.mjs').matchAll(/\blabels\.(\w+)/g)].map((m) => m[1]));
  for (const locale of ['en', 'ko']) {
    const labels = chatLabels(locale);
    for (const key of [...used, 'searching', 'rewriting', 'generating']) assert.ok(labels[key], `${locale}: ${key}`);
    assert.equal(labels.errors, askCopy[locale].errors);
  }
  assert.deepEqual(Object.keys(homeCopy.en.chat), Object.keys(homeCopy.ko.chat));
});

test('server errors point to the labs; a rejected question does not', () => {
  class Node {
    constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; }
    append(...nodes) { this.children.push(...nodes); }
    setAttribute(k, v) { this.attrs[k] = v; }
  }
  globalThis.document = { createElement: (tag) => new Node(tag) };
  try {
    const labels = chatLabels('en');
    const help = { href: '#focus-areas', label: 'Browse the labs' };
    const busy = errorNote(new ApiError('busy', 'busy', { retryAfter: 7 }), labels, help);
    assert.equal(busy.attrs.role, 'alert');
    assert.match(busy.children[0].textContent, /busy.*7 seconds/);
    assert.equal(busy.children[1].attrs.href, '#focus-areas');
    assert.equal(errorNote(new ApiError('network'), labels, help).children.length, 2);
    assert.equal(errorNote(new ApiError('bad_request'), labels, help).children.length, 1);
    assert.equal(errorNote(new ApiError('network'), labels).children.length, 1);
  } finally { delete globalThis.document; }
});

test('every weekly update on the home page has a question, reviewed when there is one', () => {
  assert.match(updateQuestion(usecases, 'Dex-DAgger', 'ko'), /Dex-DAgger/);
  assert.equal(updateQuestion(usecases, 'Something Unlisted', 'en'), null);
  for (const locale of ['en', 'ko']) {
    assert.match(homeCopy[locale].askUpdateQuestion, /\{title\}/);
    assert.deepEqual(Object.keys(homeCopy[locale].pathQuestions), Object.keys(homeCopy[locale].pathModes));
  }
});

test('the reading position is dropped with the conversation', () => {
  const state = rememberScroll(rememberConvo({ demo: 'x' }, 'c1'), 812.6);
  assert.deepEqual(state, { demo: 'x', askConvo: 'c1', askScroll: 813 });
  assert.deepEqual(rememberConvo(state, 'c1'), { demo: 'x', askConvo: 'c1' });
  assert.deepEqual(rememberConvo(state, null), { demo: 'x' });
});

test('the ids other pages link to are still on the home page', () => {
  const home = ['Home', 'LabExplorer', 'FrankfurtHome', 'RealityHighresViewer', 'WeeklyEdition', 'RepoTour', 'ask/HomeChat']
    .map((name) => read(`../src/components/${name}.astro`)).join('\n');
  for (const id of ['ask', 'guides', 'focus-areas', 'topics', 'workflows', 'weekly', 'onboarding', 'ecosystem', 'repo-tour', 'falcon-eyes']) {
    assert.equal(home.split(` id="${id}"`).length - 1, 1, id);
  }
  assert.match(home, /id: 'models'/);
  assert.match(home, /frankfurt-3d/);
});
