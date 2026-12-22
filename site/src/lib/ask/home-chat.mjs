// The message box on the home page. The chat it opens (panel.mjs) loads once the page is idle,
// or as soon as the visitor starts to use it.
import { wireEnter } from './enter.mjs';
import { panelEntry } from './panel-entry.mjs';

/** First questions for a new visitor, taken from the reviewed cards on the Ask page. */
export const STARTER_IDS = ['start-big-picture', 'start-no-gpu', 'sim-midair', 'start-industry'];
export function homeStarters(usecases) {
  const cards = new Map(usecases.categories.flatMap((c) => c.cards).map((card) => [card.id, card]));
  return STARTER_IDS.map((id) => {
    if (!cards.has(id)) throw new Error(`Missing starter question ${id}`);
    return cards.get(id);
  });
}

/** The first screen only asks: the conversation itself opens in the chat panel, so the page never grows. */
export function mountHomeChat(section) {
  const { askPath, help, labels } = JSON.parse(section.dataset.home);
  const find = (selector) => section.querySelector(selector);
  const starters = find('[data-starters]');
  const form = find('form[data-composer]');
  const input = form.querySelector('textarea');
  const hint = find('.ask-hint');
  const panel = panelEntry();
  // Without an answer server the box gives way to the panel that explains it.
  find('[data-ask-off]').hidden = Boolean(panel);
  form.hidden = !panel;
  starters.hidden = !panel;
  if (!panel) return;

  // The chat code did not arrive (offline, or a new version was just published). Browsers may
  // remember a failed import until the next page load, so "Try again" opens the Ask page with the question.
  let loadError = null;
  const showLoadError = (q) => {
    loadError?.remove();
    loadError = document.createElement('div');
    loadError.className = 'ask-error';
    loadError.setAttribute('role', 'alert');
    const text = document.createElement('p');
    text.textContent = labels.network;
    const link = (className, href, label) => {
      const a = document.createElement('a');
      a.className = className;
      a.href = href;
      a.textContent = label;
      return a;
    };
    loadError.append(text, link('ask-chip', `${askPath}?${new URLSearchParams({ q })}`, labels.retry), link('plain-link', help.href, help.label));
    form.append(loadError);
  };
  const ask = (q, options) => panel.ask(q, options).then(() => loadError?.remove(), () => showLoadError(q));

  const send = async () => {
    const q = input.value.trim();
    if (!q) { input.focus(); return; }
    await ask(q, { trigger: input });
    if (!loadError?.isConnected && input.value.trim() === q) input.value = '';
  };
  form.addEventListener('submit', (event) => { event.preventDefault(); send(); });
  wireEnter(input, send);
  starters.addEventListener('click', (event) => {
    const starter = event.target.closest('[data-starter]');
    if (starter) ask(starter.textContent, { trigger: starter, fresh: true });
  });

  // While a conversation is going on, say that the box adds to it.
  const first = { placeholder: input.placeholder, hint: hint.textContent };
  document.addEventListener('chatpanel', ({ detail: { active } }) => {
    input.placeholder = active ? labels.continuePlaceholder : first.placeholder;
    hint.textContent = active ? labels.continueHint : first.hint;
  });

  section.addEventListener('focusin', panel.preload, { once: true });
  section.addEventListener('pointerdown', panel.preload, { once: true });
  const whenIdle = () => (window.requestIdleCallback ?? ((run) => setTimeout(run, 1500)))(panel.preload);
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}
