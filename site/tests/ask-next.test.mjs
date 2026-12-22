import test from 'node:test';
import assert from 'node:assert/strict';
import { nextSteps, normalizeSources, plainText } from '../src/lib/ask/sources.mjs';

const site = 'https://example.github.io/awesome-nvidia-physical-ai/';
const ctx = { locale: 'ko', base: '/awesome-nvidia-physical-ai/', siteUrl: site };
const pages = {
  'labs/physics': { title: '눈으로 확인하는 물리', image: '/x/physics.jpg', tutor: true },
  'labs/carla-ego': { title: '운전자 시점', tutor: false },
};
const sources = normalizeSources([
  { n: 1, source_type: 'lab', title: 'Physics', url: `${site}labs/physics/#run` },
  { n: 2, source_type: 'research', title: 'Paper', url: 'https://arxiv.org/abs/1' },
  { n: 3, source_type: 'lab', title: 'Physics again', url: `${site}ko/labs/physics/#verify` },
  { n: 4, source_type: 'guide', title: 'Isaac Lab', url: `${site}tools/isaac-lab/#example` },
  { n: 5, source_type: 'lab', title: 'CARLA', url: `${site}labs/carla-ego/` },
  { n: 6, source_type: 'workflow', title: 'AlpaSim', url: `${site}workflows/alpasim-closed-loop/` },
  { n: 7, source_type: 'weekly', title: 'News', url: `${site}weekly/2026-12-11/` },
  { n: 8, source_type: 'guide', title: 'On GitHub', url: 'https://github.com/x/y/blob/main/docs/en/alpasim.md' },
], ctx);

test('cards follow citation order, once per page, at most three', () => {
  const steps = nextSteps(sources, 'A [5]. B [2, 3]. C [1] [7] [8]. D [4]. E [6].', { ...ctx, pages });
  assert.deepEqual(steps.map((s) => s.title), ['운전자 시점', '눈으로 확인하는 물리', 'Isaac Lab']);
  assert.deepEqual(steps.map((s) => s.kind), ['lab', 'lab', 'guide']);
  assert.equal(steps[1].href, '/awesome-nvidia-physical-ai/ko/labs/physics/');
  assert.equal(steps[1].tutor, '/awesome-nvidia-physical-ai/ko/tutor/physics/');
  assert.equal(steps[0].tutor, '');
  assert.equal(steps[2].image, '');
});

test('no cards without a cited lab or guide', () => {
  assert.deepEqual(nextSteps(sources, 'Only a paper [2] and news [7].', { ...ctx, pages }), []);
  assert.deepEqual(nextSteps(sources, 'No citations.', { ...ctx, pages }), []);
});

test('excerpts read as plain text and keep code intact', () => {
  assert.equal(plainText('Run `check.py` and **compare** [the lab](../labs/a.md) \\ --plan'), 'Run check.py and compare the lab --plan');
  assert.equal(plainText('## Verify\nA* search uses __init__ # note'), 'Verify A* search uses __init__ # note');
  assert.equal(plainText('[Gaussian splatting](https://en.wikipedia.org/wiki/Gaussian_(x)) done'), 'Gaussian splatting done');
  const [src] = normalizeSources([{ n: 1, source_type: 'lab', title: '`GR00T`', section: '**Run**', snippet: '`a`', path: 'labs/a' }], ctx);
  assert.deepEqual([src.title, src.section, src.snippet, src.path], ['GR00T', 'Run', 'a', 'labs/a']);
});
