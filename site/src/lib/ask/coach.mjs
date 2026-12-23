// The lab tutor's step card above the conversation: where the learner is, the check question of the
// step, hints, "mark done" and the quiz. It keeps the progress (tutor-progress.mjs) and tells the
// chat which step a question is about. Loaded only when someone talks to a tutor.
import { el } from './chat.mjs';
import { fill } from './copy.mjs';
import { track } from '../insight/insight.mjs';
import { applyTutorAction, completeLabLessons, placeScope, readTutor, saveTutor, startPlace, tutorOpening } from './tutor-progress.mjs';

/**
 * @param {HTMLDetailsElement} box  empty details element
 * @param {{ flow: object, courses: object[], labels: object, locale: 'en'|'ko', labUrl: string,
 *   ask: (q: string) => void }} opts  labUrl: '' when the lab is the page beside the panel
 */
export function createCoach(box, { flow, courses, labels, locale, labUrl, ask }) {
  const say = (value) => (value?.[locale] ?? '').replaceAll('`', '');
  const ids = flow.steps.map((step) => step.id);
  const plan = { prereqs: flow.prerequisites.length, steps: ids, quiz: flow.quiz.length };
  const store = (() => { try { localStorage.getItem('x'); return localStorage; } catch { return null; } })();
  const state = store ? readTutor(store, flow.id, ids, plan) : { done: [], current: ids[0], quiz: {}, place: startPlace(plan) };
  const hintsShown = {};
  const answers = {};
  let opening = tutorOpening(flow, locale);

  const save = () => { try { if (store) saveTutor(store, flow.id, state); } catch { /* storage full */ } };
  const stepOf = (id) => flow.steps.find((step) => step.id === id);
  const placeText = ({ phase, index, step }) => {
    if (phase === 'prereq') return fill(labels.placePrereq, { n: index + 1, total: plan.prereqs });
    if (phase === 'step') return fill(labels.placeStep, { n: ids.indexOf(step) + 1, total: ids.length, title: say(stepOf(step)?.title) });
    if (phase === 'quiz') return fill(labels.placeQuiz, { n: index + 1, total: plan.quiz });
    return labels.placeDone;
  };

  const bar = el('span', { class: 'coach-bar', 'aria-hidden': 'true' }, ...ids.map(() => el('i')));
  const place = el('span', { class: 'coach-place' });
  const live = el('p', { class: 'coach-note', role: 'status' });
  const steps = el('ol', { class: 'coach-steps' });
  const body = el('div', { class: 'coach-body', tabindex: '-1' });
  box.replaceChildren(
    el('summary', {}, el('span', { class: 'coach-now' }, bar, place), el('span', { class: 'coach-more', text: labels.coachShow })),
    el('div', { class: 'coach-card' }, steps, body),
    live,
  );

  const button = (text, attrs, onClick) => {
    const node = el('button', { type: 'button', class: 'ask-btn', ...attrs, text });
    node.addEventListener('click', onClick);
    return node;
  };
  const markDone = (id) => {
    if (!state.done.includes(id)) {
      state.done.push(id);
      track('lab_done', { slug: flow.id, done: state.done.length, total: ids.length });
    }
    if (store && state.done.length === ids.length) try { completeLabLessons(store, courses); } catch { /* storage blocked */ }
  };
  const revealHint = (id) => {
    const total = stepOf(id)?.hints.length ?? 0;
    if ((hintsShown[id] ?? 0) >= total) return 0;
    hintsShown[id] = (hintsShown[id] ?? 0) + 1;
    return hintsShown[id];
  };
  /** Shows a step or the quiz; doing so also moves the tutor there. */
  const go = (next, focus = true) => {
    state.place = next;
    if (next.phase === 'step') state.current = next.step;
    save();
    paint();
    if (focus) body.focus({ preventScroll: true });
  };
  const toStep = (id) => ({ phase: 'step', index: 0, step: id });

  function stepCard(step) {
    const index = ids.indexOf(step.id);
    const answer = el('textarea', { id: 'coach-answer', maxlength: '400', rows: '2' });
    answer.value = answers[step.id] ?? '';
    answer.addEventListener('input', () => { answers[step.id] = answer.value; });
    const hints = step.hints.slice(0, hintsShown[step.id] ?? 0);
    return [
      el('h3', { text: fill(labels.coachStep, { n: index + 1, title: say(step.title) }) }),
      say(step.goal) ? el('p', { text: say(step.goal) }) : null,
      el('a', { class: 'plain-link', href: `${labUrl}#${step.anchor}`, text: labels.openSection }),
      step.commands.length ? el('details', { class: 'ask-details' }, el('summary', { text: labels.commands }), el('pre', { tabindex: '0' }, el('code', { text: step.commands.join('\n') }))) : null,
      say(step.check) ? el('div', { class: 'ask-check' },
        el('h4', { text: labels.checkQuestion }), el('p', { text: say(step.check) }),
        el('label', { for: 'coach-answer', text: labels.yourAnswer }), answer,
        el('div', { class: 'ask-row' },
          button(labels.askTutor, {}, () => {
            if (!answer.value.trim()) { answer.focus(); return; }
            state.place = toStep(step.id);
            save();
            paint();
            box.open = false; // the reply is in the conversation below
            ask(`${labels.checkQuestion}: ${say(step.check)}\n${labels.yourAnswer}: ${answer.value.trim()}`.slice(0, 500));
          }),
          step.hints.length ? button(hints.length < step.hints.length ? fill(labels.hintButton, { n: hints.length + 1, total: step.hints.length }) : labels.noMoreHints,
            { disabled: hints.length >= step.hints.length, 'data-hint': true }, () => { revealHint(step.id); paint(); body.querySelector('[data-hint]')?.focus({ preventScroll: true }); }) : null),
        hints.length ? el('ol', { class: 'coach-hints' }, ...hints.map((hint) => el('li', { text: say(hint) }))) : null,
        say(step.expected) ? el('details', { class: 'ask-details' }, el('summary', { text: labels.showModel }), el('p', { text: say(step.expected) }),
          step.pitfalls[locale].length ? el('p', {}, el('strong', { text: labels.pitfalls })) : null,
          step.pitfalls[locale].length ? el('ul', {}, ...step.pitfalls[locale].map((text) => el('li', { text }))) : null) : null) : null,
      el('div', { class: 'ask-row' }, button(index === ids.length - 1 ? labels.markDone : `${labels.markDone} · ${labels.next}`, { class: 'ask-btn ask-btn-primary' }, () => {
        markDone(step.id);
        const next = ids[index + 1];
        go(next ? toStep(next) : { phase: plan.quiz ? 'quiz' : 'done', index: 0, step: step.id });
      })),
    ];
  }

  function quizCard() {
    return [
      el('h3', { text: labels.quiz }),
      ...flow.quiz.map((item, i) => {
        const result = state.quiz[String(i)];
        const feedback = el('p', { class: 'ask-feedback', role: 'status', 'data-ok': result ? String(result === 'correct') : null },
          result ? el('strong', { text: result === 'correct' ? labels.correct : labels.incorrect }) : null);
        const why = el('p', { class: 'ask-feedback', text: say(item.explanation), hidden: result !== 'correct' });
        const set = el('fieldset', { 'data-current': state.place.phase === 'quiz' && state.place.index === i }, el('legend', { text: say(item.q) }));
        if (!item.choices) {
          set.append(el('details', { class: 'ask-details' }, el('summary', { text: labels.revealAnswer }), el('p', {}, el('strong', { text: say(item.answer) })), el('p', { text: say(item.explanation) })), feedback);
          return set;
        }
        set.append(
          ...item.choices[locale].map((choice) => el('label', {}, el('input', { type: 'radio', name: `coach-quiz-${i}`, value: choice }), choice)),
          el('div', { class: 'ask-row' }, button(labels.checkAnswer, {}, () => {
            const picked = set.querySelector('input:checked');
            if (!picked) { set.querySelector('input').focus(); return; }
            const correct = picked.value === say(item.answer);
            state.quiz[String(i)] = correct ? 'correct' : 'tried';
            save();
            feedback.dataset.ok = String(correct);
            feedback.replaceChildren(el('strong', { text: correct ? labels.correct : labels.incorrect }));
            why.hidden = !correct;
          })),
          feedback, why,
        );
        return set;
      }),
    ];
  }

  function paint() {
    const quiz = state.place.phase === 'quiz' || state.place.phase === 'done';
    place.textContent = placeText(state.place);
    [...bar.children].forEach((segment, i) => {
      segment.classList.toggle('done', state.done.includes(ids[i]));
      segment.classList.toggle('now', !quiz && ids[i] === state.current);
    });
    const tab = (text, current, done, onClick) => el('li', {}, (() => {
      const node = button(text, { class: 'ask-btn coach-step', 'aria-current': current ? 'step' : null, 'data-done': done }, onClick);
      if (done) node.append(el('span', { class: 'sr-only', text: ` (${labels.stepDone})` }));
      return node;
    })());
    steps.replaceChildren(
      ...flow.steps.map((step, i) => {
        const item = tab(String(i + 1), !quiz && step.id === state.current, state.done.includes(step.id), () => go(toStep(step.id)));
        item.firstChild.setAttribute('aria-label', fill(labels.coachStep, { n: i + 1, title: say(step.title) }) + (state.done.includes(step.id) ? ` (${labels.stepDone})` : ''));
        return item;
      }),
      ...(plan.quiz ? [tab(labels.quiz, quiz, false, () => go({ phase: 'quiz', index: 0, step: ids.at(-1) }))] : []),
    );
    body.replaceChildren(
      ...(state.done.length === ids.length ? [el('p', { class: 'ask-done', text: labels.allDone })] : []),
      ...(quiz && plan.quiz ? quizCard() : stepCard(stepOf(state.current))).filter(Boolean),
    );
  }
  paint();

  const atStart = () => placeScope(state.place) === placeScope(startPlace(plan)) && !state.done.length;
  return {
    request: () => ({ phase: state.place.phase, step: state.place.step, index: state.place.index }),
    scope: () => placeScope(state.place),
    greeting: () => (atStart() ? opening : fill(labels.tutorResume, { place: placeText(state.place) })),
    /** The server's own opening wins when it can be read; returns true while it is still the right greeting. */
    setOpening(text) { opening = text; return atStart(); },
    /** Moves the learner on from the tutor's control event (docs/API.md, Tutor). */
    onTutor(event) {
      const before = state.place;
      const result = applyTutorAction(before, event, plan);
      const notes = [];
      if (result.hint) {
        const n = revealHint(before.step);
        if (n) notes.push(fill(labels.tutorHintShown, { n }));
      }
      if (result.completedStep) markDone(result.completedStep);
      if (result.quiz) {
        state.quiz[String(result.quiz.index)] = result.quiz.correct ? 'correct' : 'tried';
        notes.push(fill(labels.tutorQuizResult[result.quiz.correct ? 'correct' : 'tried'], { n: result.quiz.index + 1 }));
      }
      state.place = result.place;
      if (result.place.phase === 'step') state.current = result.place.step;
      if (placeScope(result.place) !== placeScope(before)) {
        notes.push(result.place.phase === 'done' ? labels.tutorFinished : fill(labels.tutorMovedOn, { place: placeText(result.place) }));
      }
      save();
      paint();
      live.textContent = notes.join(' ');
    },
  };
}
