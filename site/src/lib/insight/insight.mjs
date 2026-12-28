// Visit statistics without cookies. What is sent, and when nothing is: services/insight/CONTRACT.md.
const UTM = ['source', 'medium', 'campaign', 'content', 'term'];
const OFF = 'insight:off';
const LINK = 'insight:link';
const LINK_DAYS = 30; // the server forgets the connection by then
const LINK_MAX = 150;
const DEPTHS = [25, 50, 75, 90];

export function maskText(value, max = 200) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link]')
    .replace(/\+?\d(?:[\s().-]?\d){5,}/g, '[number]')
    .slice(0, max);
}

export function optedOut(storage) {
  try { return (storage ?? globalThis.localStorage).getItem(OFF) === '1'; } catch { return false; }
}
export function setOptOut(off, storage) {
  try { const box = storage ?? globalThis.localStorage; if (off) box.setItem(OFF, '1'); else box.removeItem(OFF); } catch { return false; }
  if (off) setLinked(false, storage);
  return true;
}

/* Connecting a visit with the questions asked in it: only after the visitor has agreed, and only answers that came after that.
   `ids`: the answers connected so far. `out`: those to be disconnected, kept until the server has been told. */
function readLinks(storage) {
  let found;
  try { found = JSON.parse((storage ?? globalThis.localStorage).getItem(LINK)); } catch { /* as if nothing were stored */ }
  const recent = (list) => (Array.isArray(list) ? list : []).filter((x) => Array.isArray(x) && typeof x[0] === 'string' && Date.now() - x[1] < LINK_DAYS * 864e5);
  return { on: found?.on === true, ids: recent(found?.ids), out: recent(found?.out) };
}
function writeLinks(state, storage) {
  try {
    const box = storage ?? globalThis.localStorage;
    if (state.on || state.out.length) box.setItem(LINK, JSON.stringify(state)); else box.removeItem(LINK);
    return true;
  } catch { return false; }
}
export const linked = (storage) => readLinks(storage).on;
/** Taking consent back also disconnects what was connected before. False when the browser cannot store the choice. */
export function setLinked(on, storage) {
  const { ids, out } = readLinks(storage);
  const saved = writeLinks(on ? { on: true, ids, out } : { on: false, ids: [], out: [...out, ...ids] }, storage);
  if (!on) unlink(storage);
  return saved;
}
/** An answer as the statistics may name it. fresh: it has just arrived; only then can it become connected. */
export function answerRef(id, { fresh = false, storage } = {}) {
  const state = readLinks(storage);
  let known = state.on && Boolean(id) && state.ids.some(([one]) => one === id);
  // Beyond the limit nothing more is connected, so that every connection can still be taken back.
  if (state.on && id && fresh && !known && state.ids.length < LINK_MAX) known = writeLinks({ ...state, ids: [...state.ids, [id, Date.now()]] }, storage);
  return known ? { answer_id: id, linked: true } : { answer_id: '', linked: false };
}
let post = null;
/** Sent even when nothing else may be: it only takes something away. What does not arrive is sent again on the next page. */
async function unlink(storage) {
  if (!post) return;
  for (const [id] of readLinks(storage).out) {
    try { if (!(await post({ path: '/', name: 'chat_unlink', data: { answer_id: id } })).ok) return; } catch { return; }
    const state = readLinks(storage);
    writeLinks({ ...state, out: state.out.filter(([one]) => one !== id) }, storage);
  }
}
export function allowed({ nav = globalThis.navigator, storage, host, hosts }) {
  if (!hosts.includes(host) || optedOut(storage)) return false;
  return !(nav?.globalPrivacyControl === true || nav?.doNotTrack === '1' || nav?.webdriver);
}

/** The referrer without anything a visitor typed: other sites as origin, our own as origin + path. */
export function cleanReferrer(referrer, hosts) {
  try {
    const url = new URL(referrer);
    if (!/^https?:$/.test(url.protocol)) return '';
    return hosts.includes(url.hostname) ? url.origin + url.pathname : url.origin;
  } catch { return ''; }
}

export function campaign(search) {
  const params = new URLSearchParams(search);
  const out = {};
  for (const key of UTM) { const value = params.get(`utm_${key}`); if (value) out[key] = maskText(value, 100); }
  return out;
}

export function cleanData(data = {}) {
  const out = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') out[key] = value.slice(0, 200);
    else if (typeof value === 'boolean') out[key] = value;
    else if (Number.isFinite(value)) out[key] = Math.round(value);
  }
  return out;
}

export const newConvo = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(9));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_');
};

let send = null;
/** Records an event. Does nothing until start() has run, and never throws. */
export function track(name, data) { try { send?.(name, cleanData(data)); } catch { /* statistics never break a page */ } }

function linkOf(node, hosts) {
  if (node.tagName !== 'A' || !node.getAttribute('href')) return { kind: 'button', to: '' };
  const url = new URL(node.href, location.href);
  if (url.protocol === 'mailto:') return { kind: 'mail', to: '' };
  if (!/^https?:$/.test(url.protocol)) return { kind: 'link', to: '' };
  if (node.hasAttribute('download')) return { kind: 'download', to: url.pathname };
  return hosts.includes(url.hostname)
    ? { kind: 'link', to: url.hostname === location.hostname ? url.pathname : url.hostname + url.pathname }
    : { kind: 'outbound', to: url.hostname };
}

function areaOf(node) {
  const named = node.closest('[data-insight-area]');
  if (named) return named.dataset.insightArea;
  return node.closest('header, nav, footer, main')?.tagName.toLowerCase() ?? '';
}

/**
 * @param {{ base: string, site: string, hosts: string[] }} config  base '' or site '' turns it off
 * Text a visitor wrote must sit under [data-insight-private]: a click there sends no label.
 */
export function start({ base, site, hosts }) {
  try {
    if (send || !base || !site || !hosts.includes(location.hostname)) return false;
    const endpoint = `${base.replace(/\/+$/, '')}/e`;
    post = (event) => fetch(endpoint, { method: 'POST', body: JSON.stringify({ site, host: location.hostname, ...event }), keepalive: true, credentials: 'omit', mode: 'cors', headers: { 'Content-Type': 'text/plain' } });
    unlink();
    if (!allowed({ host: location.hostname, hosts })) return false;
    const common = {
      path: location.pathname, title: document.title.slice(0, 200),
      ref: cleanReferrer(document.referrer, hosts), utm: campaign(location.search),
      lang: navigator.language, screen: `${screen.width}x${screen.height}`,
    };
    send = (name, data) => {
      if (optedOut()) return;
      post(name ? { ...common, name, data } : common).catch(() => {});
    };
    send();

    let depth = 0;
    const reached = new Set();
    const measure = () => {
      const root = document.documentElement;
      depth = Math.max(depth, Math.min(100, Math.round(((scrollY + innerHeight) / Math.max(root.scrollHeight, 1)) * 100)));
      for (const mark of DEPTHS) if (depth >= mark && !reached.has(mark)) { reached.add(mark); track('scroll', { depth: mark }); }
    };
    let waiting = false;
    addEventListener('scroll', () => {
      if (waiting) return;
      waiting = true;
      setTimeout(() => { waiting = false; measure(); }, 250);
    }, { passive: true });

    let visible = document.visibilityState === 'visible' ? performance.now() : 0;
    let seconds = 0;
    let told = false;
    const pause = () => { if (visible) { seconds += (performance.now() - visible) / 1000; visible = 0; } };
    const leave = () => { pause(); measure(); if (!told) { told = true; track('engage', { seconds: Math.min(1800, seconds), depth }); } };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); else visible = performance.now(); });
    addEventListener('pagehide', leave);

    const seen = new Set(); // calls to action already counted as viewed
    document.addEventListener('click', (event) => {
      try {
        const node = event.target instanceof Element ? event.target.closest('a, button, [role="button"], summary') : null;
        if (!node) return;
        const cta = node.closest('[data-insight-cta]');
        if (cta) {
          const name = cta.dataset.insightCta;
          if (!seen.has(name)) { seen.add(name); track('cta_view', { cta: name }); } // clicked within a second: it was seen
          track('cta_click', { cta: name });
        }
        const secret = node.closest('[data-insight-private]');
        const label = secret ? '' : maskText(node.getAttribute('aria-label') || node.textContent, 80);
        track('click', { label, area: areaOf(node), ...linkOf(node, hosts) });
      } catch { /* see track() */ }
    }, { capture: true });

    if ('IntersectionObserver' in globalThis) {
      const timers = new Map();
      const watcher = new IntersectionObserver((entries) => {
        for (const { target, intersectionRatio } of entries) {
          const cta = target.dataset.insightCta;
          clearTimeout(timers.get(target));
          if (intersectionRatio < 0.5 || seen.has(cta)) continue;
          timers.set(target, setTimeout(() => { if (!seen.has(cta)) { seen.add(cta); track('cta_view', { cta }); } watcher.unobserve(target); }, 1000));
        }
      }, { threshold: [0, 0.5] });
      for (const node of document.querySelectorAll('[data-insight-cta]')) watcher.observe(node);
    }
    return true;
  } catch { return false; }
}
