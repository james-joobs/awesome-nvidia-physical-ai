// The chat panel: a non-modal column beside the page from 1100px, a modal sheet below that.
// Opening, closing and answering never move what the reader was looking at. One panel talks to
// the whole site, an AI guide or a lab tutor; each has its own conversation in this tab (tab.mjs).
import { bootChat, keepMockLinks } from './boot.mjs';
import { el } from './chat.mjs';
import { fill } from './copy.mjs';
import { convoHref } from './recent.mjs';
import { partnerKey, parsePartner } from './tab.mjs';

const root = document.documentElement;

/** Runs a change that reflows `scroller` and puts `anchor` back where it was on screen. */
function holdPlace(anchor, change, scroller = window) {
  const before = anchor?.getBoundingClientRect().top;
  root.style.overflowAnchor = 'none';
  change();
  if (anchor) {
    scroller.scrollBy(0, anchor.getBoundingClientRect().top - before);
    // At the very top there is nothing to scroll back: a little room above does the same.
    const short = before - anchor.getBoundingClientRect().top;
    if (scroller === window && short > .5) document.querySelector('main').style.paddingTop = `${short}px`;
  }
  root.style.overflowAnchor = '';
}

/** Sticky elements stay put by themselves, so they cannot tell where the page is. */
function moves(node) {
  for (let n = node; n && n.localName !== 'main'; n = n.parentElement) if (getComputedStyle(n).position === 'sticky') return false;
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
export async function createPanel(dialog, { config, mode, pill, tab, data }) {
  const { askPath, help, lab } = JSON.parse(dialog.dataset.panel);
  const { labels } = data;
  const siteRoot = askPath.replace(/ask\/$/, '');
  const find = (selector) => dialog.querySelector(selector);
  const header = document.querySelector('.site-header');
  const thread = find('[data-thread]');
  const openAsk = find('[data-open-ask]');
  const wide = find('[data-wide]');
  const picker = find('[data-partner]');
  const intro = find('[data-intro]');
  const coachBox = find('[data-coach]');
  const problem = find('[data-problem]');
  const switchTutor = find('[data-switch]');
  const beside = matchMedia('(min-width: 1100px)');
  let trigger = null;
  let opened = false;
  let pushed = false; // opening added a history entry, so closing goes back
  let switching = false;
  let afterClose = null;
  let place0 = null; // scroll position before and after opening: closing undoes the difference exactly
  let partner = null;
  let coach = null;
  let becoming = 0; // partners being set up; a question sent meanwhile waits, so it reaches the right one
  let sendLater = false;
  const flows = new Map();

  const { chat, backend } = await bootChat(dialog, {
    labels, mode: 'ask', scroll: 'start', scroller: thread, pages: data.pages, help, surface: 'panel',
    extras: {
      experts: new Map(data.guides.map((guide) => [guide.id, { name: { [config.locale]: guide.name } }])),
      tutor: flows, // sample mode answers from these
    },
    hold: () => { if (!becoming && partner) return false; sendLater = true; return true; },
    sharePath: () => (partner.mode === 'ask' ? askPath : partner.mode === 'expert' ? `${siteRoot}experts/?expert=${partner.target}` : `${siteRoot}tutor/${partner.target}/`),
    request: () => coach?.request() ?? {},
    scope: () => coach?.scope() ?? null,
    greeting: () => coach?.greeting() ?? '',
    onTutor: (event) => coach?.onTutor(event),
    onSaved: (convo) => linkAsk(convo),
    onChange: () => { tab.save(partnerKey(partner), chat.snapshot()); changed(); },
  });
  thread.tabIndex = 0; // scrollable with the keyboard

  const linkAsk = (convo) => { openAsk.href = convo ? convoHref(convo, config, mode) : askPath; };
  const hasTalk = () => Boolean(partner && tab.talk(partnerKey(partner)));
  const changed = () => {
    pill.hidden = opened || !hasTalk();
    intro.hidden = thread.childElementCount > 0;
    document.dispatchEvent(new CustomEvent('chatpanel', { detail: { active: Boolean(tab.talk('ask')), partner: partner && partnerKey(partner), open: opened } }));
  };
  new MutationObserver(changed).observe(thread, { childList: true });

  /* ---- Whom the visitor is talking to ---- */

  const option = (value, text) => el('option', { value, text });
  const tutorName = (item) => fill(labels.partnerTutor, { title: item.title });
  const others = data.tutors.filter((item) => item.id !== lab);
  picker.replaceChildren(
    option('ask', labels.partnerSite),
    ...data.tutors.filter((item) => item.id === lab).map((item) => option(`tutor:${item.id}`, tutorName(item))),
    el('optgroup', { label: labels.expertsNav }, ...data.guides.map((guide) => option(`expert:${guide.id}`, guide.name))),
    el('optgroup', { label: labels.partnerOther }, ...others.map((item) => option(`tutor:${item.id}`, tutorName(item)))),
  );
  /** The visitor chose someone else to talk to. */
  const choose = async (next) => {
    const before = partner;
    await turnTo(next);
    if (partner !== before) chat.opened();
  };
  picker.addEventListener('change', () => { choose(parsePartner(picker.value)); });

  switchTutor.addEventListener('click', () => { choose({ mode: 'tutor', target: lab }).then(focusIn); });

  const introduce = () => {
    const guide = partner.mode === 'expert' ? data.guides.find((item) => item.id === partner.target) : null;
    const starters = guide?.starters ?? (partner.mode === 'ask' ? data.starters : []);
    intro.replaceChildren(
      el('p', { class: 'chat-intro-lead', text: guide?.tagline ?? (partner.mode === 'ask' ? data.intro : labels.emptyTutor) }),
      ...(starters.length ? [el('ul', { class: 'ask-starters', 'aria-label': labels.starters }, ...starters.map((q) => {
        const chip = el('button', { type: 'button', class: 'ask-chip', text: q });
        chip.addEventListener('click', () => { chat.ask(q, {}, { how: 'starter' }); thread.focus({ preventScroll: true }); });
        return el('li', {}, chip);
      }))] : []),
    );
  };

  async function startCoach(id) {
    const response = await fetch(`${siteRoot.replace(/ko\/$/, '')}ask-data/tutor/${id}.json`);
    if (!response.ok) throw new Error('tutor data');
    const { flow, courses } = await response.json();
    const { createCoach } = await import('./coach.mjs');
    coachBox.open = false;
    flows.set(id, flow);
    const made = createCoach(coachBox, {
      flow, courses, labels, locale: config.locale, labUrl: id === lab ? '' : `${siteRoot}labs/${id}/`,
      ask: (q) => { chat.ask(q); thread.focus({ preventScroll: true }); },
    });
    if (mode === 'live') {
      backend.tutorLabs().then((list) => {
        const text = list?.labs?.find?.((item) => item?.id === id)?.opening?.[config.locale];
        if (typeof text === 'string' && text.trim() && made.setOpening(text.trim()) && coach === made && !hasTalk()) chat.greet(text.trim());
      }).catch(() => { /* keep the local opening, which has the same wording */ });
    }
    return made;
  }

  let latest = 0;
  /** Changes the partner; an answer still being written to the old one is kept as interrupted. */
  async function become(wanted) {
    // A tab may remember a guide or tutor that this version of the site does not have.
    const list = { tutor: data.tutors, expert: data.guides }[wanted.mode];
    const next = !list || list.some(({ id }) => id === wanted.target) ? wanted : { mode: 'ask', target: null };
    if (partner && partnerKey(next) === partnerKey(partner)) return;
    const turn = ++latest;
    let made = null;
    if (next.mode === 'tutor') {
      try { made = await startCoach(next.target); } catch {
        if (!partner) await become({ mode: 'ask', target: null });
        picker.value = partnerKey(partner);
        problem.textContent = labels.errors.network;
        return;
      }
      if (turn !== latest) return;
    }
    problem.textContent = '';
    partner = next;
    tab.partner = next;
    coach = made;
    coachBox.hidden = !made;
    picker.value = partnerKey(next);
    chat.retarget(next.target, next.mode);
    chat.composer.textarea.placeholder = { ask: labels.continuePlaceholder, expert: labels.expertPlaceholder, tutor: labels.tutorPlaceholder }[next.mode];
    openAsk.hidden = next.mode !== 'ask';
    switchTutor.hidden = !(lab && next.mode === 'tutor' && next.target !== lab);
    const talk = tab.talk(partnerKey(next));
    linkAsk(talk?.turns.some((t) => t.a) ? { id: talk.id, mode: 'ask' } : null);
    introduce();
    if (talk) chat.restore(talk);
    keepMockLinks(document, mode);
    changed();
    thread.scrollTop = thread.scrollHeight;
  }

  /** become(), and then the question that was sent while it was under way. */
  async function turnTo(next) {
    becoming += 1;
    try { await become(next); } finally { becoming -= 1; }
    if (sendLater && !becoming) { sendLater = false; chat.composer.send(); }
  }

  /* ---- Opening and closing ---- */

  // A keyboard would cover half of a touch screen, so only a mouse user lands in the message box.
  const focusIn = () => {
    const typing = matchMedia('(hover: hover) and (pointer: fine)').matches;
    (typing ? chat.composer.textarea : thread.childElementCount ? thread : dialog).focus({ preventScroll: true });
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
  const setState = (changes) => history.replaceState({ ...history.state, ...changes }, '');

  /** @param {{ trigger?: HTMLElement, partner?: object, push?: boolean, focus?: boolean, keep?: boolean, count?: boolean }} options
   *  count: false when the visitor did not open the chat just now (visit statistics) */
  async function show({ trigger: from = null, partner: next = null, push = true, focus = true, keep = true, count = true } = {}) {
    const before = opened ? partner : null;
    if (!opened) {
      trigger = from;
      opened = true;
      if (beside.matches && keep) hold();
      const before = scrollY;
      if (!keep || !beside.matches || from?.closest('[data-hold-height]')) place();
      else holdPlace(from?.closest('main') && moves(from) ? from : readingAt(), place);
      place0 = keep ? [before, scrollY] : null;
      if (beside.matches) tab.open = true;
      else {
        // Set before the new entry is added, so going back over it does not scroll the page either.
        history.scrollRestoration = 'manual';
        if (push) {
          pushed = true;
          history.pushState({ ...history.state, askPanel: 'pushed', askPage: scrollY }, '');
        }
      }
    } else if (from) trigger = from;
    if (next || !partner) await turnTo(next ?? tab.partner);
    if (count && partner !== before) chat.opened();
    if (focus) focusIn();
    changed();
  }

  function finish() {
    if (!opened) return;
    opened = false;
    pushed = false;
    const take = () => {
      if (dialog.open) dialog.close();
      delete root.dataset.chatPanel;
      document.querySelector('main').style.paddingTop = '';
      release();
    };
    if (place0 && (!beside.matches || Math.abs(scrollY - place0[1]) < 2)) {
      const [y] = place0;
      take();
      scrollTo(0, y);
      // Going back to an address with an #anchor makes some browsers jump to it a moment later.
      if (!beside.matches) requestAnimationFrame(() => scrollTo(0, y));
    } else if (beside.matches) holdPlace(readingAt(), take);
    else take();
    for (const name of ['--sheet-height', '--sheet-top']) root.style.removeProperty(name);
    history.scrollRestoration = 'auto';
    tab.open = false;
    changed();
    const back = trigger?.isConnected && trigger.getClientRects().length ? trigger : pill.hidden ? null : pill.querySelector('button');
    back?.focus({ preventScroll: true });
    const then = afterClose;
    afterClose = null;
    then?.();
  }
  /** Closes; a sheet that added a history entry closes by going back over it. */
  function close(then = null) {
    if (!opened) return;
    afterClose = then;
    if (pushed && history.state?.askPanel === 'pushed') history.back();
    else finish();
  }

  let noting = 0;
  const note = () => { if (opened) tab.top = thread.scrollTop; };
  thread.addEventListener('scroll', () => { clearTimeout(noting); noting = setTimeout(note, 300); }, { passive: true });
  addEventListener('scroll', () => { if (opened && beside.matches) syncTop(); }, { passive: true });
  addEventListener('pagehide', note);

  addEventListener('popstate', () => {
    const flag = history.state?.askPanel === 'pushed';
    if (opened && pushed && !flag) finish();
    else if (!opened && flag) {
      if (beside.matches) setState({ askPanel: null });
      else {
        pushed = true;
        show({ push: false, count: false });
      }
    }
  });

  beside.addEventListener('change', () => {
    if (!opened) return;
    switching = true;
    dialog.close();
    release();
    place();
    switching = false;
    tab.open = beside.matches;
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
    tab.save(partnerKey(partner), null);
    chat.restart();
    linkAsk(null);
    changed();
    focusIn();
  });
  const paintWide = () => wide.setAttribute('aria-pressed', String(root.hasAttribute('data-chat-wide')));
  paintWide();
  wide.addEventListener('click', () => {
    const on = !root.hasAttribute('data-chat-wide');
    const top = thread.getBoundingClientRect().top;
    const reading = [...thread.querySelectorAll('.ask-question, .ask-answer-body > *, .ask-answer > *')].find((node) => node.getBoundingClientRect().bottom > top);
    const widen = () => root.toggleAttribute('data-chat-wide', on);
    const still = place0 && Math.abs(scrollY - place0[1]) < 2;
    holdPlace(readingAt(), () => holdPlace(reading, widen, thread));
    if (still) place0[1] = scrollY;
    tab.wide = on;
    paintWide();
  });

  return {
    show,
    /**
     * Opens the panel and asks. Questions from the page go to the whole site, except on a lab whose
     * tutor is already in the conversation. `fresh`: a new subject, so earlier answers are left out.
     * `how` and `surface`: see ask() in chat.mjs.
     */
    async ask(q, { trigger: from, fresh = false, how = 'starter', surface } = {}) {
      const current = partner ?? tab.partner;
      const stay = opened && current.mode === 'tutor' && current.target === lab;
      await show({ trigger: from, partner: stay ? null : parsePartner('ask'), count: !surface });
      if (chat.busy) chat.composer.fill(q, { focus: false, how });
      else chat.ask(q, fresh ? { history: [] } : {}, { how, surface });
    },
    /** Reopens the panel after a page change, Back or a reload, with the thread where it was. */
    async restore() {
      const top = tab.top;
      pushed = history.state?.askPanel === 'pushed';
      const page = history.state?.askPage;
      await show({ push: false, focus: !beside.matches, keep: false, count: false });
      if (pushed && Number.isFinite(page)) {
        scrollTo(0, page);
        place0 = [page, page];
      }
      if (top !== null) thread.scrollTop = top;
    },
    /** Opens on an address that names a guide or a tutor, with its shared conversation or question if it has one. */
    async arrive(next, params) {
      await show({ partner: next, focus: !beside.matches, keep: false });
      const saved = params.get('c') && chat.convos.get(params.get('c'));
      if (params.get('thread')) chat.open({ threadId: params.get('thread') });
      else if (params.get('a')) chat.open({ answerId: params.get('a') });
      else if (saved && saved.mode === next.mode && saved.target === next.target) { if (tab.talk(partnerKey(next))?.id !== saved.id) chat.open({ saved }); }
      else if (params.get('q')) chat.composer.fill(params.get('q'), { focus: beside.matches });
    },
  };
}
