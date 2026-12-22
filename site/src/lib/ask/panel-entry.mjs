// The small part of the chat panel every page loads: it decides when the panel is needed and
// then loads panel.mjs, which brings the chat with it.
import { resolveMode } from './config.mjs';
import { createConvos } from './convos.mjs';
import { activeConvo, openState, tabStorage } from './panel-state.mjs';

/** Runs `load` once and shares the result; a failed load can be tried again. */
export function once(load) {
  let pending = null;
  return () => {
    pending ??= load().catch((err) => { pending = null; throw err; });
    return pending;
  };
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
  addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(settle, 120);
    if (Math.abs(scrollY - lastY) < 8) return;
    pill.toggleAttribute('data-away', scrollY > lastY);
    lastY = scrollY;
  }, { passive: true });
  new MutationObserver(settle).observe(pill, { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', settle);
  requestAnimationFrame(settle);
  addEventListener('load', settle);
}

const plainClick = (event) => !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !event.button;
let entry = null;

/**
 * @returns {null | { ask: (q: string, opts?: { trigger?: HTMLElement, fresh?: boolean }) => Promise<void>, preload: () => void }}
 *   null when no answer server is set for this page view; links then open the Ask page as usual.
 *   ask rejects when the chat code cannot be loaded.
 */
export function panelEntry() {
  if (entry) return entry;
  const dialog = document.querySelector('[data-chat-panel]');
  if (!dialog) return null;
  const config = JSON.parse(dialog.dataset.askConfig);
  const { mode } = resolveMode({ base: config.apiBase, search: location.search, host: location.hostname });
  if (mode === 'off') return null;

  const pill = document.querySelector('[data-chat-resume]');
  const load = once(async () => {
    const { createPanel } = await import('./panel.mjs');
    return createPanel(dialog, { config, mode, pill });
  });
  const preload = () => { load().catch(() => { /* reported when it is needed */ }); };
  entry = { preload, ask: async (q, opts) => (await load()).ask(q, opts) };

  // "Ask about this" links put their question in the panel; if it cannot load they open the Ask page.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[data-ask-prompt]');
    if (!link || !plainClick(event)) return;
    event.preventDefault();
    entry.ask(link.dataset.askPrompt, { trigger: link, fresh: true }).catch(() => { location.href = link.href; });
  });
  document.addEventListener('pointerover', (event) => { if (event.target.closest?.('a[data-ask-prompt]')) preload(); }, { passive: true });

  if (createConvos().get(activeConvo(tabStorage()))) {
    if (openState(history.state)) load().then((panel) => panel.restore()).catch(() => { pill.hidden = false; });
    else pill.hidden = false;
  }
  pill.querySelector('button').addEventListener('click', (event) => {
    const trigger = event.currentTarget;
    load().then((panel) => panel.show({ trigger })).catch(() => { location.href = JSON.parse(dialog.dataset.panel).askPath; });
  });
  keepClear(pill);
  return entry;
}
