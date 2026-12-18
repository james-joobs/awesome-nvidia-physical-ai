// Client for the Physical AI Ask API.
// POST endpoints answer with text/event-stream, read with fetch + ReadableStream
// (EventSource cannot POST). Unknown fields and unknown SSE events are ignored.
//
// SSE events: status, meta, sources, delta (or token), quality, followups, done, error.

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

/**
 * Builds the JSON body shared by the ask endpoints. The answer follows the question's
 * language, so no language is sent; empty filters are left out. Expert and tutor
 * endpoints ignore filters.
 */
export function askPayload({ q, history, filters = {}, step = null }) {
  const payload = { q: String(q).slice(0, 500), owner_key: ownerKey() };
  if (typeof filters.domain === 'string' && filters.domain) payload.domain = filters.domain;
  const types = Array.isArray(filters.source_type) ? filters.source_type : typeof filters.source_type === 'string' ? filters.source_type.split(',') : [];
  const clean = types.filter((t) => /^[a-z]{2,20}$/.test(t)).slice(0, 8);
  if (clean.length) payload.source_type = clean;
  if (Array.isArray(history) && history.length) payload.history = history.slice(-2).map((answer_id) => ({ answer_id }));
  if (step) payload.step = String(step).slice(0, 64);
  return payload;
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
  const call = (name, value) => { if (typeof handlers[name] === 'function') handlers[name](value); };
  await readSSE(stream, (event, data) => {
    let payload;
    try { payload = data ? JSON.parse(data) : {}; } catch { return; }
    if (!payload || typeof payload !== 'object') return;
    switch (event) {
      case 'status': if (typeof payload.stage === 'string') call('onStatus', payload.stage); break;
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
