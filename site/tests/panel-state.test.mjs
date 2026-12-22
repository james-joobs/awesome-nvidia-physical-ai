import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { activeConvo, openState, savedScroll, setActiveConvo, withOpen, withScroll } from '../src/lib/ask/panel-state.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the history entry says whether the panel is open, beside other state', () => {
  const open = withOpen({ demo: 'x' }, 'pushed');
  assert.equal(openState(open), 'pushed');
  assert.equal(openState({ askPanel: 'nonsense' }), null);
  const scrolled = withScroll(open, 812.4, 90.6);
  assert.deepEqual(savedScroll(scrolled), [812, 91]);
  assert.equal(savedScroll({ askPanelScroll: ['a', 1] }), null);
  assert.deepEqual(withOpen(scrolled, null), { demo: 'x' });
  assert.equal(savedScroll(withOpen(scrolled, 'open')), null);
  assert.equal(openState(null), null);
});

test('the active conversation lasts for the tab and survives blocked storage', () => {
  const data = new Map();
  const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  setActiveConvo(store, 'c1');
  assert.equal(activeConvo(store), 'c1');
  setActiveConvo(store, null);
  assert.equal(activeConvo(store), null);
  assert.equal(activeConvo(null), null);
  assert.doesNotThrow(() => setActiveConvo(null, 'c1'));
});

test('the conversation stays out of the page flow', () => {
  const base = read('../src/layouts/Base.astro');
  assert.ok(base.indexOf('<slot name="panel" />') > base.indexOf('</main>'), 'the panel sits outside main');
  for (const page of ['Home', 'VideoLab', 'Guide']) assert.match(read(`../src/components/${page}.astro`), /<ChatPanel slot="panel"/);
  const home = read('../src/components/ask/HomeChat.astro');
  assert.match(home, /data-hold-height/);
  assert.doesNotMatch(home, /bootChat|data-new-chat/);
  // The chat itself loads on first use.
  assert.doesNotMatch(read('../src/lib/ask/panel-entry.mjs'), /^import .*(boot|chat|panel)\.mjs/m);
});
