import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { homeStarters } from '../src/lib/ask/starters.mjs';
import { once } from '../src/lib/ask/panel-entry.mjs';
import { ApiError } from '../src/lib/ask/api.mjs';
import { errorNote, shareUrl } from '../src/lib/ask/chat.mjs';
import { askCopy } from '../src/lib/ask/copy.mjs';
import { publicUsecases, updateQuestion } from '../src/lib/ask/public-content.mjs';
import { companyFacts, privacyUrl } from '../src/lib/company.mjs';
import { homeCopy } from '../src/lib/home.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const usecases = publicUsecases(JSON.parse(read('../src/data/ask/usecases.json')));

test('first questions are whole sentences that the chat can take as they are', () => {
  assert.equal(homeStarters.en.length, homeStarters.ko.length);
  for (const q of [...homeStarters.en, ...homeStarters.ko]) assert.ok(q.length <= 120 && /[.?!]$/.test(q), q);
});

test('the chat code loads once, and again only after a failure', async () => {
  let calls = 0;
  const load = once(async () => { calls += 1; if (calls === 1) throw new Error('offline'); return calls; });
  await assert.rejects(load(), /offline/);
  assert.deepEqual(await Promise.all([load(), load()]), [2, 2]);
  assert.equal(calls, 2);
});

test('share links from the home page open on the Ask page', () => {
  const href = 'https://example.github.io/repo/ko/?demo=robotics#ask';
  assert.equal(shareUrl({ href, path: '/repo/ko/ask/', param: 'thread', id: 'abc' }), 'https://example.github.io/repo/ko/ask/?thread=abc');
  assert.equal(shareUrl({ href: 'https://example.github.io/repo/ask/?q=x', param: 'a', id: 'abc', mock: true }), 'https://example.github.io/repo/ask/?a=abc&mock=1');
});

test('server errors point to the labs; a rejected question does not', () => {
  class Node {
    constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; }
    append(...nodes) { this.children.push(...nodes); }
    setAttribute(k, v) { this.attrs[k] = v; }
  }
  globalThis.document = { createElement: (tag) => new Node(tag) };
  try {
    const labels = askCopy.en;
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

test('the ids other pages link to are still on the home page', () => {
  const home = ['Home', 'LabExplorer', 'FrankfurtHome', 'RealityHighresViewer', 'WeeklyEdition', 'RepoTour', 'ask/HomeChat']
    .map((name) => read(`../src/components/${name}.astro`)).join('\n');
  for (const id of ['ask', 'guides', 'focus-areas', 'topics', 'workflows', 'weekly', 'onboarding', 'ecosystem', 'repo-tour', 'falcon-eyes']) {
    assert.equal(home.split(` id="${id}"`).length - 1, 1, id);
  }
  assert.match(home, /id: 'models'/);
  assert.match(home, /frankfurt-3d/);
});

test('every label the chat, the panel and the tutor card read exists in both languages', () => {
  const files = ['chat', 'panel', 'coach'].map((name) => read(`../src/lib/ask/${name}.mjs`)).join('\n');
  const used = new Set([...files.matchAll(/\blabels\.(\w+)/g)].map((m) => m[1]));
  assert.ok(used.size > 40);
  for (const locale of ['en', 'ko']) for (const key of [...used, 'searching', 'rewriting', 'generating']) assert.ok(askCopy[locale][key], `${locale}: ${key}`);
  assert.deepEqual(Object.keys(askCopy.en), Object.keys(askCopy.ko));
  assert.deepEqual(Object.keys(homeCopy.en.chat), Object.keys(homeCopy.ko.chat));
});

test('share links keep the guide they belong to', () => {
  const href = 'https://example.github.io/repo/labs/physics/?x=1#run';
  assert.equal(shareUrl({ href, path: '/repo/experts/?expert=sim-physics', param: 'thread', id: 'abc' }), 'https://example.github.io/repo/experts/?expert=sim-physics&thread=abc');
});

test('a question sent while the tutor is still loading waits for it', () => {
  // Real failure: on a slow connection the question was sent before a partner was set, and no answer came.
  const panel = read('../src/lib/ask/panel.mjs');
  assert.match(panel, /hold: \(\) => \{ if \(!becoming && partner\) return false; sendLater = true; return true; \}/);
  assert.match(read('../src/lib/ask/boot.mjs'), /hold: opts\.hold/);
  assert.match(read('../src/lib/ask/chat.mjs'), /if \(opts\.hold\?\.\(\)\) return false/);
  assert.equal(panel.match(/await become\(/g).length, 2, 'partners change through turnTo(), which sends the waiting question');
});

test('every page links to the privacy policy and the terms', () => {
  const base = read('../src/layouts/Base.astro');
  assert.match(base, /company\.links\.map/);
  for (const locale of ['en', 'ko']) {
    const { links, name, facts, copyright, nvidia } = companyFacts(locale);
    assert.ok(links.length >= 3 && links.every(({ label, href }) => label && href.startsWith('https://falconoon.com/')));
    assert.match(privacyUrl(locale), /\/privacy$/);
    assert.equal(links.filter(({ emphasis }) => emphasis).length, 1);
    assert.ok(name && copyright && nvidia.includes('NVIDIA'));
    assert.deepEqual(['ceo', 'registration', 'address', 'email'].filter((id) => !facts.some((fact) => fact.id === id)), []);
    assert.ok(facts.every(({ label, value }) => label && value), 'a fact without a value is left out');
  }
});

test('interface texts speak about the visitor, not about our servers', () => {
  const texts = (value) => (typeof value === 'string' ? [value] : Object.values(value).flatMap(texts));
  for (const locale of ['en', 'ko']) for (const text of [...texts(askCopy[locale]), ...texts(homeCopy[locale])]) {
    assert.doesNotMatch(text, /\bservers?\b|서버|relay|중계|proxy|not connected|연결되지 않았/i, text);
  }
});
