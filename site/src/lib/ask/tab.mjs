// What this browser tab remembers about the chat (sessionStorage, so it ends with the tab): whether
// the panel is open or wide, whom the visitor is talking to, and each conversation as shown.
// Keeping the finished turns here lets the chat follow the visitor from page to page without
// asking the server again, including answers the server does not store.
const KEY = 'physical-ai:chat'; // also read by the inline script in Base.astro
const PARTNER = /^(ask|(expert|tutor):[a-z0-9-]{2,48})$/;
const MAX_TALKS = 8;
const MAX_TURNS = 12;

export const partnerKey = ({ mode, target }) => (mode === 'ask' ? 'ask' : `${mode}:${target}`);
export function parsePartner(key) {
  if (typeof key !== 'string' || !PARTNER.test(key)) return null;
  const [mode, target = null] = key.split(':');
  return { mode, target };
}

const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const strings = (v, count, n) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, count).map((x) => x.slice(0, n)) : []);
const STATES = ['done', 'pending', 'stopped', 'failed'];

/** One conversation as stored; anything unexpected is dropped. Sources are checked again when shown. */
export function cleanTalk(raw) {
  if (!raw || typeof raw.id !== 'string' || !Array.isArray(raw.turns)) return null;
  const turns = raw.turns.filter((t) => t && typeof t.q === 'string' && t.q.trim()).slice(-MAX_TURNS).map((t) => ({
    q: t.q.slice(0, 500),
    a: typeof t.a === 'string' && /^[A-Za-z0-9_-]{10,16}$/.test(t.a) ? t.a : null,
    scope: typeof t.scope === 'string' ? t.scope.slice(0, 40) : null,
    text: str(t.text, 12000),
    sources: Array.isArray(t.sources) ? t.sources.slice(0, 20) : [],
    // Figures are checked where they are drawn (figure.js); here only their size is.
    visuals: Array.isArray(t.visuals) && JSON.stringify(t.visuals).length <= 12000 ? t.visuals.slice(0, 2) : [],
    web: t.web && typeof t.web === 'object' ? { query: str(t.web.query, 100) } : null,
    followups: strings(t.followups, 3, 300),
    quality: str(t.quality, 20),
    state: STATES.includes(t.state) ? t.state : 'done',
    ...(Number.isInteger(t.n) && t.n > 0 ? { n: t.n } : {}), // its number in the visit statistics
  }));
  // insight: a random id for this conversation in the visit statistics (insight/chat-stats.mjs); it ends with the tab.
  const insight = /^[A-Za-z0-9_-]{12}$/.test(raw.insight) ? { insight: raw.insight } : {};
  return turns.length ? { id: raw.id.slice(0, 24), title: str(raw.title, 120), turns, ...insight } : null;
}

const session = () => { try { return globalThis.sessionStorage ?? null; } catch { return null; } };

export function createTab(storage = session()) {
  let state = {};
  try { state = JSON.parse(storage?.getItem(KEY) || '{}') || {}; } catch { /* blocked or damaged */ }
  if (typeof state !== 'object' || Array.isArray(state)) state = {};
  state.talks = state.talks && typeof state.talks === 'object' ? state.talks : {};
  const write = (keep = state.partner) => {
    // Over the storage limit: drop the oldest other conversation and try again.
    for (;;) {
      try { storage?.setItem(KEY, JSON.stringify(state)); return; } catch {
        const oldest = Object.keys(state.talks).find((key) => key !== keep);
        if (!oldest) return;
        delete state.talks[oldest];
      }
    }
  };
  const set = (name, value) => { state[name] = value; write(); };
  return {
    get open() { return state.open === true; },
    set open(value) { set('open', Boolean(value)); },
    get wide() { return state.wide === true; },
    set wide(value) { set('wide', Boolean(value)); },
    /** Scroll position of the thread. */
    get top() { return Number.isFinite(state.top) ? state.top : null; },
    set top(value) { set('top', Number.isFinite(value) ? Math.round(value) : null); },
    get partner() { return parsePartner(state.partner) ?? { mode: 'ask', target: null }; },
    set partner(value) { set('partner', partnerKey(value)); },
    talk: (key) => cleanTalk(state.talks[key]),
    save(key, talk) {
      const clean = cleanTalk(talk);
      delete state.talks[key];
      if (clean) state.talks[key] = clean;
      for (const old of Object.keys(state.talks).slice(0, -MAX_TALKS)) delete state.talks[old];
      write(key);
    },
  };
}
