// Sample backend for ?mock=1. Speaks the same SSE protocol as the Ask API, from
// bundled fixtures, so every screen works with no server. Nothing here calls a model.
//
// Test words (anywhere in the question):
//   "error" / "오류"       → the stream fails after sending sources (llm_unavailable)
//   "noevidence" / "근거없음" → quality no_evidence, answer not saved, no follow-ups
//   "busy" / "혼잡"         → 503 busy with a 3 s retry hint
//   "slow" / "천천히"        → tokens arrive slowly

import { ApiError, consumeAsk } from './api.mjs';

const STORE_KEY = 'physical-ai:ask:mock-answers';
const words = (q) => String(q).toLowerCase();
const has = (q, list) => list.some((w) => words(q).includes(w));
const isKo = (q) => /[가-힣]/.test(q);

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

  function compose(mode, target, req) {
    const q = String(req.q || '');
    const lang = isKo(q) ? 'ko' : 'en';
    if (mode === 'tutor') {
      const flow = tutor.get(target);
      const steps = flow?.steps || [];
      const step = steps.find((s) => s.id === req.step) || steps[0];
      const turn = Math.min(Array.isArray(req.history) ? req.history.length : 0, 2);
      const hint = step?.hint_ladder?.[turn]?.[lang] || '';
      const question = step?.check_question?.[lang] || '';
      const title = step?.title?.[lang] || '';
      const text = lang === 'ko'
        ? `**${title}** 단계를 같이 볼게요 [1].\n\n${hint}\n\n먼저 이것부터 생각해 보세요. ${question}`
        : `Let's work through **${title}** together [1].\n\n${hint}\n\nBefore you go on: ${question}`;
      return {
        q, lang, text,
        sources: [{ n: 1, source_type: 'lab', title: flow?.title?.[lang] || target, path: `labs/${target}`, anchor: 'run', provenance: 'checked', snippet: step?.goal?.[lang] || '' }],
        followups: lang === 'ko' ? ['힌트를 하나 더 주세요', '다음 단계로 넘어가도 될까요?'] : ['Give me another hint', 'Can I move to the next step?'],
      };
    }
    const found = pickAnswer(answers.answers, q);
    if (!found) return { q, lang, text: answers.fallback[lang], sources: [], followups: [], noEvidence: true };
    const local = (v) => (v && typeof v === 'object' ? v[lang] : v);
    const sources = found.sources.map((s, i) => ({ n: i + 1, ...s, title: local(s.title), section: local(s.section), snippet: local(s.snippet) }));
    let text = found[lang].text;
    if (mode === 'expert') {
      const name = experts.get(target)?.name?.[lang] || '';
      text = (lang === 'ko' ? `${name}(AI 가이드)로서 이 사이트 자료를 근거로 답할게요.\n\n` : `Answering as the ${name} (AI guide), from this site's material.\n\n`) + text;
    }
    return { q, lang, text, sources, followups: found[lang].followups };
  }

  async function run(mode, target, req, handlers, signal) {
    const q = String(req.q || '');
    if (has(q, ['busy', '혼잡'])) throw new ApiError('busy', 'busy', { status: 503, retryAfter: 3 });
    const answer = compose(mode, target, req);
    const noEvidence = answer.noEvidence || has(q, ['noevidence', '근거없음']);
    const answerId = noEvidence ? null : newId();
    const frames = [
      frame('status', { stage: 'searching' }),
      frame('meta', { answer_id: answerId, search_q: q, mode, ...(mode === 'expert' ? { expert_id: target } : {}), ...(mode === 'tutor' ? { lab_id: target, step: req.step || null } : {}) }),
      frame('sources', { sources: noEvidence ? [] : answer.sources }),
      frame('status', { stage: 'generating' }),
    ];
    if (has(q, ['error', '오류'])) {
      frames.push(frame('error', { code: 'llm_unavailable', message: 'sample failure' }));
    } else {
      for (const t of chunkText(answer.text)) frames.push(frame('token', { t }));
      frames.push(frame('quality', { quality: noEvidence ? 'no_evidence' : 'ok', flags: [] }));
      if (!noEvidence && answer.followups.length) frames.push(frame('followups', { questions: answer.followups }));
      frames.push(frame('done', { answer_id: answerId, parent_id: req.history?.at?.(-1) || null, cached: false, took_ms: 420 }));
      if (answerId) {
        remember({
          answer_id: answerId, q, mode, ...(mode === 'expert' ? { expert_id: target } : {}), ...(mode === 'tutor' ? { lab_id: target } : {}),
          answer: answer.text, sources: answer.sources, followups: answer.followups, created_at: new Date().toISOString(),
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
