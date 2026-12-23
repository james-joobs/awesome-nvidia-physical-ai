// Opens the email draft (public/inquiry/inquiry.js, shared with the company site). Its script,
// styles and text load on the first click; if they cannot load, the link's mailto address opens.
import { resolveMode } from './config.mjs';
import { track } from '../insight/insight.mjs';

const FLAG = 'inquiry';
const flagged = () => Boolean(history.state?.[FLAG]);
let loading = null;
let dialog = null;
let begin = null;

/** Any "Email Falcon Eyes" link on the page: it carries the settings (InquiryLink.astro). */
const link = () => document.querySelector('a[data-inquiry-config]');

function load() {
  loading ??= new Promise((resolve, reject) => {
    const config = JSON.parse(link().dataset.inquiryConfig);
    const { mode, base } = resolveMode({ base: config.apiBase, search: location.search, host: location.hostname });
    const script = document.createElement('script');
    script.src = config.js;
    Object.assign(script.dataset, { lang: config.lang, to: config.to, text: config.text, css: config.css });
    if (mode === 'live') script.dataset.endpoint = `${base}/api/inquiry/draft`;
    const fail = () => { loading = null; script.remove(); reject(new Error('inquiry unavailable')); };
    const timer = setTimeout(fail, 8000);
    script.onerror = () => { clearTimeout(timer); fail(); };
    document.addEventListener('falcon:inquiry-ready', () => { clearTimeout(timer); resolve(window.FalconInquiry); }, { once: true });
    document.head.append(script);
  });
  return loading;
}

/**
 * Steps of the draft for the visit statistics. The dialog holds what the visitor writes, so no label
 * inside it is recorded. The script is shared and stays as it is; its steps are read from the page.
 */
function count(topic) {
  const step = (stage) => track('inquiry', { stage, topic });
  const form = dialog.querySelector('.iq-form');
  let ready = false;
  const shown = () => { if (!ready && dialog.open && !form.hidden) { ready = true; step('draft'); } };
  Object.assign(dialog.dataset, { insightPrivate: '', insightArea: 'inquiry' });
  new MutationObserver(shown).observe(form, { attributes: true, attributeFilter: ['hidden'] });
  dialog.addEventListener('click', (event) => {
    const way = event.target.closest?.('.iq-ways .iq-button');
    if (!way || event.defaultPrevented) return; // prevented: the text has to be copied by hand first
    step(way === dialog.querySelector('.iq-ways button') ? 'copy' : 'mail');
  });
  return () => { ready = false; step('open'); shown(); };
}

/** The browser's Back closes the draft instead of leaving the page. */
function watch(topic) {
  if (dialog) return;
  dialog = document.querySelector('.iq-dialog');
  begin = count(topic);
  dialog.addEventListener('close', () => { if (flagged()) history.back(); });
  addEventListener('popstate', () => { if (dialog.open && !flagged()) dialog.close(); });
}

/** @param {{ note?: string, topic?: string }} options  see inquiry.js */
export async function openInquiry(options = {}) {
  const { topic = '' } = options;
  let draft;
  try { draft = await load(); } catch { track('inquiry', { stage: 'mail', topic }); location.href = link().href; return; }
  if (dialog?.open || !draft.open(options)) return;
  watch(topic);
  begin();
  if (!flagged()) history.pushState({ ...history.state, [FLAG]: true }, '');
}

export function wireInquiry() {
  // The draft lives in memory only, so a reload starts without it.
  if (flagged()) {
    const { [FLAG]: _, ...rest } = history.state;
    history.replaceState(rest, '');
  }
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!event.target.closest?.('a[data-inquiry-config]')) return;
    event.preventDefault();
    openInquiry();
  });
}
