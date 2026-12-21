// The Ask content sync step (scripts/sync-ask-content.mjs) and the committed copies it writes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncAskContent, PROMPT_ONLY } from '../scripts/sync-ask-content.mjs';

const DATA = fileURLToPath(new URL('../src/data/ask/', import.meta.url));
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2));
const l = (en, ko = en) => ({ en, ko });

/** Finds prompt-only keys anywhere in a JSON value. */
function promptKeys(value, path = '$') {
  if (Array.isArray(value)) return value.flatMap((v, i) => promptKeys(v, `${path}[${i}]`));
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => [...(PROMPT_ONLY.includes(k) ? [`${path}.${k}`] : []), ...promptKeys(v, `${path}.${k}`)]);
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'ask-sync-'));
  const src = join(root, 'content');
  const dst = join(root, 'out');
  mkdirSync(join(src, 'experts'), { recursive: true });
  mkdirSync(join(src, 'tutor'), { recursive: true });
  cpSync(DATA, dst, { recursive: true });
  const physics = read(join(DATA, 'tutor', 'physics.json'));
  write(join(src, 'tutor', 'physics.json'), { ...physics, voice: l('secret') });
  write(join(src, 'usecases.json'), {
    version: 1,
    categories: [{ id: 'simulation', emoji: '🧪', title: l('Simulation', '시뮬레이션'), desc: l('d'), cards: [
      { id: 'sim-ask', emoji: '🧪', title: l('Why float', '왜 떠요'), desc: l('d'), mode: 'expert', target: 'sim-physics', q: l('Why?', '왜요?') },
      { id: 'sim-tutor', emoji: '🧪', title: l('Physics lab', '물리 실습'), desc: l('d'), mode: 'tutor', target: 'physics', q: l('Start', '시작') },
    ] }],
  });
  write(join(src, 'experts', 'sim-physics.json'), {
    id: 'sim-physics', version: 1, name: l('Simulation & Physics Instructor', '시뮬레이션·물리 강사'), role: 'Teaches simulation',
    domain: 'simulation', domains: ['simulation'], emoji: '🧪', tagline: l('Colliders and solvers', '충돌체와 솔버'),
    focus_tags: ['PhysX'], source_filter: { source_types: ['guide'], domains: ['simulation'] },
    voice: l('calm'), do: { en: ['cite'], ko: ['인용'] }, dont: { en: ['guess'], ko: ['추측'] },
    recommend_labs: ['physics', 'not-a-lab'], starter_questions: { en: ['a', 'b', 'c', 'd'], ko: ['가', '나', '다', '라'] },
    disclaimer: l('An AI guide, not a real person.', 'AI 안내자이며 실제 사람이 아닙니다.'),
  });
  return { src, dst };
}

test('without ASK_CONTENT_DIR the sync step keeps the committed copies', async () => {
  const notes = [];
  const result = await syncAskContent({ src: '', dst: DATA, log: (m) => notes.push(m) });
  assert.equal(result.skipped, true);
  assert.match(notes.join('\n'), /ASK_CONTENT_DIR/);
});

test('sync copies content, strips prompt-only fields and keeps site-only expert fields', async () => {
  const { src, dst } = fixture();
  const before = read(join(dst, 'experts.json')).experts.find((e) => e.id === 'sim-physics');
  const result = await syncAskContent({ src, dst, log() {} });
  assert.deepEqual([result.experts, result.tutor, result.cards], [1, 1, 2]);
  const experts = read(join(dst, 'experts.json'));
  assert.deepEqual(promptKeys(experts), []);
  const sim = experts.experts[0];
  assert.equal(sim.id, 'sim-physics');
  assert.equal('source_filter' in sim || 'role' in sim, false);
  assert.deepEqual(sim.about, before.about);
  assert.deepEqual(sim.recommend_labs, ['physics']);
  assert.equal(sim.pages[0].path, 'labs/physics');
  assert.equal(experts.disclaimer.en, 'An AI guide, not a real person.');
  assert.deepEqual(readdirSync(join(dst, 'tutor')), ['physics.json']);
  assert.deepEqual(promptKeys(read(join(dst, 'tutor', 'physics.json'))), []);
  const usecases = read(join(dst, 'usecases.json'));
  assert.equal(usecases.categories[0].icon, 'cube');
});

test('sync output is deterministic', async () => {
  const { src, dst } = fixture();
  await syncAskContent({ src, dst, log() {} });
  const first = readFileSync(join(dst, 'experts.json'), 'utf8');
  await syncAskContent({ src, dst, log() {} });
  assert.equal(readFileSync(join(dst, 'experts.json'), 'utf8'), first);
  assert.ok(first.endsWith('}\n'));
});

test('sync refuses content with an unknown tutor target and writes nothing', async () => {
  const { src, dst } = fixture();
  const u = read(join(src, 'usecases.json'));
  u.categories[0].cards[1].target = 'missing-lab';
  write(join(src, 'usecases.json'), u);
  const before = readFileSync(join(dst, 'usecases.json'), 'utf8');
  await assert.rejects(syncAskContent({ src, dst, log() {} }), /missing-lab/);
  assert.equal(readFileSync(join(dst, 'usecases.json'), 'utf8'), before);
});

test('committed Ask content has no prompt-only fields', () => {
  const files = ['experts.json', 'usecases.json', ...readdirSync(join(DATA, 'tutor')).map((f) => `tutor/${f}`)];
  for (const file of files) assert.deepEqual(promptKeys(read(join(DATA, file))), [], file);
});
