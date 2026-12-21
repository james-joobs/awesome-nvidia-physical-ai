// Recent conversations, kept on this device only (localStorage).
// Stores what is needed to reopen a thread: each turn's question, its answer_id
// (null when the server did not save it), a title, and which mode it was
// (ask / expert / tutor, with the expert or lab id). Never answer text or sources.

const KEY = 'physical-ai:ask:convos';
const MAX = 20;
const MAX_TURNS = 10;
const ANSWER_ID = /^[A-Za-z0-9_-]{10,16}$/;
const TARGET = /^[a-z0-9-]{2,48}$/;
const MODES = ['ask', 'expert', 'tutor'];

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export function cleanConvo(c) {
  if (!c || typeof c !== 'object' || typeof c.id !== 'string') return null;
  const turns = (Array.isArray(c.turns) ? c.turns : [])
    .filter((x) => x && typeof x.q === 'string' && x.q.trim())
    .map((x) => ({ q: x.q.slice(0, 500), a: typeof x.a === 'string' && ANSWER_ID.test(x.a) ? x.a : null }))
    .slice(-MAX_TURNS);
  if (!turns.length) return null;
  const mode = MODES.includes(c.mode) ? c.mode : 'ask';
  return {
    id: c.id.slice(0, 24),
    mode,
    target: mode !== 'ask' && TARGET.test(c.target) ? c.target : null,
    title: str(c.title, 120) || turns[0].q.slice(0, 120),
    turns,
    at: Number(c.at) || 0,
  };
}

export function createConvos(storage = globalThis.localStorage) {
  const read = () => {
    try {
      const raw = JSON.parse(storage?.getItem(KEY) || '[]');
      return Array.isArray(raw) ? raw.map(cleanConvo).filter(Boolean) : [];
    } catch {
      return [];
    }
  };
  const write = (list) => {
    try { storage?.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch { /* blocked or full */ }
  };
  return {
    list: read,
    /** Upserts and moves to the top. Conversations without a saved answer are not kept. */
    save(c, now = Date.now()) {
      const entry = cleanConvo({ ...c, at: now });
      const rest = read().filter((x) => x.id !== c.id);
      if (!entry || !entry.turns.some((t) => t.a)) { write(rest); return null; }
      write([entry, ...rest]);
      return entry;
    },
    get: (id) => read().find((c) => c.id === id) || null,
    remove(id) { write(read().filter((c) => c.id !== id)); },
    clear() { try { storage?.removeItem(KEY); } catch { /* ignore */ } },
  };
}

export const newConvoId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
