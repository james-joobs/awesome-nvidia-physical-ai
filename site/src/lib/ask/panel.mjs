// The chat panel: a non-modal column beside the page from 1100px, a modal sheet below that.
// Opening, closing and answering never move what the reader was looking at.
import { bootChat } from './boot.mjs';
import { activeConvo, openState, savedScroll, setActiveConvo, tabStorage, withOpen, withScroll } from './panel-state.mjs';
import { convoHref } from './recent.mjs';

const root = document.documentElement;
const setState = (state) => history.replaceState(state, '');

/** Runs a change that reflows `scroller` and puts `anchor` back where it was on screen. */
function holdPlace(anchor, change, scroller = window) {
  const before = anchor?.getBoundingClientRect().top;
  root.style.overflowAnchor = 'none';
  change();
  if (anchor) scroller.scrollBy(0, anchor.getBoundingClientRect().top - before);
  root.style.overflowAnchor = '';
}

/** Sticky elements stay put by themselves, so they cannot tell where the page is. */
function moves(node) {
  for (let el = node; el && el.localName !== 'main'; el = el.parentElement) if (getComputedStyle(el).position === 'sticky') return false;
  return true;
}

/** What the reader is looking at: an element near the top left of the window. */
function readingAt() {
  if (scrollY < 1) return null;
  const main = document.querySelector('main');
  const node = document.elementFromPoint(innerWidth * .2, innerHeight * .3);
  return node && node !== main && main.contains(node) ? node : null;
}

/** @param {HTMLDialogElement} dialog  ChatPanel.astro; `pill` is its "Resume chat" button */
export async function createPanel(dialog, { config, mode, pill }) {
  const { askPath, help, labels } = JSON.parse(dialog.dataset.panel);
  const find = (selector) => dialog.querySelector(selector);
  const header = document.querySelector('.site-header');
  const thread = find('[data-thread]');
  const openAsk = find('[data-open-ask]');
  const wide = find('[data-wide]');
  const beside = matchMedia('(min-width: 1100px)');
  const storage = tabStorage();
  let trigger = null;
  let opened = false;
  let pushed = false; // opening added a history entry, so closing goes back
  let switching = false;
  let afterClose = null;
  let restored = null;
  let place0 = null; // scroll position before and after opening: closing undoes the difference exactly

  const linkAsk = (convo) => {
    openAsk.hidden = !convo;
    if (convo) openAsk.href = convoHref(convo, config, mode);
  };
  const { chat } = await bootChat(dialog, {
    labels, mode: 'ask', scroll: 'start', scroller: thread, sharePath: askPath, help,
    onSaved: (convo) => { linkAsk(convo); setActiveConvo(storage, convo.id); },
  });
  thread.tabIndex = -1;

  const changed = () => {
    const active = thread.childElementCount > 0;
    pill.hidden = opened || !(active || chat.convos.get(activeConvo(storage)));
    document.dispatchEvent(new CustomEvent('chatpanel', { detail: { active: !pill.hidden || active } }));
  };
  new MutationObserver(changed).observe(thread, { childList: true });

  /** Brings back this tab's conversation, once. */
  const loadSaved = () => {
    restored ??= (async () => {
      const saved = chat.convos.get(activeConvo(storage));
      if (!saved) return;
      linkAsk(saved);
      await chat.open({ saved });
      thread.scrollTop = thread.scrollHeight;
    })();
    return restored;
  };

  // A keyboard would cover half of a touch screen, so only a mouse user lands in the message box.
  const focusIn = () => {
    const typing = matchMedia('(hover: hover) and (pointer: fine)').matches;
    (typing ? chat.composer.textarea : thread).focus({ preventScroll: true });
  };

  const syncTop = () => root.style.setProperty('--chat-top', `${Math.max(0, header.getBoundingClientRect().bottom)}px`);
  const syncSheet = () => {
    const view = window.visualViewport;
    if (!view || !opened || beside.matches) return;
    root.style.setProperty('--sheet-height', `${view.height}px`);
    root.style.setProperty('--sheet-top', `${view.offsetTop}px`);
  };
  // Parts of the page that must keep their height when it gets narrower (the home first screen).
  const held = [...document.querySelectorAll('[data-hold-height]')];
  const hold = () => {
    const heights = held.map((node) => node.getBoundingClientRect().height);
    held.forEach((node, i) => { node.style.height = `${heights[i]}px`; });
  };
  const release = () => held.forEach((node) => { node.style.height = ''; });
  const place = () => {
    root.dataset.chatPanel = 'open';
    if (beside.matches) { syncTop(); dialog.show(); } else { dialog.showModal(); syncSheet(); }
  };

  function show({ trigger: from = null, push = true, focus = true, keep = true } = {}) {
    if (opened) { if (from) trigger = from; return; }
    trigger = from;
    opened = true;
    if (beside.matches) hold();
    const before = scrollY;
    if (!keep || !beside.matches || from?.closest('[data-hold-height]')) place();
    else holdPlace(from?.closest('main') && moves(from) ? from : readingAt(), place);
    place0 = keep ? [before, scrollY] : null;
    // Set before the new entry is added, so going back over it does not scroll the page either.
    history.scrollRestoration = 'manual';
    if (push) {
      pushed = !beside.matches;
      if (pushed) history.pushState(withOpen(history.state, 'pushed'), '');
      else setState(withOpen(history.state, 'open'));
      note();
    }
    if (focus) focusIn();
    loadSaved();
    changed();
  }

  function finish() {
    if (!opened) return;
    opened = false;
    pushed = false;
    clearTimeout(noting);
    const take = () => {
      if (dialog.open) dialog.close();
      delete root.dataset.chatPanel;
      release();
    };
    if (place0 && (!beside.matches || Math.abs(scrollY - place0[1]) < 2)) {
      const [y] = place0;
      take();
      scrollTo(0, y);
      // Going back to an address with an #anchor makes some browsers jump to it a moment later.
      if (!beside.matches) requestAnimationFrame(() => scrollTo(0, y));
    }
    else if (beside.matches) holdPlace(readingAt(), take);
    else take();
    for (const name of ['--sheet-height', '--sheet-top']) root.style.removeProperty(name);
    history.scrollRestoration = 'auto';
    if (openState(history.state)) setState(withOpen(history.state, null));
    changed();
    const back = trigger?.isConnected && trigger.getClientRects().length ? trigger : pill.querySelector('button');
    back.focus({ preventScroll: true });
    const then = afterClose;
    afterClose = null;
    then?.();
  }
  /** Closes; a sheet that added a history entry closes by going back over it. */
  function close(then = null) {
    if (!opened) return;
    afterClose = then;
    if (pushed && openState(history.state) === 'pushed') history.back();
    else finish();
  }

  // Where the reader is in the page and in the thread, for Back and reload.
  let noting = 0;
  const note = () => { if (opened) setState(withScroll(history.state, scrollY, thread.scrollTop)); };
  const noteSoon = () => { clearTimeout(noting); if (opened) noting = setTimeout(note, 400); };
  thread.addEventListener('scroll', noteSoon, { passive: true });
  addEventListener('scroll', () => { if (opened) { if (beside.matches) syncTop(); noteSoon(); } }, { passive: true });
  window.addEventListener('click', (event) => { if (!event.defaultPrevented && event.target.closest?.('a[href]')) note(); });
  addEventListener('pagehide', note);

  addEventListener('popstate', () => {
    const flag = openState(history.state);
    if (opened) {
      if (!flag && pushed) finish();
      else if (!flag) setState(withOpen(history.state, 'open')); // a link to a section of this page
    } else if (flag === 'pushed' && !beside.matches) {
      pushed = true;
      show({ push: false });
    } else if (flag) setState(withOpen(history.state, null));
  });

  beside.addEventListener('change', () => {
    if (!opened) return;
    switching = true;
    dialog.close();
    release();
    place();
    switching = false;
  });
  addEventListener('resize', () => { if (opened) release(); });
  window.visualViewport?.addEventListener('resize', syncSheet);
  window.visualViewport?.addEventListener('scroll', syncSheet);

  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => { if (opened && !switching && !dialog.open) close(); });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && beside.matches) { event.preventDefault(); close(); }
  });
  dialog.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || beside.matches) return;
    // A link to this page is behind the sheet: close it, then go there.
    const url = new URL(link.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    event.preventDefault();
    close(() => { location.hash = url.hash; document.getElementById(url.hash.slice(1))?.scrollIntoView(); });
  });
  find('[data-close]').addEventListener('click', () => close());
  find('[data-new-chat]').addEventListener('click', () => {
    chat.reset();
    restored = Promise.resolve();
    setActiveConvo(storage, null);
    linkAsk(null);
    changed();
    focusIn();
  });
  wide.addEventListener('click', () => {
    const on = !root.hasAttribute('data-chat-wide');
    const top = thread.getBoundingClientRect().top;
    const reading = [...thread.querySelectorAll('.ask-question, .ask-answer-body > *, .ask-answer > *')].find((node) => node.getBoundingClientRect().bottom > top);
    const widen = () => root.toggleAttribute('data-chat-wide', on);
    const still = place0 && Math.abs(scrollY - place0[1]) < 2;
    holdPlace(readingAt(), () => holdPlace(reading, widen, thread));
    if (still) place0[1] = scrollY;
    wide.setAttribute('aria-pressed', String(on));
  });

  return {
    show,
    /** Opens the panel and asks. `fresh`: a new subject, so the answer does not lean on earlier ones. */
    async ask(q, { trigger: from, fresh = false } = {}) {
      show({ trigger: from });
      await loadSaved();
      if (chat.busy) chat.composer.fill(q, { focus: false });
      else chat.ask(q, fresh ? { history: [] } : {});
    },
    /** Reopens the panel after Back or a reload, with the page and the thread where they were. */
    async restore() {
      const at = savedScroll(history.state);
      pushed = openState(history.state) === 'pushed';
      show({ push: false, focus: !beside.matches, keep: !at });
      if (at) {
        scrollTo(0, at[0]);
        if (!beside.matches) place0 = [at[0], at[0]];
      }
      await loadSaved();
      if (at) thread.scrollTop = at[1];
    },
  };
}
