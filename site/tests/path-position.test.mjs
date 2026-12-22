import test from 'node:test';
import assert from 'node:assert/strict';
import { currentPosition } from '../src/lib/learning-position.mjs';
import { courses, pathPositions } from '../src/lib/learning.mjs';
import { readProgress, saveProgress } from '../src/lib/progress.mjs';

const positions = [
  { slug: 'worlds', routes: ['labs/w#explore'] },
  { slug: 'worlds', routes: ['labs/w#run'] },
  { slug: 'driving', routes: ['labs/w#explore'] },
];

test('a lab shows the step the reader opened, then the first one not done', () => {
  const pick = (options) => positions.indexOf(currentPosition(positions, options));
  assert.equal(pick({}), 0);
  assert.equal(pick({ route: 'labs/w#run' }), 1);
  assert.equal(pick({ done: () => ['labs/w#explore'] }), 1);
  assert.equal(pick({ done: () => ['labs/w#explore', 'labs/w#run'] }), 0);
  assert.equal(pick({ slug: 'driving' }), 2);
  assert.equal(pick({ slug: 'unrelated' }), 0);
  assert.equal(currentPosition([]), null);
});

test('marking a step on a lab page keeps the marks made on the path page', () => {
  const data = new Map();
  const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const all = ['a#1', 'a#2', 'b'];
  saveProgress(store, 'worlds', ['b']);
  const marked = readProgress(store, 'worlds', all);
  saveProgress(store, 'worlds', all.filter((route) => route === 'a#1' || marked.includes(route)));
  assert.deepEqual(readProgress(store, 'worlds', all), ['a#1', 'b']);
});

test('paths know which of their steps a page covers', () => {
  const at = (page) => pathPositions(page).map((p) => [p.key, p.last ?? null, p.next?.route ?? null]);
  assert.deepEqual(at('labs/gr00t-placement'), [['robot-policies:0', 3, 'labs/robot-motion']]);
  assert.deepEqual(at('labs/worldgen-scenes'), [
    ['world-models:0', 0, 'labs/spatial-reconstruction#explore'],
    ['world-models:2', 2, 'labs/worldgen-isaac#run'],
  ]);
  assert.deepEqual(pathPositions('labs/world-driving').map((p) => p.course.slug), ['world-models', 'driving-evaluation']);
  assert.deepEqual(at('labs/replicator-outputs'), [['simulation-data:advanced', null, null]]);
  assert.deepEqual(at('labs/warp-particles'), []);
  for (const course of courses) assert.equal(pathPositions(course.lessons.at(-1).route.split('#')[0]).find((p) => p.course === course && p.last === course.lessons.length - 1).next, null);
});
