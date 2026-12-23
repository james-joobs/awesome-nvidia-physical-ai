// Starts one chat panel (AskChat.astro) on the page.
import { mountChat } from './chat.mjs';
import { createBackend } from './client.mjs';
import { openInquiry } from './inquiry.mjs';

/**
 * @param {HTMLElement} page   element carrying data-ask-config JSON {apiBase, base, siteUrl, locale}
 * @param {{ labels: object, mode: 'ask'|'expert'|'tutor', target?: string|null, extras?: object,
 *   request?: () => object, onSaved?: (c: object) => void, onChange?: () => void, pages?: object,
 *   hold?: () => boolean, scope?: () => string, greeting?: () => string, onTutor?: (event: object) => void,
 *   scroll?: string, scroller?: HTMLElement, sharePath?: string|(() => string), help?: object, surface?: string }} opts  (see mountChat)
 */
export async function bootChat(page, opts) {
  const config = JSON.parse(page.dataset.askConfig);
  const root = page.querySelector('[data-ask-chat]');
  const { mode, backend } = await createBackend(config.apiBase, opts.extras);
  root.querySelector('[data-ask-mock]').hidden = mode !== 'mock';
  const off = root.querySelector('[data-ask-off]');
  off.hidden = mode !== 'off';
  const mockLink = off.querySelector('[data-mock-link]');
  const url = new URL(location.href);
  url.searchParams.set('mock', '1');
  mockLink.href = url.pathname + url.search + url.hash;
  root.querySelector('form[data-composer]').hidden = !backend;
  if (!backend) return { mode, chat: null, config, backend: null };
  const chat = mountChat(root, {
    backend, mode: opts.mode, target: opts.target ?? null, locale: config.locale, labels: opts.labels,
    base: config.base, siteUrl: config.siteUrl, mock: mode === 'mock', request: opts.request, onSaved: opts.onSaved, onChange: opts.onChange, pages: opts.pages,
    hold: opts.hold, scope: opts.scope, greeting: opts.greeting, onTutor: opts.onTutor,
    scroll: opts.scroll, scroller: opts.scroller, sharePath: opts.sharePath, help: opts.help, surface: opts.surface,
    onInquiry: () => openInquiry(),
  });
  window.FalconChat = { conversation: chat.conversation }; // read by the email draft
  return { mode, chat, config, backend };
}

/** Keeps ?mock=1 on internal links inside `scope` while in sample mode. */
export function keepMockLinks(scope, mode) {
  if (mode !== 'mock') return;
  for (const a of scope.querySelectorAll('a[data-keep-mock]')) {
    const url = new URL(a.href, location.href);
    url.searchParams.set('mock', '1');
    a.href = url.pathname + url.search + url.hash;
  }
}
