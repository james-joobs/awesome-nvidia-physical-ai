import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import '../src/lib/figure/figure.js';
import { consumeAsk } from '../src/lib/ask/api.mjs';
import { cleanTalk } from '../src/lib/ask/tab.mjs';
import { linkIcon } from '../src/lib/link-icon.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const { parse, list, place, plan, toText, withText } = globalThis.FalconFigure;
const flow = {
  type: 'flow', title: 'Training loop', caption: 'Simplified.', loop: true,
  nodes: [{ id: 'a', label: 'Isaac Sim', note: 'Simulates.', cite: [1] }, { id: 'b', label: 'Policy' }],
  edges: [{ from: 'a', to: 'b', label: 'observations' }],
};
const compare = { type: 'compare', title: 'Engines', columns: ['PhysX', 'Newton'], rows: [{ label: 'Runs on', cells: ['Isaac Sim', 'Warp'], cite: [2] }, { label: 'Use', cells: ['a', 'b'] }] };
const steps = { type: 'steps', title: 'Order', steps: [{ label: 'Open' }, { label: 'Play', note: 'Press it.' }, { label: 'Check' }] };
const bars = { type: 'bars', title: 'PSNR', unit: 'dB', rows: [{ label: 'Bicubic', value: 36.76, cite: [4] }, { label: 'MeanFlow', value: 1234.5 }] };

test('the four figure types are read; optional parts may be missing', () => {
  for (const raw of [flow, compare, steps, bars]) assert.equal(parse(raw).type, raw.type);
  assert.deepEqual(parse({ ...bars, at: 12, cite: [1, 1] }).cite, [1]);
});

test('anything outside the contract is dropped as a whole', () => {
  const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));
  for (const [why, raw] of Object.entries({
    nothing: null, list: [flow], text: 'flow', type: { ...flow, type: 'mermaid' }, inherited: { ...flow, type: 'constructor' },
    'unknown key': { ...flow, html: '<b>' }, 'unknown node key': { ...flow, nodes: [{ id: 'a', label: 'x', href: 'https://evil.org' }, { id: 'b', label: 'y' }] },
    'long title': { ...flow, title: 'x'.repeat(61) }, 'no title': { ...flow, title: ' ' }, 'long note': { ...steps, steps: [{ label: 'a', note: 'x'.repeat(91) }, { label: 'b' }, { label: 'c' }] },
    'one node': { ...flow, nodes: flow.nodes.slice(0, 1), edges: [] }, 'no edge': { ...flow, edges: [] }, 'lost edge': { ...flow, edges: [{ from: 'a', to: 'z' }] },
    'edge to itself': { ...flow, edges: [{ from: 'a', to: 'a' }] }, 'same edge twice': { ...flow, edges: [flow.edges[0], flow.edges[0]] }, 'same id twice': { ...flow, nodes: [flow.nodes[0], flow.nodes[0]] },
    'eight nodes': { ...flow, nodes: many(8, (i) => ({ id: `n${i}`, label: 'x' })) }, 'odd loop': { ...flow, loop: 'yes' },
    'missing cell': { ...compare, rows: [{ label: 'a', cells: ['x'] }, compare.rows[1]] }, 'four columns': { ...compare, columns: ['a', 'b', 'c', 'd'] },
    'two steps': { ...steps, steps: steps.steps.slice(0, 2) }, 'text value': { ...bars, rows: [{ label: 'a', value: '3' }, bars.rows[1]] }, 'no number': { ...bars, rows: [{ label: 'a', value: NaN }, bars.rows[1]] },
    'odd source': { ...bars, cite: ['1'] }, 'source 0': { ...bars, cite: [0] },
  })) assert.equal(parse(raw), null, why);
});

test('text is one plain line: no control characters, no hidden or reordering marks', () => {
  const out = parse({ ...flow, title: 'a\n\tb\u202Ec\u200B', caption: '<img src=x onerror=1>' });
  assert.equal(out.title, 'a bc');
  assert.equal(out.caption, '<img src=x onerror=1>'); // shown as text
  assert.doesNotMatch(read('../src/lib/figure/figure.js'), /innerHTML|insertAdjacentHTML|outerHTML|document\.write|localStorage|sessionStorage|fetch\(/);
});

test('a figure goes to the start of a line and never into a code block', () => {
  const text = 'One.\n\nTwo is here.\n```\ncode\nmore\n```\nEnd';
  const after = (at) => text.slice(place(text, at));
  assert.ok(after(6).startsWith('Two'));
  assert.ok(after(9).startsWith('```'));
  assert.equal(after(24), 'End');
  assert.equal(after(9999), '');
  assert.equal(after(undefined), '');
  assert.equal(place('🤖🤖\nNext', 5), 5); // UTF-16 units: an emoji counts twice, as on the server
});

test('ranks, branches, joins, loops and skips', () => {
  const nodes = ['s', 'p', 'n', 'v'].map((id) => ({ id, label: id }));
  const map = plan(parse({ type: 'flow', title: 't', nodes, edges: [['s', 'p'], ['s', 'n'], ['p', 'v'], ['n', 'v'], ['s', 'v'], ['v', 's']].map(([from, to]) => ({ from, to })) }));
  assert.deepEqual(map.ranks, [[0], [1, 2], [3]]);
  assert.deepEqual(map.edges.map((edge) => edge.kind), ['down', 'down', 'down', 'down', 'skip']);
  assert.deepEqual(map.edges.map((edge) => edge.named), [false, false, false, false, true]);
  assert.equal(map.loop, true); // the arrow back to the start is the loop

  // `loop` and the arrow back say the same thing: it is drawn, and written, once.
  const both = parse({ ...flow, edges: [...flow.edges, { from: 'b', to: 'a', label: 'joint commands' }] });
  assert.deepEqual([plan(both).edges.length, plan(both).loopLabel], [1, 'joint commands']);
  assert.match(toText(both, 'en'), /2\. Policy\nRepeat from Isaac Sim: joint commands\n/);
  const inner = plan(parse({ ...flow, loop: false, nodes: ['a', 'b', 'c'].map((id) => ({ id, label: id })), edges: [['a', 'b'], ['b', 'c'], ['c', 'b']].map(([from, to]) => ({ from, to })) }));
  assert.deepEqual([inner.edges[2].kind, inner.edges[2].named, inner.loop], ['back', true, false]);
});

test('Korean labels take the right particle', () => {
  const draw = (label) => toText(parse({ type: 'flow', title: 't', nodes: [{ id: 'a', label }, { id: 'b', label: 'x' }], edges: [{ from: 'a', to: 'b' }], loop: true }), 'ko');
  assert.match(draw('정책'), /정책부터 반복/);
  const js = read('../src/lib/figure/figure.js');
  assert.match(js, /back: "\{name\}\{ro\} 되돌아감"/);
});

test('figures are copied as text, at their place in the answer', () => {
  assert.equal(toText(parse(flow), 'ko'), 'Training loop\n1. Isaac Sim: Simulates. [1]\n   → Policy: observations\n2. Policy\nIsaac Sim부터 반복\nSimplified.\n(AI가 그린 그림입니다. 출처와 함께 확인하세요.)');
  assert.match(toText(parse(compare), 'en'), /Runs on \[2\]\n {3}PhysX: Isaac Sim\n {3}Newton: Warp/);
  assert.match(toText(parse(bars), 'en'), /Bicubic: 36\.76 dB \[4\]\nMeanFlow: 1,234\.5 dB/);
  assert.equal(withText('First.\n\nLast.', [{ at: 8, ...steps }], 'en'), 'First.\n\nOrder\n1. Open\n2. Play: Press it.\n3. Check\n(Drawn by AI. Check it against the sources.)\n\nLast.');
  assert.equal(withText('As before.', undefined, 'en'), 'As before.');
  assert.equal(list([{ at: 0, type: 'x' }, { at: 0, ...steps }, { at: 1, ...flow }], 'abc').length, 1);
});

test('the stream hands a figure over and survives a broken one', async () => {
  const frames = [['visual', '{"type":"flow",'], ['visual', JSON.stringify({ at: 0, ...flow })], ['picture', '{}'], ['done', '{}']];
  const body = frames.map(([event, data]) => `event: ${event}\ndata: ${data}\n\n`).join('');
  const seen = [];
  await consumeAsk(new Blob([body]).stream(), { onVisual: (raw) => seen.push(raw) });
  assert.equal(seen.length, 1);
  assert.equal(parse(seen[0]).title, 'Training loop');
});

test('the tab keeps figures with their answers, within a size limit', () => {
  const turn = (visuals) => cleanTalk({ id: 'c', turns: [{ q: 'q', visuals }] }).turns[0].visuals;
  assert.equal(turn([flow]).length, 1);
  assert.deepEqual(turn(['x'.repeat(13000)]), []);
  assert.deepEqual(turn('no'), []);
  assert.deepEqual(turn(undefined), []);
});

test('official logos are unchanged files and mark only links to their owners', () => {
  const sha = (name) => createHash('sha256').update(readFileSync(new URL(`../src/assets/brands/${name}`, import.meta.url))).digest('hex');
  assert.equal(sha('github-invertocat.svg'), '693d7abe6f899646cc2e96856723b45e95f71885a54910b2749f6decdf7e1ee1');
  assert.equal(sha('github-invertocat-white.svg'), 'ccd84c89b1056345608fc3489357f8acc7397e49a3cdc2d418b6c8016911d47b');
  assert.equal(sha('huggingface-logo.svg'), '942cad1ccda905ac5a659dfd2d78b344fccfb84a8a3ac3721e08f488205638a0');
  assert.deepEqual(['https://github.com/a/b', 'https://huggingface.co/a', 'https://github.com.evil.org/', 'https://nvidia.com/'].map(linkIcon), ['github', 'huggingface', 'external', 'external']);
});
