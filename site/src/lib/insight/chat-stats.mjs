// What the statistics learn about the chat: that a question was asked, how, and how the answer went.
// Never the words. The server's own answer id is the only link to a stored conversation, and it is sent only
// when the visitor has agreed to that (answerRef).
import { answerRef, newConvo, track } from './insight.mjs';
import { destination, measuring } from './site.mjs';

/** One of the five codes both sites use: stopped, timeout, cut (part of an answer came), busy, error. */
export function failCode(err, { partial = false } = {}) {
  if (err?.name === 'AbortError') return 'stopped';
  if (err?.status === 504 || /timeout/.test(err?.code)) return 'timeout';
  if (partial) return 'cut';
  return ['busy', 'rate_limited', 'unavailable'].includes(err?.kind) ? 'busy' : 'error';
}

/**
 * A question is described by `seen`: { surface, scope, convo, turn, answer_id, at }.
 * @param {{ sample?: boolean, send?: Function, active?: () => boolean }} options  sample: answers come from fixtures, so nothing counts
 */
export function chatStats({ sample = false, send = track, active = measuring } = {}) {
  const on = () => !sample && active();
  const emit = (name, data) => { if (on()) send(name, data); };
  const question = ({ surface, scope, convo, turn }) => ({ surface, scope, convo, turn });
  const answer = ({ surface, convo, turn, answer_id: id }) => ({ surface, convo, turn, ...answerRef(id) });
  const since = (seen) => performance.now() - seen.at;
  return {
    opened: (surface, scope = '') => emit('chat_open', { surface, scope }),

    /**
     * Numbers the turn and names the conversation; both stay with the conversation in this tab (ask/tab.mjs).
     * n: a retry keeps the number of the turn it repeats.
     */
    asked(talk, turn, { surface, scope, how, n, phase = '', step = '' }) {
      if (on()) {
        talk.insight ??= newConvo();
        turn.n = n ?? Math.max(0, ...talk.turns.filter((t) => t !== turn).map((t) => t.n ?? 0)) + 1;
      }
      const seen = { surface, scope, convo: talk.insight ?? '', turn: turn.n ?? 0, answer_id: '', at: performance.now() };
      emit('chat_ask', { ...question(seen), how, chars: turn.q.length, phase, step });
      return seen;
    },
    /** A turn shown again. An answer that was not given in this tab may come from a share link: its id stays here. */
    shown: (talk, turn, { surface, scope }) => ({ surface, scope, convo: talk?.insight ?? '', turn: turn?.n ?? 0, answer_id: (turn?.n && turn.a) || '', at: 0 }),
    since,
    answered(seen, { quality, ms, firstMs, sources, web, followups }) {
      if (!on()) return;
      emit('chat_answer', { ...question(seen), ...answerRef(seen.answer_id, { fresh: true }), stored: Boolean(seen.answer_id), quality, ms, first_ms: firstMs, sources, web });
      if (followups) emit('chat_followups', { ...answer(seen), count: followups });
    },
    failed: (seen, err, { partial }) => emit('chat_fail', { ...question(seen), code: failCode(err, { partial }), ms: since(seen) }),
    source: (seen, { n, href }) => emit('chat_source', { ...answer(seen), rank: n, to: destination(href) }),
    /** @param {'copy'|'share'|'new'} name */
    action: (name, seen) => emit(`chat_${name}`, answer(seen)),
    tutor: ({ scope }, { phase = '', step = '' }, { action, correct }) => emit('tutor', { scope, phase, step, action, correct }),
  };
}
