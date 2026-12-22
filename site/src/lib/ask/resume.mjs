// Brings a conversation back after Back or a reload. The conversation id (and, when the
// reader leaves through a link, the scroll position) is kept in this history entry, so the
// URL stays as it was.
const CONVO = 'askConvo';
const SCROLL = 'askScroll';

export const rememberConvo = (state, id) => {
  const { [CONVO]: _, [SCROLL]: __, ...rest } = state ?? {};
  return id ? { ...rest, [CONVO]: id } : rest;
};
export const rememberedConvo = (state) => (typeof state?.[CONVO] === 'string' ? state[CONVO] : null);
export const rememberScroll = (state, y) => ({ ...state, [SCROLL]: Math.max(0, Math.round(y)) });

export function createResume() {
  // On window, so links the page handles itself (defaultPrevented) are already settled.
  window.addEventListener('click', (event) => {
    if (event.defaultPrevented || !event.target.closest?.('a[href]') || !rememberedConvo(history.state)) return;
    history.scrollRestoration = 'manual';
    history.replaceState(rememberScroll(history.state, scrollY), '');
  });
  return {
    remember: (id) => history.replaceState(rememberConvo(history.state, id), ''),
    forget() {
      history.scrollRestoration = 'auto';
      history.replaceState(rememberConvo(history.state, null), '');
    },
    /** Reopens the remembered conversation; returns it, or null when there is none to show here. */
    async open(chat, accept = () => true) {
      const id = rememberedConvo(history.state);
      const saved = id && chat.convos.get(id);
      if (!saved || !accept(saved)) return null;
      const y = history.state[SCROLL];
      let moved = false;
      const stop = () => { moved = true; };
      const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
      for (const name of inputs) addEventListener(name, stop, { once: true, passive: true });
      await chat.open({ saved });
      for (const name of inputs) removeEventListener(name, stop);
      if (Number.isFinite(y) && !moved) scrollTo(0, y);
      history.scrollRestoration = 'auto';
      return saved;
    },
  };
}
