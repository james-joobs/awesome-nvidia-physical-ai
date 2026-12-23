import test from 'node:test';
import assert from 'node:assert/strict';
import { arrival, searchStats } from '../src/lib/insight/search-stats.mjs';
import { event, h, page } from './dom.mjs';

function setup(t, where = 'site') {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  page('https://learn.falconoon.com/ko/search/');
  const sent = [];
  const input = h('input');
  const stats = searchStats(where, input, { send: (name, data) => sent.push([name, data]), active: () => true });
  return { sent, stats, input, wait: (ms) => t.mock.timers.tick(ms) };
}
const search = (q, results, where = 'site') => ['search', { q, where, results }];

test('a search counts once, when typing has stopped', (t) => {
  const { sent, stats, wait } = setup(t);
  for (const [q, n] of [['B', 40], ['Bo', 12], ['Bosch', 3]]) { stats.show(q, n); wait(400); }
  assert.deepEqual(sent, []);
  wait(1100);
  assert.deepEqual(sent, [search('Bosch', 3)]);
  stats.show('Bosch', 1); wait(2000); // another filter
  stats.show('', 0); wait(2000);
  stats.show('bosch ', 3); wait(2000);
  assert.equal(sent.length, 1);
  stats.show('Isaac', 9); wait(2000);
  assert.deepEqual(sent[1], search('Isaac', 9));
});

test('Korean being composed is not a finished search', (t) => {
  const { sent, stats, input, wait } = setup(t);
  stats.show('보', 7); // the first syllable was committed, the second is being written
  input.dispatchEvent(event('compositionstart'));
  wait(5000);
  assert.deepEqual(sent, []);
  stats.show('보쉬', 2); // compositionend
  wait(1500);
  assert.deepEqual(sent, [search('보쉬', 2)]);
});

test('opening a result counts the search first, then the rank', (t) => {
  const { sent, stats, wait } = setup(t);
  stats.show('Bosch', 3);
  stats.opened(2, '/ko/industry-cases/bosch/?q=SECRET#x');
  stats.opened(1, 'https://example.org/a');
  wait(5000);
  assert.deepEqual(sent, [search('Bosch', 3),
    ['search_click', { q: 'Bosch', where: 'site', rank: 2, to: '/ko/industry-cases/bosch/' }],
    ['search_click', { q: 'Bosch', where: 'site', rank: 1, to: 'example.org' }]]);
});

test('a query that came with the address is not counted again', (t) => {
  const from = (type, referrer = '') => arrival('Bosch', { type, referrer, origin: 'https://learn.falconoon.com' });
  assert.equal(from('navigate'), 'new');
  assert.equal(from('reload'), 'counted');
  assert.equal(from('back_forward'), 'counted');
  assert.equal(from('navigate', 'https://learn.falconoon.com/search/?q=Bosch'), 'counted'); // the language switch
  assert.equal(from('navigate', 'https://learn.falconoon.com/ko/search/'), 'linked');
  assert.equal(from('navigate', 'https://www.example.org/'), 'new');
  const { sent, stats, wait } = setup(t, 'catalog');
  stats.show('Bosch', 3, { known: true }); wait(2000);
  stats.show('Isaac Sim', 1, { hold: true }); wait(2000);
  assert.deepEqual(sent, []);
  stats.opened(1, 'https://example.org/');
  assert.deepEqual(sent.map(([name]) => name), ['search', 'search_click']);
});

test('personal details in a search are masked', (t) => {
  const { sent, stats, wait } = setup(t);
  stats.show('me@example.org 010-1234-5678 https://example.org/x', 0); wait(1500);
  assert.equal(sent[0][1].q, '[email] [number] [link]');
});

test('nothing is kept while statistics are off', (t) => {
  const { wait } = setup(t);
  const sent = [];
  const stats = searchStats('site', h('input'), { send: (...args) => sent.push(args), active: () => false });
  stats.show('Bosch', 3); wait(5000); stats.opened(1, '/x');
  assert.deepEqual(sent, []);
});
