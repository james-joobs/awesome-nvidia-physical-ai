// What the chat panel remembers. The conversation id lasts for the tab, so a lab opened from an
// answer can go on with it. Whether the panel is open belongs to the history entry:
// 'pushed' means opening it added that entry, so the browser's Back closes it.
const ACTIVE = 'physical-ai:ask:active';
const OPEN = 'askPanel';
const SCROLL = 'askPanelScroll';

export function tabStorage() {
  try { return window.sessionStorage; } catch { return null; }
}
export function activeConvo(storage) {
  try { return storage.getItem(ACTIVE); } catch { return null; }
}
export function setActiveConvo(storage, id) {
  try { if (id) storage.setItem(ACTIVE, id); else storage.removeItem(ACTIVE); } catch { /* blocked: lasts until the page closes */ }
}
export const openState = (state) => (['open', 'pushed'].includes(state?.[OPEN]) ? state[OPEN] : null);
export const withOpen = (state, value) => {
  const { [OPEN]: _, [SCROLL]: __, ...rest } = state ?? {};
  return value ? { ...rest, [OPEN]: value } : rest;
};
export const withScroll = (state, page, thread) => ({ ...state, [SCROLL]: [Math.round(page), Math.round(thread)] });
export const savedScroll = (state) => (Array.isArray(state?.[SCROLL]) && state[SCROLL].every(Number.isFinite) ? state[SCROLL] : null);
