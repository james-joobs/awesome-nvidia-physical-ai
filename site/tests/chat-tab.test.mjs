import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { partnerFor } from '../src/lib/ask/panel-entry.mjs';
import { cleanTalk, createTab, parsePartner, partnerKey } from '../src/lib/ask/tab.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const memory = (limit = Infinity) => {
  const data = new Map();
  return { data, getItem: (k) => data.get(k) ?? null, removeItem: (k) => data.delete(k), setItem(k, v) { if (v.length > limit) throw new Error('quota'); data.set(k, v); } };
};
const talk = (id, q = 'Q?') => ({ id, title: q, turns: [{ q, a: null, text: 'A', sources: [], state: 'done' }] });

test('each partner keeps its own conversation in the tab', () => {
  const store = memory();
  const tab = createTab(store);
  assert.deepEqual(tab.partner, { mode: 'ask', target: null });
  tab.save('ask', talk('c1'));
  tab.save('tutor:physics', talk('c2', 'Hint?'));
  tab.partner = { mode: 'tutor', target: 'physics' };
  tab.open = true;
  const next = createTab(store); // the next page
  assert.equal(next.open, true);
  assert.equal(partnerKey(next.partner), 'tutor:physics');
  assert.equal(next.talk('ask').id, 'c1');
  assert.equal(next.talk('tutor:physics').turns[0].q, 'Hint?');
  next.save('ask', null);
  assert.equal(createTab(store).talk('ask'), null);
});

test('damaged or blocked storage is no conversation, and a full one drops the oldest', () => {
  assert.equal(createTab({ getItem: () => '{oops', setItem() {} }).open, false);
  const blocked = createTab({ getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } });
  blocked.save('ask', talk('c1'));
  assert.equal(blocked.talk('ask').id, 'c1');
  const small = createTab(memory(700));
  small.partner = { mode: 'ask', target: null };
  small.save('expert:sim-physics', talk('old', 'x'.repeat(200)));
  small.save('ask', talk('new', 'y'.repeat(200)));
  assert.equal(small.talk('expert:sim-physics'), null);
  assert.equal(small.talk('ask').id, 'new');
});

test('stored turns are checked before they are shown', () => {
  assert.equal(cleanTalk({ id: 'c', turns: [{ q: '' }] }), null);
  const clean = cleanTalk({ id: 'c', turns: [{ q: 'x'.repeat(900), a: '../../etc', text: 5, sources: 'no', followups: [1, 'ok'], state: 'weird' }] }).turns[0];
  assert.deepEqual([clean.q.length, clean.a, clean.text, clean.sources, clean.followups, clean.state], [500, null, '', [], ['ok'], 'done']);
  for (const bad of ['', 'tutor:', 'tutor:../x', 'admin:x', 'expert:A', null]) assert.equal(parsePartner(bad), null, String(bad));
});

test('links open the right partner in place, and other addresses are left alone', () => {
  const here = { origin: 'https://x.org', root: '/repo/ko/', lab: 'physics' };
  const to = (path) => { const p = partnerFor(new URL(path, 'https://x.org'), here); return p && partnerKey(p); };
  assert.equal(to('/repo/ko/ask/'), 'ask');
  assert.equal(to('/repo/ko/experts/?expert=sim-physics#guide-sim-physics'), 'expert:sim-physics');
  assert.equal(to('/repo/ko/experts/#guide-learning-mentor'), 'expert:learning-mentor');
  assert.equal(to('/repo/ko/tutor/physics/'), 'tutor:physics');
  for (const path of ['/repo/ko/tutor/microduck/', '/repo/ko/ask/?q=x', '/repo/ko/experts/', '/repo/ask/', '/repo/tutor/physics/', '/repo/ko/tutor/', 'https://evil.org/repo/ko/ask/']) assert.equal(to(path), null, path);
});

test('the conversation stays out of the page flow', () => {
  const base = read('../src/layouts/Base.astro');
  assert.ok(base.indexOf('<ChatPanel') > base.indexOf('</main>'), 'the panel sits outside main');
  assert.match(base, /page !== 'ask'/);
  assert.match(read('../src/components/ask/HomeChat.astro'), /data-hold-height/);
  // The chat itself loads on first use.
  assert.doesNotMatch(read('../src/lib/ask/panel-entry.mjs'), /^import .*(boot|chat|panel|coach)\.mjs/m);
});
