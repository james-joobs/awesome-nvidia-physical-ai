import test from 'node:test';
import assert from 'node:assert/strict';
import { readProgress, saveProgress } from '../src/lib/progress.mjs';

test('course progress scopes, reorders and prunes lesson anchors', () => {
  const data = new Map();
  const store = { getItem: k => data.get(k), setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) };
  saveProgress(store, 'robot', ['lab#a','lab#b','old']);
  assert.deepEqual(readProgress(store,'robot',['lab#b','lab#c','lab#a']),['lab#b','lab#a']);
  assert.deepEqual(readProgress(store,'driving',['lab#a']),[]);
  saveProgress(store, 'robot', []);
  assert.equal(data.size,0);
});
