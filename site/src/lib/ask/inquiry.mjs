// Opens the email draft (public/inquiry/inquiry.js, shared with the company site). Its script,
// styles and text load on the first click; if they cannot load, the link's mailto address opens.
import { resolveMode } from './config.mjs';

const FLAG = 'inquiry';
const flagged = () => Boolean(history.state?.[FLAG]);
let loading = null;
let dialog = null;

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

/** The browser's Back closes the draft instead of leaving the page. */
function watch() {
  if (dialog) return;
  dialog = document.querySelector('.iq-dialog');
  dialog.addEventListener('close', () => { if (flagged()) history.back(); });
  addEventListener('popstate', () => { if (dialog.open && !flagged()) dialog.close(); });
}

/** @param {{ note?: string }} options  see inquiry.js */
export async function openInquiry(options = {}) {
  let draft;
  try { draft = await load(); } catch { location.href = link().href; return; }
  if (dialog?.open || !draft.open(options)) return;
  watch();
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
