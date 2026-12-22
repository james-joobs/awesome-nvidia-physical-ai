// The chat on the home page. This file stays small: the chat itself (boot.mjs and what it
// imports) loads once the page is idle, or as soon as the visitor starts to use it.
import { resolveMode } from './config.mjs';

/** First questions for a new visitor, taken from the reviewed cards on the Ask page. */
export const STARTER_IDS = ['start-big-picture', 'start-no-gpu', 'sim-midair', 'start-industry'];
export function homeStarters(usecases) {
  const cards = new Map(usecases.categories.flatMap((c) => c.cards).map((card) => [card.id, card]));
  return STARTER_IDS.map((id) => {
    if (!cards.has(id)) throw new Error(`Missing starter question ${id}`);
    return cards.get(id);
  });
}

/** Runs `load` once and shares the result; a failed load can be tried again. */
export function once(load) {
  let pending = null;
  return () => {
    pending ??= load().catch((err) => { pending = null; throw err; });
    return pending;
  };
}

/** The conversation id is kept in this history entry, so Back and reload bring the thread back without changing the URL. */
const STATE_KEY = 'askConvo';
export const rememberConvo = (state, id) => {
  const { [STATE_KEY]: _, ...rest } = state ?? {};
  return id ? { ...rest, [STATE_KEY]: id } : rest;
};
export const rememberedConvo = (state) => (typeof state?.[STATE_KEY] === 'string' ? state[STATE_KEY] : null);

export function mountHomeChat(section) {
  const config = JSON.parse(section.dataset.askConfig);
  const { askPath, help, labels } = JSON.parse(section.dataset.home);
  const { mode } = resolveMode({ base: config.apiBase, search: location.search, host: location.hostname });
  const find = (selector) => section.querySelector(selector);
  const thread = find('[data-thread]');
  const starters = find('[data-starters]');
  const tools = find('[data-tools]');
  const openAsk = find('[data-open-ask]');
  const form = find('form[data-composer]');
  const input = form.querySelector('textarea');

  if (mode === 'off') {
    // No answer server on this page view: the panel already explains it, so nothing else loads.
    find('[data-ask-off]').hidden = false;
    form.hidden = true;
    starters.hidden = true;
    return;
  }
  starters.hidden = false;
  thread.tabIndex = -1;

  const remember = (id) => history.replaceState(rememberConvo(history.state, id), '');
  const sync = () => {
    const active = thread.childElementCount > 0;
    section.toggleAttribute('data-active', active);
    starters.hidden = active;
    tools.hidden = !active;
  };
  new MutationObserver(sync).observe(thread, { childList: true });

  let chat = null;
  const boot = once(async () => {
    const [{ bootChat }, { convoHref }] = await Promise.all([import('./boot.mjs'), import('./recent.mjs')]);
    const linkAsk = (convo) => {
      openAsk.hidden = !convo;
      if (convo) openAsk.href = convoHref(convo, config, mode);
    };
    const booted = await bootChat(section, {
      labels, mode: 'ask', scroll: 'start', sharePath: askPath, help,
      onSaved: (convo) => { linkAsk(convo); remember(convo.id); },
    });
    chat = booted.chat;
    find('[data-new-chat]').addEventListener('click', () => {
      chat.reset();
      linkAsk(null);
      remember(null);
      // Focusing the message box would open the keyboard on a touch screen.
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) chat.composer.textarea.focus();
      else find('h1').focus();
    });
    const saved = chat.convos.get(rememberedConvo(history.state));
    if (saved) {
      linkAsk(saved);
      await chat.open({ saved });
    }
  });

  // The chat code did not arrive (offline, or a new version was just published). Browsers may
  // remember a failed import until the next page load, so "Try again" opens the Ask page with the question.
  let loadError = null;
  const clearLoadError = () => { loadError?.remove(); loadError = null; };
  const showLoadError = (q) => {
    clearLoadError();
    loadError = document.createElement('div');
    loadError.className = 'ask-error';
    loadError.setAttribute('role', 'alert');
    const text = document.createElement('p');
    text.textContent = labels.errors.network;
    const link = (className, href, label) => {
      const a = document.createElement('a');
      a.className = className;
      a.href = href;
      a.textContent = label;
      return a;
    };
    loadError.append(text, link('ask-chip', `${askPath}?${new URLSearchParams({ q })}`, labels.retry), link('plain-link', help.href, help.label));
    form.before(loadError);
  };

  /** Sends a question, loading the chat first if needed. The text stays in the box if loading fails. */
  const ask = async (q, { typed = false } = {}) => {
    try { await boot(); } catch { showLoadError(q); return; }
    clearLoadError();
    if (chat.busy) return;
    if (typed) chat.composer.fill('', { focus: false });
    chat.ask(q);
  };

  // Until the chat has loaded, these stand in for the composer's own handlers.
  form.addEventListener('submit', (event) => {
    if (chat) return;
    event.preventDefault();
    const q = input.value.trim();
    if (q) ask(q, { typed: true });
    else input.focus();
  });
  input.addEventListener('keydown', (event) => {
    if (chat || event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    form.requestSubmit();
  });
  starters.addEventListener('click', (event) => {
    const starter = event.target.closest('[data-starter]');
    if (!starter) return;
    // The buttons disappear once the conversation starts; keep keyboard focus next to it.
    ask(starter.textContent).then(() => { if (chat) thread.focus({ preventScroll: true }); });
  });

  const preload = () => { boot().catch(() => { /* reported when a question is sent */ }); };
  section.addEventListener('focusin', preload, { once: true });
  section.addEventListener('pointerdown', preload, { once: true });
  if (mode === 'mock' || rememberedConvo(history.state)) preload();
  else {
    const whenIdle = () => (window.requestIdleCallback ?? ((run) => setTimeout(run, 1500)))(preload);
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
  }
}
