// The small part of the chat panel every page loads: it decides when the panel is needed and
// then loads panel.mjs, which brings the chat with it.
import { resolveMode } from './config.mjs';
import { createTab, parsePartner, partnerKey } from './tab.mjs';

/** Runs `load` once and shares the result; a failed load can be tried again. */
export function once(load) {
  let pending = null;
  return () => {
    pending ??= load().catch((err) => { pending = null; throw err; });
    return pending;
  };
}

/**
 * Whom a link leads to, when the panel can answer it here: the Ask page without a question, an AI
 * guide, or the tutor of the lab on this page. Links to another lab's tutor open that lab.
 * @param {URL} url
 * @param {{ origin: string, root: string, lab?: string }} here  root: base path with the language, "/repo/ko/"
 */
export function partnerFor(url, { origin, root, lab = '' }) {
  if (url.origin !== origin || !url.pathname.startsWith(root)) return null;
  const path = url.pathname.slice(root.length);
  if (path === 'ask/' && !url.search) return parsePartner('ask');
  if (path === 'experts/') return parsePartner(`expert:${url.searchParams.get('expert') ?? /^#guide-(.+)/.exec(url.hash)?.[1] ?? ''}`);
  const tutor = /^tutor\/([a-z0-9-]+)\/$/.exec(path)?.[1];
  return tutor && tutor === lab ? parsePartner(`tutor:${tutor}`) : null;
}

/** On narrow screens the button floats over the page: it leaves while reading down, and rests where it covers no control. */
function keepClear(pill) {
  const button = pill.querySelector('button');
  const controls = 'a, button, input, select, textarea, summary, label, video, canvas';
  const settle = () => {
    if (pill.hidden || getComputedStyle(pill).position !== 'sticky') return;
    for (const lift of [0, 56, 112, 168, 224, 280]) {
      pill.style.setProperty('--lift', `${lift}px`);
      const { left, right, top, bottom } = button.getBoundingClientRect();
      const covers = [left, (left + right) / 2, right - 1].some((x) => [top, (top + bottom) / 2, bottom - 1]
        .some((y) => document.elementsFromPoint(x, y).some((node) => !pill.contains(node) && node.closest(controls))));
      if (!covers) return;
    }
    pill.style.removeProperty('--lift');
  };
  let lastY = scrollY;
  let timer = 0;
  let arriving = true; // jumping to an #anchor or a restored position is not reading down
  setTimeout(() => { arriving = false; lastY = scrollY; }, 800);
  addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(settle, 120);
    if (arriving || Math.abs(scrollY - lastY) < 8) return;
    pill.toggleAttribute('data-away', scrollY > lastY);
    lastY = scrollY;
  }, { passive: true });
  new MutationObserver(settle).observe(pill, { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', settle);
  requestAnimationFrame(settle);
  addEventListener('load', settle);
}

const plainClick = (event) => !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !event.button;
let entry;

/**
 * @returns {null | { ask: (q: string, opts?: { trigger?: HTMLElement, fresh?: boolean, how?: string, surface?: string }) => Promise<void>, preload: () => void, sample: boolean }}
 *   null when no answer server is set for this page view; links then open their pages as usual.
 *   ask rejects when the chat code cannot be loaded.
 */
export function panelEntry() {
  if (entry !== undefined) return entry;
  const root = document.documentElement;
  const dialog = document.querySelector('dialog[data-chat-panel]');
  const config = dialog && JSON.parse(dialog.dataset.askConfig);
  const { mode } = resolveMode({ base: config?.apiBase, search: location.search, host: location.hostname });
  const closed = () => { delete root.dataset.chatPanel; };
  if (!dialog || mode === 'off') {
    closed();
    root.dataset.chatOff = ''; // pages with something to show instead look for this
    return (entry = null);
  }

  const { dataUrl, askPath, lab, partner: pagePartner } = JSON.parse(dialog.dataset.panel);
  const here = { origin: location.origin, root: askPath.replace(/ask\/$/, ''), lab };
  const pill = document.querySelector('[data-chat-resume]');
  const tab = createTab();
  const load = once(async () => {
    const data = fetch(dataUrl).then((response) => { if (!response.ok) throw new Error('chat data'); return response.json(); });
    data.catch(() => { /* reported below */ });
    const { createPanel } = await import('./panel.mjs');
    return createPanel(dialog, { config, mode, pill, tab, data: await data });
  });
  const preload = () => { load().catch(() => { /* reported when it is needed */ }); };
  entry = { preload, sample: mode === 'mock', ask: async (q, opts) => (await load()).ask(q, opts) };

  // Links to a chat open it here; if it cannot load, the link opens its page.
  const target = (node) => {
    const link = node.closest?.('a[href]');
    if (!link || link.hasAttribute('data-full-page')) return null;
    if (link.dataset.askPrompt) return { link, q: link.dataset.askPrompt };
    const partner = partnerFor(new URL(link.href), here);
    return partner && { link, partner };
  };
  document.addEventListener('click', (event) => {
    const hit = plainClick(event) && target(event.target);
    if (!hit) return;
    event.preventDefault();
    const { link, q, partner } = hit;
    (q ? entry.ask(q, { trigger: link, fresh: true }) : load().then((panel) => panel.show({ trigger: link, partner })))
      .catch(() => { location.href = link.href; });
  });
  document.addEventListener('pointerover', (event) => { if (target(event.target)) preload(); }, { passive: true });

  const failed = () => { closed(); pill.hidden = false; };
  // Addresses that name a guide or a tutor (/experts/?expert=…, /tutor/…/) open the chat once;
  // after that the visitor's own choice counts, also on reload.
  const params = new URLSearchParams(location.search);
  const named = parsePartner(pagePartner) ?? (location.pathname === `${here.root}experts/` ? partnerFor(new URL(location.href), here) : null);
  const beside = matchMedia('(min-width: 1100px)').matches;
  if (named && !history.state?.askArrived) {
    history.replaceState({ ...history.state, askArrived: true }, '');
    load().then((panel) => panel.arrive(named, params)).catch(failed);
  } else if (beside ? tab.open : history.state?.askPanel === 'pushed') load().then((panel) => panel.restore()).catch(failed);
  else {
    closed();
    pill.hidden = !tab.talk(partnerKey(tab.partner));
  }
  pill.querySelector('button').addEventListener('click', (event) => {
    const trigger = event.currentTarget;
    load().then((panel) => panel.show({ trigger })).catch(() => { location.href = askPath; });
  });
  keepClear(pill);
  return entry;
}
