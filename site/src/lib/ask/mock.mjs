// Sample backend for ?mock=1. Speaks the same SSE protocol as the Ask API, from
// bundled fixtures, so every screen works with no server. Nothing here calls a model.
//
// Test words (anywhere in the question):
//   "error" / "오류"       → the stream fails after sending sources (llm_unavailable)
//   "noevidence" / "근거없음" → quality no_evidence, answer not saved, no follow-ups
//   "busy" / "혼잡"         → 503 busy with a 3 s retry hint
//   "slow" / "천천히"        → tokens arrive slowly
//   "outside" / "범위밖"      → expert/tutor: meta.fallback (answered from the whole site)
//
// Tutor (phase, step, index as in the API; the next action is chosen from the words):
//   prereq: "yes" / "네" / "있어요" → advance, anything else → wait
//   step:   "hint" / "힌트" → the next rung of the hint ladder; "done" / "next" / "다음" or
//           an answer of 60+ characters → advance; "badtag" → a malformed tag (wait, valid: false)
//   quiz:   the answer text in the reply → correct, else not; done → done

import { ApiError, consumeAsk, tutorEvent } from './api.mjs';
import { placeScope } from './tutor-progress.mjs';

const STORE_KEY = 'physical-ai:ask:mock-answers';
const words = (q) => String(q).toLowerCase();
const has = (q, list) => list.some((w) => words(q).includes(w));
const isKo = (q) => /[가-힣]/.test(q);
const finalConsonant = (word) => {
  const code = String(word).trim().slice(-1).charCodeAt(0) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 !== 0;
};

/** Picks the fixture answer whose keywords best match the question. */
export function pickAnswer(answers, q) {
  let best = null;
  let score = 0;
  for (const answer of answers) {
    const hits = answer.keywords.filter((w) => words(q).includes(w)).length;
    if (hits > score) { best = answer; score = hits; }
  }
  return best;
}

/** Splits text into small pieces the way a model streams tokens. */
export function chunkText(text, size = 14) {
  const out = [];
  for (let i = 0; i < text.length; i += size) out.push(text.slice(i, i + size));
  return out;
}

function frame(event, data) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function streamOf(frames, { delay = 18, signal } = {}) {
  const encoder = new TextEncoder();
  let timer;
  return new ReadableStream({
    start(controller) {
      let i = 0;
      const push = () => {
        if (signal?.aborted) { controller.error(new DOMException('Aborted', 'AbortError')); return; }
        if (i >= frames.length) { controller.close(); return; }
        controller.enqueue(encoder.encode(frames[i]));
        i += 1;
        timer = setTimeout(push, delay);
      };
      signal?.addEventListener('abort', () => { clearTimeout(timer); try { controller.error(new DOMException('Aborted', 'AbortError')); } catch { /* closed */ } }, { once: true });
      push();
    },
    cancel() { clearTimeout(timer); },
  });
}

const newId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-6);

/**
 * @param {{ answers: object, tutor?: Map<string, object>, experts?: Map<string, object>, storage?: Storage, delay?: number }} fixtures
 */
export function createMock({ answers, tutor = new Map(), experts = new Map(), storage = globalThis.localStorage, delay = 18 }) {
  const memory = new Map();
  const load = () => {
    try { return JSON.parse(storage?.getItem(STORE_KEY) || '{}') || {}; } catch { return {}; }
  };
  const remember = (record) => {
    memory.set(record.answer_id, record);
    try {
      const all = load();
      all[record.answer_id] = record;
      const ids = Object.keys(all).slice(-30);
      storage?.setItem(STORE_KEY, JSON.stringify(Object.fromEntries(ids.map((id) => [id, all[id]]))));
    } catch { /* storage blocked */ }
  };
  const lookup = (id) => memory.get(id) || load()[id] || null;

  const EXPERT_INTRO = {
    en: (name) => `I'm an AI guide built on this site's material, not a real ${name}.`,
    ko: (name) => `저는 이 사이트 자료로 만든 AI 안내자이며 실제 ${name}${finalConsonant(name) ? '이' : '가'} 아닙니다.`,
  };
  const OUT_OF_LANE = {
    en: '"This is outside my focus, so I\'m answering from the site\'s general material."',
    ko: '"제 담당 분야 밖의 질문이라 사이트 전체 자료를 바탕으로 답합니다."',
  };

  function composeAnswer(mode, target, req, lang, fallback) {
    const q = String(req.q || '');
    const found = pickAnswer(answers.answers, q);
    if (!found) return { text: answers.fallback[lang], sources: [], followups: [], noEvidence: true };
    const local = (v) => (v && typeof v === 'object' ? v[lang] : v);
    const sources = found.sources.map((s, i) => ({ n: i + 1, ...s, title: local(s.title), section: local(s.section), snippet: local(s.snippet) }));
    let text = found[lang].text;
    if (fallback) text = `${OUT_OF_LANE[lang]}\n\n${text}`;
    const intro = mode === 'expert' && !(req.history?.length) ? `${EXPERT_INTRO[lang](experts.get(target)?.name?.[lang] || target)}\n\n` : '';
    return { text, intro, sources, followups: found[lang].followups };
  }

  /** The tutor's reply and its control action for the learner's place. */
  function composeTutor(target, req, lang) {
    const q = String(req.q || '');
    const flow = tutor.get(target);
    const steps = flow?.steps || [];
    const prereqs = flow?.prerequisites || [];
    const quiz = flow?.quiz || [];
    const phase = ['prereq', 'step', 'quiz', 'done'].includes(req.phase) ? req.phase : (req.step || !prereqs.length ? 'step' : 'prereq');
    const index = Number.isInteger(req.index) ? req.index : 0;
    const step = steps.find((s) => s.id === req.step) || steps[0];
    const place = { phase, index, step: step?.id };
    const scope = placeScope(place);
    const sameScope = (Array.isArray(req.history) ? req.history : []).filter((id) => lookup(id)?.scope === `tutor:${target}:${scope}`).length;
    const ko = lang === 'ko';
    const pick = (o) => (o && typeof o === 'object' ? o[lang] || '' : '');
    let text;
    let tag = { action: 'wait', valid: true };
    if (has(q, ['badtag', '태그오류'])) {
      text = ko ? '지금 단계를 다시 볼게요 [1].' : "Let's look at this step again [1].";
      tag = null;
    } else if (phase === 'prereq') {
      const p = prereqs[index] || prereqs[0];
      if (/\b(yes|yep|yeah|i do|i have|installed|ready)\b|네|예|있어|있습니다|됐어|했어/i.test(q)) {
        const next = prereqs[index + 1];
        text = next
          ? (ko ? `좋아요. 다음도 확인할게요. ${pick(next.check)}` : `Good. One more check: ${pick(next.check)}`)
          : (ko ? `준비됐네요. 첫 단계 **${pick(step?.title)}**부터 시작해요 [1]. ${pick(step?.check)}` : `You're set. Let's start with **${pick(step?.title)}** [1]. ${pick(step?.check)}`);
        tag = { action: 'advance', valid: true };
      } else {
        text = `${pick(p?.ifMissing) || (ko ? '먼저 준비가 필요해요.' : 'You need this first.')} [1]\n\n${ko ? '준비되면 알려 주세요.' : 'Tell me when you are ready.'}`;
      }
    } else if (phase === 'step') {
      const hints = step?.hints || [];
      if (has(q, ['hint', 'stuck', '힌트', '막혀'])) {
        const rung = Math.min(sameScope, Math.max(0, hints.length - 1));
        text = `${ko ? '힌트' : 'Hint'} ${rung + 1}: ${pick(hints[rung])} [1]\n\n${pick(step?.check)}`;
        tag = { action: 'hint', valid: true };
      } else if (has(q, ['done', 'next', 'got it', '다음', '완료', '됐어']) || q.length >= 60) {
        const next = steps[steps.indexOf(step) + 1];
        const then = next
          ? (ko ? `다음 단계는 **${pick(next.title)}**입니다. ${pick(next.check)}` : `Next up: **${pick(next.title)}**. ${pick(next.check)}`)
          : quiz.length ? (ko ? `이제 퀴즈입니다. ${pick(quiz[0].q)}` : `Now the quiz. ${pick(quiz[0].q)}`) : '';
        text = `${ko ? '잘 짚었어요' : 'That covers it'} [1]. ${pick(step?.expected)}\n\n${then}`.trim();
        tag = { action: 'advance', valid: true };
      } else {
        text = ko
          ? `**${pick(step?.title)}** 단계를 같이 볼게요 [1]. ${pick(step?.goal)}\n\n먼저 이것부터 생각해 보세요. ${pick(step?.check)}`
          : `Let's work through **${pick(step?.title)}** together [1]. ${pick(step?.goal)}\n\nBefore you go on: ${pick(step?.check)}`;
      }
    } else if (phase === 'quiz') {
      const item = quiz[index] || quiz[0];
      const norm = (v) => String(v || '').toLowerCase().replace(/[\s.,!?·]+/g, ' ').trim();
      const correct = Boolean(item) && [item.answer?.en, item.answer?.ko].some((a) => a && norm(q).includes(norm(a)));
      const next = quiz[index + 1];
      text = `${correct ? (ko ? '맞아요.' : 'Correct.') : (ko ? '아쉽지만 아니에요.' : 'Not quite.')} ${pick(item?.explanation)} [1]`
        + (next ? `\n\n${ko ? '다음 문제' : 'Next question'}: ${pick(next.q)}` : `\n\n${ko ? '퀴즈를 마쳤어요.' : 'That was the last question.'}`);
      tag = { action: 'quiz', valid: true, correct };
    } else {
      text = ko ? '실습을 모두 마쳤어요. 실습 페이지의 관련 가이드도 읽어 보세요 [1].' : "You've finished the lab. The related guides on the lab page are a good next read [1].";
      tag = { action: 'done', valid: true };
    }
    const sources = [{
      n: 1, ref: `lab:${target}`, source_type: 'lab', title: pick(flow?.title) || target, path: `labs/${target}`,
      anchor: 'run', provenance: 'checked', snippet: pick(step?.goal),
    }];
    return { text, sources, followups: [], tag: tag ? tutorEvent(tag) : null, place, scope: `tutor:${target}:${scope}` };
  }

  async function run(mode, target, req, handlers, signal) {
    const q = String(req.q || '');
    if (has(q, ['busy', '혼잡'])) throw new ApiError('busy', 'busy', { status: 503, retryAfter: 3 });
    const lang = isKo(q) ? 'ko' : 'en';
    const fallback = mode !== 'ask' && has(q, ['outside', '범위밖']);
    const answer = mode === 'tutor' ? composeTutor(target, req, lang) : composeAnswer(mode, target, req, lang, fallback);
    const noEvidence = answer.noEvidence || has(q, ['noevidence', '근거없음']);
    const answerId = noEvidence ? null : newId();
    const meta = { answer_id: answerId, search_q: q, mode };
    if (mode === 'expert') Object.assign(meta, { expert_id: target, fallback });
    if (mode === 'tutor') Object.assign(meta, { lab_id: target, step: answer.place.phase === 'step' ? answer.place.step : null, phase: answer.place.phase, fallback });
    const frames = [
      frame('status', { stage: 'searching' }),
      frame('meta', meta),
      frame('sources', { sources: noEvidence ? [] : answer.sources }),
      frame('status', { stage: 'generating' }),
    ];
    const fullText = (answer.intro || '') + answer.text;
    if (has(q, ['error', '오류'])) {
      frames.push(frame('error', { code: 'llm_unavailable', message: 'sample failure' }));
    } else {
      if (answer.intro) frames.push(frame('token', { t: answer.intro }));
      for (const t of chunkText(answer.text)) frames.push(frame('token', { t }));
      // The server strips the control tag from the text and sends it as its own event.
      if (mode === 'tutor') frames.push(frame('tutor', answer.tag || { action: 'wait', valid: false }));
      frames.push(frame('quality', { quality: noEvidence ? 'no_evidence' : 'ok', flags: [] }));
      if (!noEvidence && answer.followups.length) frames.push(frame('followups', { questions: answer.followups }));
      frames.push(frame('done', { answer_id: answerId, parent_id: req.history?.at?.(-1) || null, cached: false, took_ms: 420 }));
      if (answerId) {
        remember({
          answer_id: answerId, q, mode, ...(mode === 'expert' ? { expert_id: target } : {}),
          ...(mode === 'tutor' ? { lab_id: target, step: answer.place.phase === 'step' ? answer.place.step : `${answer.place.phase}${answer.place.index}` } : {}),
          scope: answer.scope || null,
          answer: fullText, sources: answer.sources, followups: answer.followups, created_at: new Date().toISOString(),
          parent: req.history?.at?.(-1) || null,
        });
      }
    }
    const slow = has(q, ['slow', '천천히']);
    await consumeAsk(streamOf(frames, { delay: slow ? 220 : delay, signal }), handlers);
  }

  return {
    kind: 'mock',
    ask: (req, handlers, signal) => run('ask', null, req, handlers, signal),
    expertAsk: (id, req, handlers, signal) => run('expert', id, req, handlers, signal),
    tutorAsk: (labId, req, handlers, signal) => run('tutor', labId, req, handlers, signal),
    async answer(id) {
      const record = lookup(id);
      if (!record) throw new ApiError('not_found', 'not_found', { status: 404 });
      return record;
    },
    async createThread(answerId) {
      if (!lookup(answerId)) throw new ApiError('not_found', 'not_found', { status: 404 });
      return { thread_id: `t${answerId}`, turns: 1 };
    },
    async thread(id) {
      const turns = [];
      let record = lookup(String(id).replace(/^t/, ''));
      while (record && turns.length < 10) {
        turns.unshift(record);
        record = record.parent ? lookup(record.parent) : null;
      }
      if (!turns.length) throw new ApiError('not_found', 'not_found', { status: 404 });
      return { thread_id: id, truncated: false, turns };
    },
  };
}
