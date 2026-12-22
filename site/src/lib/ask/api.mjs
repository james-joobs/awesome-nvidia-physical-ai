// Client for the Physical AI Ask API.
// POST endpoints answer with text/event-stream, read with fetch + ReadableStream
// (EventSource cannot POST). Unknown fields and unknown SSE events are ignored.
//
// SSE events: status, meta, sources, delta (or token), quality, followups, tutor, done, error.
// The contract is docs/API.md (v1) of the answer server.

import { apiDomain } from './public-content.mjs';

export class ApiError extends Error {
  /** @param {'rate_limited'|'busy'|'unavailable'|'bad_request'|'not_found'|'http'|'network'|'stream'} kind */
  constructor(kind, message = kind, { status = 0, retryAfter = null, code = '' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.retryAfter = retryAfter;
    this.code = code;
  }
}

export function seconds(raw) {
  const s = Number.parseInt(raw, 10);
  return Number.isFinite(s) && s > 0 && s < 3600 ? s : null;
}

const ID = /^[A-Za-z0-9_-]{2,64}$/;
const segment = (id) => {
  if (!ID.test(String(id))) throw new ApiError('bad_request', 'bad id');
  return encodeURIComponent(id);
};

async function errorFromResponse(res) {
  let body = null;
  try { body = await res.json(); } catch { /* not JSON */ }
  const code = body && typeof body.error === 'string' ? body.error : '';
  const opt = { status: res.status, code };
  if (res.status === 429) return new ApiError('rate_limited', 'rate_limited', { ...opt, retryAfter: seconds(res.headers.get('Retry-After')) });
  if (res.status === 503) return new ApiError(code === 'busy' ? 'busy' : 'unavailable', code || 'unavailable', { ...opt, retryAfter: seconds(res.headers.get('Retry-After')) });
  if (res.status === 400 || res.status === 413 || res.status === 422) return new ApiError('bad_request', 'bad_request', opt);
  if (res.status === 404) return new ApiError('not_found', 'not_found', opt);
  return new ApiError('http', `HTTP ${res.status}`, opt);
}

async function doFetch(url, init) {
  try {
    return await fetch(url, { ...init, credentials: 'omit', mode: 'cors', cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin' });
  } catch (err) {
    if (err && err.name === 'AbortError') throw err;
    throw new ApiError('network', 'network');
  }
}

/**
 * A per-browser random key so only this browser can mint a share link for its own
 * conversation. Kept in localStorage (memory only if storage is blocked).
 */
const OWNER_KEY = 'physical-ai:ask:owner';
let ownerMemo = '';
export function ownerKey(storage = globalThis.localStorage) {
  if (ownerMemo) return ownerMemo;
  try {
    const kept = storage?.getItem(OWNER_KEY);
    if (kept && /^[A-Za-z0-9_-]{22,43}$/.test(kept)) { ownerMemo = kept; return kept; }
  } catch { /* storage blocked */ }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  ownerMemo = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  try { storage?.setItem(OWNER_KEY, ownerMemo); } catch { /* memory only */ }
  return ownerMemo;
}

const TYPE = /^[a-z]{2,20}$/;
const PHASES = ['prereq', 'step', 'quiz', 'done'];
const STEP = /^[a-z0-9-]{1,32}$/;
const typeList = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []).map((t) => String(t).trim()).filter((t) => TYPE.test(t));
const LANGS = ['en', 'ko'];

/**
 * Builds the JSON body shared by the ask endpoints. Without a lang filter the server
 * prefers chunks in the question's language; empty filters are left out. Expert and
 * tutor endpoints ignore filters.
 * web: false asks the server not to search the internet for this question. Tutor asks add where the learner is:
 * phase (prereq | step | quiz | done), step (step id) and index (prerequisite or quiz number).
 */
export function askPayload({ q, history, filters = {}, phase = null, step = null, index = null, web = true }) {
  const payload = { q: String(q).slice(0, 500), owner_key: ownerKey() };
  const domain = apiDomain(filters.domain);
  if (domain) payload.domain = domain;
  if (LANGS.includes(filters.lang)) payload.lang = filters.lang;
  const clean = typeList(filters.source_type).slice(0, 8);
  if (clean.length) payload.source_type = clean;
  if (Array.isArray(history) && history.length) payload.history = history.slice(-2).map((answer_id) => ({ answer_id }));
  if (web === false) payload.web = false;
  if (PHASES.includes(phase)) payload.phase = phase;
  if (typeof step === 'string' && STEP.test(step) && phase !== 'prereq' && phase !== 'quiz') payload.step = step;
  if (Number.isInteger(index) && index >= 0 && index < 50 && (phase === 'prereq' || phase === 'quiz')) payload.index = index;
  return payload;
}

const SEARCH_TYPES = ['guide', 'lab', 'workflow', 'onboarding', 'catalog', 'weekly', 'research', 'video'];
const STATUSES = ['merged', 'proposed', 'pending'];
const clamp = (v, lo, hi, dflt) => (Number.isInteger(v) ? Math.min(hi, Math.max(lo, v)) : dflt);

/** Query string for GET /api/search (no LLM). Unknown or default values are left out. */
export function searchQuery({ q, k, offset, source_type, lang, domain, status, speaker, sort, group } = {}) {
  const text = String(q ?? '').trim().slice(0, 500);
  if (!text) throw new ApiError('bad_request', 'q is required');
  const params = new URLSearchParams({ q: text });
  const grouped = group === 'doc';
  if (k !== undefined) params.set('k', String(clamp(k, 1, 30, 10)));
  if (offset) params.set('offset', String(clamp(offset, 0, grouped ? 90 : 190, 0)));
  const types = typeList(source_type).filter((t) => SEARCH_TYPES.includes(t));
  if (types.length) params.set('source_type', types.join(','));
  if (LANGS.includes(lang)) params.set('lang', lang);
  const d = apiDomain(domain);
  if (d) params.set('domain', d);
  const statuses = typeList(status).filter((s) => STATUSES.includes(s));
  if (statuses.length) params.set('status', statuses.join(','));
  const who = typeof speaker === 'string' ? speaker.trim().slice(0, 80) : '';
  if (who) params.set('speaker', who);
  if (sort === 'newest') params.set('sort', 'newest');
  if (grouped) params.set('group', 'doc');
  return params.toString();
}

const ACTIONS = ['wait', 'hint', 'advance', 'quiz', 'done'];

/** The tutor control event; a missing or malformed one means "wait" (as the server does). */
export function tutorEvent(raw) {
  if (!raw || typeof raw !== 'object' || !ACTIONS.includes(raw.action)) return { action: 'wait', valid: false, correct: null };
  return { action: raw.action, valid: raw.valid !== false, correct: typeof raw.correct === 'boolean' ? raw.correct : null };
}

/** The server strips the tutor control tag; this is a guard in case one slips through. */
export function stripTutorTag(text) {
  return String(text).replace(/\s*<tutor\s+action="[a-z]+"(?:\s+correct="(?:true|false)")?\s*\/?>\s*$/, '');
}

export function createApi(base) {
  const url = (path) => base.replace(/\/+$/, '') + path;
  const getJSON = async (path, signal) => {
    const res = await doFetch(url(path), { signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw await errorFromResponse(res);
    try { return await res.json(); } catch { throw new ApiError('http', 'bad json'); }
  };
  const stream = async (path, payload, handlers, signal) => {
    const res = await doFetch(url(path), {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw await errorFromResponse(res);
    if (!res.body) throw new ApiError('stream', 'no body');
    await consumeAsk(res.body, handlers);
  };
  return {
    kind: 'live',
    ask: (req, handlers, signal) => stream('/api/ask', askPayload(req), handlers, signal),
    expertAsk: (id, req, handlers, signal) => stream(`/api/experts/${segment(id)}/ask`, askPayload(req), handlers, signal),
    tutorAsk: (labId, req, handlers, signal) => stream(`/api/tutor/${segment(labId)}/ask`, askPayload(req), handlers, signal),
    search: (params, signal) => getJSON(`/api/search?${searchQuery(params)}`, signal),
    meta: (signal) => getJSON('/api/meta', signal),
    tutorLabs: (signal) => getJSON('/api/tutor/labs', signal),
    answer: (id, signal) => getJSON(`/api/answers/${segment(id)}`, signal),
    thread: (id, signal) => getJSON(`/api/threads/${segment(id)}`, signal),
    async createThread(answerId, signal) {
      const res = await doFetch(url('/api/threads'), {
        method: 'POST', signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ answer_id: answerId, owner_key: ownerKey() }),
      });
      if (!res.ok) throw await errorFromResponse(res);
      try { return await res.json(); } catch { throw new ApiError('http', 'bad json'); }
    },
  };
}

/** Dispatches SSE frames to handlers. Shared by the live client and the mock. */
export async function consumeAsk(stream, handlers) {
  let finished = false;
  const call = (name, ...values) => { if (typeof handlers[name] === 'function') handlers[name](...values); };
  await readSSE(stream, (event, data) => {
    let payload;
    try { payload = data ? JSON.parse(data) : {}; } catch { return; }
    if (!payload || typeof payload !== 'object') return;
    switch (event) {
      case 'status': if (typeof payload.stage === 'string') call('onStatus', payload.stage, payload); break;
      case 'meta': call('onMeta', payload); break;
      case 'sources': call('onSources', Array.isArray(payload.sources) ? payload.sources : []); break;
      case 'delta':
      case 'token': {
        const text = typeof payload.t === 'string' ? payload.t : typeof payload.text === 'string' ? payload.text : '';
        if (text) call('onDelta', text);
        break;
      }
      case 'quality':
        if (typeof payload.quality === 'string') {
          call('onQuality', { quality: payload.quality, flags: Array.isArray(payload.flags) ? payload.flags.filter((f) => typeof f === 'string') : [] });
        }
        break;
      case 'tutor': call('onTutor', tutorEvent(payload)); break;
      // A figure (lib/figure/figure.js has the format). Checked where it is drawn; other events are ignored.
      case 'visual': call('onVisual', payload); break;
      case 'followups': if (Array.isArray(payload.questions)) call('onFollowups', payload.questions.filter((q) => typeof q === 'string').slice(0, 3)); break;
      case 'done': finished = true; call('onDone', payload); break;
      case 'error': {
        const code = typeof payload.code === 'string' ? payload.code : '';
        const message = typeof payload.message === 'string' ? payload.message : 'stream error';
        throw new ApiError(code === 'busy' ? 'busy' : 'stream', message, { code, retryAfter: seconds(payload.retry_after) });
      }
      default: break;
    }
  });
  if (!finished) throw new ApiError('stream', 'stream ended without done', { code: 'truncated' });
}

/** Spec-following SSE reader: \n, \r\n and \r endings, multi-line data, comments, split chunks. */
export async function readSSE(stream, onEvent) {
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8');
  let buf = '';
  let event = '';
  let data = [];
  const dispatch = () => {
    if (data.length) onEvent(event || 'message', data.join('\n'));
    event = '';
    data = [];
  };
  const processLine = (line) => {
    if (line === '') return dispatch();
    if (line.startsWith(':')) return undefined;
    const idx = line.indexOf(':');
    const field = idx === -1 ? line : line.slice(0, idx);
    let value = idx === -1 ? '' : line.slice(idx + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'event') event = value;
    else if (field === 'data') data.push(value);
    return undefined;
  };
  try {
    for (;;) {
      const { value, done } = await reader.read();
      buf += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const re = /\r\n|\r|\n/g;
      let start = 0;
      let m;
      while ((m = re.exec(buf)) !== null) {
        if (m[0] === '\r' && m.index === buf.length - 1 && !done) break;
        processLine(buf.slice(start, m.index));
        start = re.lastIndex;
      }
      buf = buf.slice(start);
      if (done) break;
    }
  } catch (err) {
    reader.cancel().catch(() => {});
    throw err;
  } finally {
    reader.releaseLock();
  }
}
