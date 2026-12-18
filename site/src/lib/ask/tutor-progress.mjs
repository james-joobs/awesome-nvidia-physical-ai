// Tutor progress for one lab, stored next to the site's learning-path progress.
// Finishing every step also ticks the lab's lessons in the matching course
// (the "physical-ai:path:<course>" lists read by the learning-path pages).

import { readProgress, saveProgress } from '../progress.mjs';

const key = (lab) => `physical-ai:tutor:${lab}`;

export function readTutor(storage, lab, stepIds) {
  try {
    const saved = JSON.parse(storage.getItem(key(lab)) || '{}');
    const done = Array.isArray(saved.done) ? saved.done : [];
    return {
      done: stepIds.filter((id) => done.includes(id)),
      current: stepIds.includes(saved.current) ? saved.current : stepIds[0],
      quiz: saved.quiz && typeof saved.quiz === 'object' ? saved.quiz : {},
    };
  } catch {
    return { done: [], current: stepIds[0], quiz: {} };
  }
}

export function saveTutor(storage, lab, state) {
  const value = { done: [...new Set(state.done)], current: state.current, quiz: state.quiz || {} };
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
