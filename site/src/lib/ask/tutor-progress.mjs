// Tutor progress for one lab, stored next to the site's learning-path progress.
// Finishing every step also ticks the lab's lessons in the matching course
// (the "physical-ai:path:<course>" lists read by the learning-path pages).

import { readProgress, saveProgress } from '../progress.mjs';

const key = (lab) => `physical-ai:tutor:${lab}`;

/**
 * @param {string[]} stepIds
 * @param {Plan} [plan]  when given, also restores the tutor conversation place (`place`)
 */
export function readTutor(storage, lab, stepIds, plan = null) {
  const fresh = { done: [], current: stepIds[0], quiz: {}, ...(plan ? { place: startPlace(plan) } : {}) };
  try {
    const saved = JSON.parse(storage.getItem(key(lab)) || '{}');
    const done = Array.isArray(saved.done) ? saved.done : [];
    return {
      done: stepIds.filter((id) => done.includes(id)),
      current: stepIds.includes(saved.current) ? saved.current : stepIds[0],
      quiz: saved.quiz && typeof saved.quiz === 'object' ? saved.quiz : {},
      ...(plan ? { place: cleanPlace(saved.place, plan) } : {}),
    };
  } catch {
    return fresh;
  }
}

export function saveTutor(storage, lab, state) {
  const value = { done: [...new Set(state.done)], current: state.current, quiz: state.quiz || {}, ...(state.place ? { place: state.place } : {}) };
  if (!value.done.length && !Object.keys(value.quiz).length && !value.current) storage.removeItem(key(lab));
  else storage.setItem(key(lab), JSON.stringify(value));
}

/**
 * Marks the course lessons that belong to this lab as complete.
 * @param {Array<{ slug: string, routes: string[], lab: string[] }>} courses
 *   routes: every lesson route of the course; lab: the routes that point at this lab
 */
export function completeLabLessons(storage, courses) {
  const touched = [];
  for (const { slug, routes, lab } of courses) {
    if (!lab.length) continue;
    const done = readProgress(storage, slug, routes);
    const next = routes.filter((route) => done.includes(route) || lab.includes(route));
    if (next.length !== done.length) {
      saveProgress(storage, slug, next);
      touched.push(slug);
    }
  }
  return touched;
}

// ---------------------------------------------------------------------------
// Where the learner is in the tutor conversation. The server keeps no session:
// the client sends { phase, step, index } with every tutor ask and moves on
// from the `tutor` event of each answer (docs/API.md, "Tutor").

export const TUTOR_PHASES = ['prereq', 'step', 'quiz', 'done'];

/**
 * @typedef {{ phase: 'prereq'|'step'|'quiz'|'done', index: number, step: string }} Place
 * @typedef {{ prereqs: number, steps: string[], quiz: number }} Plan
 */

/** @param {Plan} plan */
export function startPlace(plan) {
  return { phase: plan.prereqs > 0 ? 'prereq' : 'step', index: 0, step: plan.steps[0] };
}

/** Restores a saved place, or the start when it no longer fits the plan. */
export function cleanPlace(raw, plan) {
  if (!raw || typeof raw !== 'object' || !TUTOR_PHASES.includes(raw.phase)) return startPlace(plan);
  const step = plan.steps.includes(raw.step) ? raw.step : plan.steps[0];
  const max = raw.phase === 'prereq' ? plan.prereqs : raw.phase === 'quiz' ? plan.quiz : 1;
  const index = Number.isInteger(raw.index) && raw.index >= 0 && raw.index < max ? raw.index : 0;
  if ((raw.phase === 'prereq' && !plan.prereqs) || (raw.phase === 'quiz' && !plan.quiz)) return { phase: 'step', index: 0, step };
  return { phase: raw.phase, index, step };
}

/** Answers in the same scope count toward the hint ladder on the server. */
export function placeScope(place) {
  if (place.phase === 'step') return `step:${place.step}`;
  if (place.phase === 'done') return 'done';
  return `${place.phase}:${place.index}`;
}

/**
 * Applies one `tutor` event.
 * @param {Place} place
 * @param {{ action: string, correct?: boolean|null }} event
 * @param {Plan} plan
 * @returns {{ place: Place, hint: boolean, completedStep: string|null, quiz: null|{ index: number, correct: boolean|null } }}
 */
export function applyTutorAction(place, event, plan) {
  const out = { place, hint: false, completedStep: null, quiz: null };
  const afterSteps = (step) => (plan.quiz > 0 ? { phase: 'quiz', index: 0, step } : { phase: 'done', index: 0, step });
  const nextQuiz = () => (place.index + 1 < plan.quiz ? { ...place, index: place.index + 1 } : { ...place, phase: 'done', index: 0 });
  switch (event?.action) {
    case 'hint':
      return { ...out, hint: place.phase === 'step' };
    case 'advance':
      if (place.phase === 'prereq') {
        return { ...out, place: place.index + 1 < plan.prereqs ? { ...place, index: place.index + 1 } : { phase: 'step', index: 0, step: plan.steps[0] } };
      }
      if (place.phase === 'step') {
        const next = plan.steps[plan.steps.indexOf(place.step) + 1];
        return { ...out, completedStep: place.step, place: next ? { phase: 'step', index: 0, step: next } : afterSteps(place.step) };
      }
      if (place.phase === 'quiz') return { ...out, place: nextQuiz() };
      return out;
    case 'quiz':
      if (place.phase !== 'quiz') return out;
      return { ...out, quiz: { index: place.index, correct: typeof event.correct === 'boolean' ? event.correct : null }, place: nextQuiz() };
    case 'done':
      return { ...out, place: { ...place, phase: 'done', index: 0 } };
    default:
      return out;
  }
}

const OPENING = {
  en: (title) => `I'm an AI tutor for the "${title}" lab. We'll go step by step: I'll ask a question at each step before explaining, and you can ask for a hint any time.`,
  ko: (title) => `"${title}" 실습을 함께할 AI 튜터입니다. 단계마다 설명하기 전에 질문을 먼저 드리고, 언제든 힌트를 달라고 하시면 됩니다.`,
};
const OPENING_CHECK = { en: (c) => ` First, a quick check: ${c}`, ko: (c) => ` 먼저 하나만 확인할게요. ${c}` };

/**
 * The tutor's first message (no model call). Same text as the server's `opening`
 * in GET /api/tutor/labs, so sample mode and a failed lab list read the same.
 */
export function tutorOpening(flow, locale) {
  const lg = locale === 'ko' ? 'ko' : 'en';
  let text = OPENING[lg](flow.title?.[lg] || flow.id);
  const check = flow.prerequisites?.[0]?.check?.[lg];
  if (check) text += OPENING_CHECK[lg](check);
  return text;
}
