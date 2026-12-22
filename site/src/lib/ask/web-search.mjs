// Internet search in answers. The server decides when to search (docs/API.md, Web search); the page
// shows it, and lets the visitor turn it off. Nothing appears while the server has it switched off.
const PREFERENCE = 'physical-ai:ask:web'; // localStorage; 'off' or absent
const FEATURE = 'physical-ai:ask:web-feature'; // sessionStorage; asked for at most every 10 minutes
const KEEP_MS = 10 * 60 * 1000;

const box = (name) => { try { return globalThis[name] ?? null; } catch { return null; } };

/** false once the visitor has turned it off on this device. */
export function webAllowed(storage = box('localStorage')) {
  try { return storage?.getItem(PREFERENCE) !== 'off'; } catch { return true; }
}
export function allowWeb(on, storage = box('localStorage')) {
  try { if (on) storage?.removeItem(PREFERENCE); else storage?.setItem(PREFERENCE, 'off'); } catch { /* this page view only */ }
}

/** Whether the server may search. Any failure counts as no. */
export async function webFeature(backend, storage = box('sessionStorage'), now = Date.now()) {
  if (!backend?.meta) return false;
  try {
    const kept = JSON.parse(storage?.getItem(FEATURE) || 'null');
    if (kept && now - kept.at >= 0 && now - kept.at < KEEP_MS) return kept.on === true;
  } catch { /* ask again */ }
  let on = false;
  try { on = (await backend.meta())?.features?.web_search === true; } catch { return false; }
  try { storage?.setItem(FEATURE, JSON.stringify({ at: now, on })); } catch { /* blocked */ }
  return on;
}
