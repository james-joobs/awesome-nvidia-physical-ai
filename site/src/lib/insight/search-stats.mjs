// Counts a search once it has settled, and once per distinct query on a page.
import { maskText, track } from './insight.mjs';
import { destination, measuring } from './site.mjs';

/**
 * How a page came by the ?q= in its address.
 *   'counted'  Back, a reload, or the same words carried over from the page before
 *   'linked'   a link on this site; 'new' anything else
 */
export function arrival(q, { type = performance.getEntriesByType('navigation')[0]?.type, referrer = document.referrer, origin = location.origin } = {}) {
  if (type === 'reload' || type === 'back_forward') return 'counted';
  let from;
  try { from = new URL(referrer); } catch { return 'new'; }
  if (from.origin !== origin) return 'new';
  return from.searchParams.get('q')?.trim() === q ? 'counted' : 'linked';
}

/**
 * @param {'site'|'catalog'} where
 * @param {HTMLInputElement} input  a query is not settled while its text is being composed (Korean)
 */
export function searchStats(where, input, { wait = 1500, send = track, active = measuring } = {}) {
  const counted = new Set();
  let now = null;
  let timer = 0;
  const report = () => {
    clearTimeout(timer);
    const key = now?.q.toLowerCase();
    if (!key || counted.has(key)) return;
    counted.add(key);
    send('search', { q: now.q, where, results: now.results });
  };
  input.addEventListener('compositionstart', () => clearTimeout(timer));
  return {
    /** The results on screen. `hold`: count this query only if a result is opened. `known`: it has been counted. */
    show(q, results, { hold = false, known = false } = {}) {
      clearTimeout(timer);
      const text = active() ? maskText(q) : '';
      now = text ? { q: text, results } : null;
      if (!now) return;
      if (known) counted.add(text.toLowerCase());
      else if (!hold) timer = setTimeout(report, wait);
    },
    opened(rank, href) {
      if (!now) return;
      report();
      send('search_click', { q: now.q, where, rank, to: destination(href) });
    },
  };
}
