// Ask API v1 contract on the client side: tutor control events, tutor request
// fields, search parameters, expert disclosure and fallback in the sample backend.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { askPayload, consumeAsk, searchQuery, stripTutorTag, tutorEvent } from '../src/lib/ask/api.mjs';
import { createMock } from '../src/lib/ask/mock.mjs';
import { publicTutor } from '../src/lib/ask/public-content.mjs';
import { applyTutorAction, startPlace, tutorOpening, placeScope } from '../src/lib/ask/tutor-progress.mjs';

const memoryStorage = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
};
const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const streamFrom = (...chunks) => new ReadableStream({
  start(c) { for (const chunk of chunks) c.enqueue(new TextEncoder().encode(chunk)); c.close(); },
});
globalThis.localStorage = memoryStorage();

/** Runs one mock ask and collects every handler call. */
async function collect(call) {
  const out = { text: '', meta: null, tutor: null, followups: null, done: null };
  await call({
    onMeta: (m) => { out.meta = m; }, onSources() {}, onStatus() {}, onQuality() {},
    onDelta: (t) => { out.text += t; }, onTutor: (e) => { out.tutor = e; },
    onFollowups: (f) => { out.followups = f; }, onDone: (d) => { out.done = d; },
  });
  return out;
}

test('tutor events are normalized; a bad action becomes an invalid wait', () => {
  assert.deepEqual(tutorEvent({ action: 'advance', valid: true }), { action: 'advance', valid: true, correct: null });
  assert.deepEqual(tutorEvent({ action: 'quiz', valid: true, correct: false }), { action: 'quiz', valid: true, correct: false });
  assert.deepEqual(tutorEvent({ action: 'explode' }), { action: 'wait', valid: false, correct: null });
  assert.deepEqual(tutorEvent(null), { action: 'wait', valid: false, correct: null });
});

test('consumeAsk passes the tutor event to onTutor', async () => {
  let seen = null;
  await consumeAsk(streamFrom(
    'event: token\ndata: {"t":"ok"}\n\n',
    'event: tutor\ndata: {"action":"hint","valid":true}\n\n',
    'event: done\ndata: {"answer_id":null}\n\n',
  ), { onTutor: (e) => { seen = e; } });
  assert.deepEqual(seen, { action: 'hint', valid: true, correct: null });
});

test('a control tag that leaks into the text is removed', () => {
  assert.equal(stripTutorTag('Good.\n<tutor action="advance"/>'), 'Good.');
  assert.equal(stripTutorTag('Try again <tutor action="quiz" correct="false" />\n'), 'Try again');
  assert.equal(stripTutorTag('Use `<tutor>` in prose'), 'Use `<tutor>` in prose');
});

test('tutor requests carry phase, step and index', () => {
  const step = askPayload({ q: 'why', phase: 'step', step: 's2' });
  assert.equal(step.phase, 'step');
  assert.equal(step.step, 's2');
  assert.equal('index' in step, false);
  const quiz = askPayload({ q: 'b', phase: 'quiz', index: 1 });
  assert.deepEqual([quiz.phase, quiz.index, 'step' in quiz], ['quiz', 1, false]);
  const bad = askPayload({ q: 'x', phase: 'later', index: -1, step: '../s1' });
  assert.equal('phase' in bad || 'index' in bad || 'step' in bad, false);
});

test('ask filters: domain aliases map to API names, lang only when set', () => {
  const body = askPayload({ q: 'x', filters: { domain: 'driving', lang: 'ko', source_type: ['guide', 'nope!'] } });
  assert.equal(body.domain, 'autonomous-driving');
  assert.equal(body.lang, 'ko');
  assert.deepEqual(body.source_type, ['guide']);
  assert.equal('lang' in askPayload({ q: 'x', filters: { lang: 'all' } }), false);
});

test('search query follows the documented filters', () => {
  const qs = new URLSearchParams(searchQuery({
    q: 'GR00T', k: 50, offset: 20, source_type: ['research', 'video', 'bogus'], lang: 'en', domain: 'simulation',
    status: ['merged', 'pending', 'other'], speaker: 'Jane Doe', sort: 'newest', group: 'doc',
  }));
  assert.equal(qs.get('q'), 'GR00T');
  assert.equal(qs.get('k'), '30');
  assert.equal(qs.get('offset'), '20');
  assert.equal(qs.get('source_type'), 'research,video');
  assert.equal(qs.get('lang'), 'en');
  assert.equal(qs.get('domain'), 'physics');
  assert.equal(qs.get('status'), 'merged,pending');
  assert.equal(qs.get('speaker'), 'Jane Doe');
  assert.equal(qs.get('sort'), 'newest');
  assert.equal(qs.get('group'), 'doc');
  const grouped = new URLSearchParams(searchQuery({ q: 'x', offset: 150, group: 'doc' }));
  assert.equal(grouped.get('offset'), '90');
  const plain = new URLSearchParams(searchQuery({ q: 'x', sort: 'random', lang: 'all' }));
  assert.deepEqual([...plain.keys()], ['q']);
  assert.throws(() => searchQuery({ q: '  ' }), /q/);
});

const flow = publicTutor(json('../src/data/ask/tutor/physics.json'));
const counts = { prereqs: flow.prerequisites.length, steps: flow.steps.map((s) => s.id), quiz: flow.quiz.length };

test('the tutor starts with prerequisites, or with the first step when there are none', () => {
  assert.deepEqual(startPlace(counts), { phase: 'prereq', index: 0, step: 's1' });
  assert.deepEqual(startPlace({ ...counts, prereqs: 0 }), { phase: 'step', index: 0, step: 's1' });
});

test('advance walks prerequisites, then steps, then opens the quiz', () => {
  let place = startPlace(counts);
  for (let i = 0; i < counts.prereqs; i += 1) place = applyTutorAction(place, { action: 'advance' }, counts).place;
  assert.deepEqual(place, { phase: 'step', index: 0, step: 's1' });
  const r = applyTutorAction(place, { action: 'advance' }, counts);
  assert.deepEqual([r.place.step, r.completedStep], ['s2', 's1']);
  place = { phase: 'step', index: 0, step: counts.steps.at(-1) };
  const last = applyTutorAction(place, { action: 'advance' }, counts);
  assert.deepEqual(last.place, { phase: 'quiz', index: 0, step: counts.steps.at(-1) });
  assert.equal(last.completedStep, counts.steps.at(-1));
});

test('quiz records the result and ends with done; hint and wait stay put', () => {
  const quiz0 = { phase: 'quiz', index: 0, step: 's4' };
  const r = applyTutorAction(quiz0, { action: 'quiz', correct: true }, counts);
  assert.deepEqual([r.place.index, r.quiz], [1, { index: 0, correct: true }]);
  const end = applyTutorAction({ ...quiz0, index: counts.quiz - 1 }, { action: 'quiz', correct: false }, counts);
  assert.equal(end.place.phase, 'done');
  assert.equal(applyTutorAction(quiz0, { action: 'done' }, counts).place.phase, 'done');
  const step = { phase: 'step', index: 0, step: 's2' };
  assert.deepEqual(applyTutorAction(step, { action: 'hint' }, counts), { place: step, hint: true, completedStep: null, quiz: null });
  assert.deepEqual(applyTutorAction(step, { action: 'wait', valid: false }, counts).place, step);
});

test('history scope separates each prerequisite, step and quiz question', () => {
  assert.equal(placeScope({ phase: 'step', step: 's2', index: 0 }), 'step:s2');
  assert.equal(placeScope({ phase: 'quiz', step: 's2', index: 1 }), 'quiz:1');
  assert.equal(placeScope({ phase: 'prereq', step: 's1', index: 0 }), 'prereq:0');
});

test('the opening message matches the server template and asks the first prerequisite', () => {
  const en = tutorOpening(flow, 'en');
  assert.ok(en.startsWith(`I'm an AI tutor for the "${flow.title.en}" lab.`));
  assert.ok(en.endsWith(`First, a quick check: ${flow.prerequisites[0].check.en}`));
  const ko = tutorOpening({ ...flow, prerequisites: [] }, 'ko');
  assert.equal(ko, `"${flow.title.ko}" 실습을 함께할 AI 튜터입니다. 단계마다 설명하기 전에 질문을 먼저 드리고, 언제든 힌트를 달라고 하시면 됩니다.`);
});

const answers = json('../src/data/ask/mock-answers.json');
const experts = new Map([['sim-physics', { name: { en: 'Simulation & Physics Instructor', ko: '시뮬레이션·물리 강사' } }]]);
const tutorMap = new Map([[flow.id, flow]]);
const mock = () => createMock({ answers, experts, tutor: tutorMap, storage: memoryStorage(), delay: 0 });

test('mock expert: the server writes the AI disclosure on the first turn only', async () => {
  const m = mock();
  const first = await collect((h) => m.expertAsk('sim-physics', { q: '충돌체가 공중에 떠요' }, h));
  assert.ok(first.text.startsWith('저는 이 사이트 자료로 만든 AI 안내자이며 실제 시뮬레이션·물리 강사가 아닙니다.\n\n'));
  assert.deepEqual([first.meta.mode, first.meta.expert_id, first.meta.fallback], ['expert', 'sim-physics', false]);
  const second = await collect((h) => m.expertAsk('sim-physics', { q: 'collider floats', history: [first.done.answer_id] }, h));
  assert.ok(!second.text.includes('AI guide'));
  const en = await collect((h) => m.expertAsk('sim-physics', { q: 'Why does the collider float?' }, h));
  assert.ok(en.text.startsWith("I'm an AI guide built on this site's material, not a real Simulation & Physics Instructor.\n\n"));
});

test('mock expert: an off-lane question falls back to the whole site', async () => {
  const out = await collect((h) => mock().expertAsk('sim-physics', { q: 'outside: collider floats' }, h));
  assert.equal(out.meta.fallback, true);
});

test('mock tutor speaks the tutor protocol without follow-ups', async () => {
  const m = mock();
  const prereq = await collect((h) => m.tutorAsk(flow.id, { q: 'yes, I have it', phase: 'prereq', index: 0 }, h));
  assert.deepEqual([prereq.meta.mode, prereq.meta.lab_id, prereq.meta.phase], ['tutor', flow.id, 'prereq']);
  assert.equal(prereq.tutor.action, 'advance');
  assert.equal(prereq.followups, null);
  assert.ok(!prereq.text.includes('<tutor'));
  const hint1 = await collect((h) => m.tutorAsk(flow.id, { q: 'hint please', phase: 'step', step: 's1' }, h));
  assert.equal(hint1.tutor.action, 'hint');
  assert.ok(hint1.text.includes(flow.steps[0].hints[0].en));
  const hint2 = await collect((h) => m.tutorAsk(flow.id, { q: 'another hint', phase: 'step', step: 's1', history: [hint1.done.answer_id] }, h));
  assert.ok(hint2.text.includes(flow.steps[0].hints[1].en));
  const right = await collect((h) => m.tutorAsk(flow.id, { q: flow.quiz[0].answer.en, phase: 'quiz', index: 0 }, h));
  assert.deepEqual([right.tutor.action, right.tutor.correct], ['quiz', true]);
  const wrong = await collect((h) => m.tutorAsk(flow.id, { q: 'no idea', phase: 'quiz', index: 1 }, h));
  assert.deepEqual([wrong.tutor.action, wrong.tutor.correct], ['quiz', false]);
  const broken = await collect((h) => m.tutorAsk(flow.id, { q: 'badtag', phase: 'step', step: 's1' }, h));
  assert.deepEqual(broken.tutor, { action: 'wait', valid: false, correct: null });
});

test('mock catalog sources use catalog#<row> refs', () => {
  const refs = answers.answers.flatMap((a) => a.sources).map((s) => s.ref).filter(Boolean);
  assert.ok(refs.length > 0);
  for (const ref of refs) assert.match(ref, /^(guide|lab|workflow|onboarding|research|video):[A-Za-z0-9._#:-]+$|^catalog#[a-z0-9-]+$|^weekly:\d{4}-\d{2}-\d{2}#[a-z0-9-]+$/, ref);
  assert.ok(refs.some((r) => r.startsWith('catalog#')));
});

test('the tutor place is saved with the step progress and cleaned on read', async () => {
  const { readTutor, saveTutor } = await import('../src/lib/ask/tutor-progress.mjs');
  const store = memoryStorage();
  saveTutor(store, 'physics', { done: ['s1'], current: 's2', quiz: {}, place: { phase: 'quiz', index: 2, step: 's4' } });
  assert.deepEqual(readTutor(store, 'physics', counts.steps, counts).place, { phase: 'quiz', index: 2, step: 's4' });
  store.setItem('physical-ai:tutor:physics', JSON.stringify({ place: { phase: 'quiz', index: 9, step: 'zz' } }));
  assert.deepEqual(readTutor(store, 'physics', counts.steps, counts).place, { phase: 'quiz', index: 0, step: 's1' });
  assert.equal('place' in readTutor(store, 'physics', counts.steps), false);
});
