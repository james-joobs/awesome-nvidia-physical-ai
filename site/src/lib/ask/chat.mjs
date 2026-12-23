// Browser-side chat: composer, streamed answers, citations, sources, follow-ups,
// share links and the local conversation list. Shared by Ask, AI guides and Tutor.

import { linkIcon } from '../link-icon.mjs';
import '../figure/figure.js'; // sets globalThis.FalconFigure; the company site uses the same file
import { ApiError, stripTutorTag } from './api.mjs';
import { createConvos, newConvoId } from './convos.mjs';
import { fill } from './copy.mjs';
import { wireEnter } from './enter.mjs';
import { forEmail, wantsPerson } from './inquiry-wanted.mjs';
import { renderMarkdown } from './markdown.mjs';
import { nextSteps, normalizeSources, oneLine, ownLinks, splitCited } from './sources.mjs';
import { youtubeFrame, youtubeNote } from '../youtube.mjs';
import { allowWeb, webAllowed, webFeature } from './web-search.mjs';
import { chatStats } from '../insight/chat-stats.mjs';
import { track } from '../insight/insight.mjs';

const figures = globalThis.FalconFigure;
const MAX = 500;
const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  send: 'M4 12h15m-6-6 6 6-6 6',
  stop: 'M7 7h10v10H7z',
  external: 'M7 17 17 7M7 7h10v10',
  play: 'M8 5v14l11-7z',
  copy: 'M9 9h10v10H9zM5 15V5h10',
  page: 'M6 3h8l4 4v14H6zM14 3v5h4m-9 5h6m-6 4h6',
  share: 'M8 12h8M12 8l4 4-4 4M4 5v14h16',
};

export function icon(name, size = 16) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  for (const [k, v] of Object.entries({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(k, String(v));
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
}

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

/** Message box: grows with the text, and its button becomes Stop while an answer is written. */
export function wireComposer(form, { onSend, onStop, labels }) {
  const ta = form.querySelector('textarea');
  const btn = form.querySelector('button[type="submit"], button[data-send]');
  const btnText = btn.querySelector('.sr-only');
  const btnIcon = btn.querySelector('[data-icon]');
  let busy = false;
  let suggested = ''; // a question of ours put into the box; sent as it is, it was not typed

  const grow = () => {
    ta.style.height = 'auto';
    const max = Math.round(parseFloat(getComputedStyle(ta).lineHeight || '24') * 7);
    ta.style.height = `${Math.min(ta.scrollHeight, max)}px`;
  };
  const paint = () => {
    btn.classList.toggle('is-stop', busy);
    btn.type = busy ? 'button' : 'submit';
    btnText.textContent = busy ? labels.stop : labels.send;
    btnIcon.replaceChildren(icon(busy ? 'stop' : 'send', 18));
  };
  const send = () => {
    if (busy) return;
    const q = ta.value.trim().slice(0, MAX);
    if (!q) { ta.focus(); return; }
    if (onSend(q, q === suggested ? 'starter' : 'typed') !== false) { ta.value = ''; grow(); }
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); send(); });
  btn.addEventListener('click', (e) => { if (busy) { e.preventDefault(); onStop(); } });
  ta.addEventListener('input', grow);
  ta.addEventListener('keydown', (e) => { if (e.key === 'Escape' && busy) { e.preventDefault(); onStop(); } });
  wireEnter(ta, send);
  paint();
  return {
    textarea: ta,
    send,
    setBusy(v) { busy = Boolean(v); paint(); },
    fill(text, { focus = true, how = 'starter' } = {}) {
      ta.value = String(text).slice(0, MAX);
      suggested = how === 'starter' ? ta.value.trim() : '';
      grow();
      if (focus) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    },
  };
}

/** GitHub and Hugging Face links carry their logo (styles/site.css), others an arrow. */
function linkMark(href) {
  const name = linkIcon(href);
  return name === 'external' ? icon(name, 14) : el('span', { class: `logo logo-${name}`, 'aria-hidden': 'true' });
}

function errorMessage(err, labels) {
  const kind = err instanceof ApiError ? err.kind : 'http';
  const text = labels.errors[kind] || labels.errors.http;
  return fill(text, { s: err?.retryAfter || 10 });
}

/** Link that reopens a shared thread or answer; `path` sends it to another page of this site and may carry a query. */
export function shareUrl({ href, path, param, id, mock = false }) {
  const url = new URL(path || href, href);
  if (!path) url.search = '';
  url.hash = '';
  url.searchParams.set(param, id);
  if (mock) url.searchParams.set('mock', '1');
  return url.href;
}

// Errors where the server, not the question, is the problem.
const SERVER_ERRORS = ['network', 'busy', 'unavailable', 'http', 'stream', 'rate_limited'];

/** Error box. When the server is at fault it also offers `help`, somewhere useful to go meanwhile. */
export function errorNote(err, labels, help = null) {
  const kind = err instanceof ApiError ? err.kind : 'http';
  const note = el('div', { class: 'ask-error', role: 'alert' }, el('p', { text: errorMessage(err, labels) }));
  if (help && SERVER_ERRORS.includes(kind)) note.append(el('a', { class: 'plain-link', href: help.href, text: help.label }));
  return note;
}

/**
 * @param {HTMLElement} root  element with [data-thread], [data-live] and form[data-composer]; its
 *   data-pages JSON (see nextPages in content.mjs) names the pages the cards under an answer can show
 * @param {{ backend: object, mode: 'ask'|'expert'|'tutor', target?: string|null, locale: 'en'|'ko',
 *   base: string, siteUrl: string, labels: object, mock?: boolean,
 *   request?: () => object, onSaved?: (convo: object) => void, onChange?: () => void, pages?: object,
 *   scope?: () => string, greeting?: () => string, onTutor?: (event: object) => void,
 *   scroll?: 'nearest'|'start', scroller?: HTMLElement, sharePath?: string|(() => string), help?: { href: string, label: string },
 *   onInquiry?: () => void }} opts
 *   scope: tutor only; the learner's place, so `history` sends only answers of the same
 *     prerequisite, step or quiz question (that is how the server climbs the hint ladder).
 *   greeting: a first assistant message shown in an empty conversation (the tutor's opening).
 *   onTutor: called with the `tutor` control event after a tutor answer has finished.
 *   onChange: called whenever a turn starts or ends, to keep a snapshot().
 *   scroll: where a new question lands in the viewport ('start' leaves room for the answer below it).
 *   scroller: the element that scrolls the thread, when it is not the page; the page then never moves.
 *   hold: true while a typed question must wait (it stays in the box); the caller then runs composer.send().
 *   sharePath: page that opens share links, when it is not this one.
 *   help: link shown with server errors.
 *   surface: the name of this chat in the visit statistics when it talks to the whole site (default 'ask').
 *   onInquiry: opens an email draft; offered only under answers to questions about price, training,
 *     projects or contact, and when the site has no answer.
 */
export function mountChat(root, opts) {
  const { backend, locale, labels } = opts;
  let { mode } = opts;
  let target = opts.target ?? null;
  const thread = root.querySelector('[data-thread]');
  const live = root.querySelector('[data-live]');
  const convos = createConvos();
  let convo = { id: newConvoId(), mode, target, title: '', turns: [] };
  let controller = null;
  let turnSeq = 0;

  const announce = (text) => { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 30); };
  const scopeNow = () => (opts.scope ? opts.scope() : null);
  const stats = chatStats({ sample: opts.mock });
  const whereNow = () => (mode === 'ask' ? { surface: opts.surface ?? 'ask', scope: '' } : { surface: mode, scope: `${mode}:${target}` });
  // Answers from the internet are not stored, so the server cannot build on them: after one, a question starts afresh.
  const history = () => {
    const scope = scopeNow();
    return convo.turns.slice(convo.turns.findLastIndex((t) => t.web) + 1).filter((t) => t.a && (scope === null || t.scope === scope)).map((t) => t.a).slice(-2);
  };
  // Shown and copied text names the address the reader is on. The stored text stays as it came: figures count its characters.
  const own = (text) => ownLinks(text, opts.siteUrl);
  const clean = (text) => (mode === 'tutor' ? stripTutorTag(text) : text);
  let greetingNode = null;
  const pages = opts.pages ?? JSON.parse(root.dataset.pages || '{}');
  const ctx = { locale, base: opts.base, siteUrl: opts.siteUrl };

  const composer = wireComposer(root.querySelector('form[data-composer]'), {
    labels,
    onSend: (q, how) => { if (opts.hold?.()) return false; ask(q, {}, { how }); return true; }, // held: the text stays in the box
    onStop: () => controller?.abort(),
  });

  // The switch for internet search: there only if the server can search, and never for a tutor.
  const webSwitch = root.querySelector('[data-web-switch]');
  let webOn = webAllowed();
  let webOffered = false;
  const paintWeb = () => { if (webSwitch) webSwitch.hidden = !webOffered || mode === 'tutor'; };
  if (webSwitch) {
    const input = webSwitch.querySelector('input');
    input.checked = webOn;
    input.addEventListener('change', () => { webOn = input.checked; allowWeb(webOn); });
    webFeature(backend).then((on) => { webOffered = on; paintWeb(); });
  }

  /** Labs and guides the answer cites, as places to go now. The tutor page is already inside a lab. */
  function renderNext(sources, text) {
    const steps = mode === 'tutor' ? [] : nextSteps(sources, text, { ...ctx, pages });
    if (!steps.length) return null;
    const link = (href) => (opts.mock ? `${href}?mock=1` : href);
    return el('section', { class: 'ask-next', 'aria-label': labels.nextTitle },
      el('h3', { class: 'ask-sources-title', text: labels.nextTitle }),
      el('ul', {}, ...steps.map((step) => el('li', {},
        el('span', { class: 'ask-next-thumb', 'aria-hidden': 'true' },
          step.image ? el('img', { src: step.image, alt: '', loading: 'lazy', decoding: 'async' }) : icon('page', 22)),
        el('div', { class: 'ask-next-copy' }, el('span', { class: 'ask-tag', text: step.label }), el('strong', { text: step.title })),
        el('div', { class: 'ask-next-actions' },
          el('a', { class: 'ask-btn', href: link(step.href), 'aria-label': `${step.kind === 'lab' ? labels.openLab : labels.openGuide}: ${step.title}` },
            step.kind === 'lab' ? labels.openLab : labels.openGuide),
          step.tutor ? el('a', { class: 'plain-link', href: link(step.tutor), 'aria-label': `${labels.tutorStart}: ${step.title}`, text: labels.tutorStart }) : null)))));
  }

  /** Cited sources as a short list; the excerpts, and sources the answer did not use, open together. */
  function renderSources(turnId, list, text, seen) {
    if (!list.length) return null;
    const split = splitCited(list, text);
    const cited = split.cited.filter((src) => src.type !== 'web'); // these have their own list (renderWeb)
    const rest = split.rest.filter((src) => src.type !== 'web');
    if (!cited.length && !rest.length) return null;
    const section = el('section', { class: 'ask-sources', 'aria-label': labels.sources },
      el('h3', { class: 'ask-sources-title', text: labels.sources }));
    if (cited.length) section.append(el('ol', { class: 'ask-source-list' }, ...cited.map((src) => sourceRow(turnId, src, seen))));
    const excerpts = cited.filter((src) => src.snippet);
    if (excerpts.length || rest.length) {
      section.append(el('details', { class: 'ask-details ask-sources-more' },
        el('summary', { text: labels.sourceDetails }),
        excerpts.length ? el('ol', { class: 'ask-excerpts' }, ...excerpts.map((src) => el('li', {}, ...sourceDetail(src)))) : null,
        rest.length ? el('p', { class: 'ask-sources-title', text: labels.moreSources }) : null,
        rest.length ? el('ol', { class: 'ask-source-list' }, ...rest.map((src) => sourceRow(turnId, src, seen))) : null));
    }
    return section;
  }

  /** Pages from the internet that the answer cites, apart from our own sources and marked as unchecked. */
  function renderWeb(turnId, list, text, query, seen) {
    const { cited } = splitCited(list.filter((src) => src.type === 'web'), text);
    if (!cited.length) return null;
    const words = oneLine(query, 100);
    return el('section', { class: 'ask-sources ask-web-sources', 'aria-label': labels.webSources },
      el('h3', { class: 'ask-sources-title', text: labels.webSources }),
      el('p', { class: 'ask-web-note' }, el('strong', { text: labels.webUnchecked }), words ? ` ${fill(labels.webWords, { words })}` : ''),
      el('ol', { class: 'ask-source-list' }, ...cited.map((src) => sourceRow(turnId, src, seen))));
  }

  const numberTag = (src) => el('span', { class: 'ask-src-n', 'aria-hidden': 'true', text: String(src.n) });

  function sourceRow(turnId, src, seen) {
    const title = src.video && opts.mock
      ? el('span', { class: 'ask-src-title', text: src.title })
      : el('a', { class: 'ask-src-title', href: src.href, ...(src.external ? { rel: src.type === 'web' ? 'noopener noreferrer nofollow' : 'noopener noreferrer', target: '_blank' } : {}) },
        src.title, src.type === 'web' ? icon('external', 14) : src.external ? linkMark(src.href) : null);
    if (title.href) title.addEventListener('click', () => stats.source(seen, src));
    const body = el('div', { class: 'ask-src-body' }, title, el('p', { class: 'ask-src-meta' },
      el('span', { class: 'ask-tag', text: src.type === 'web' ? src.host : src.label }),
      src.date ? el('time', { datetime: src.date, text: src.edited ? fill(labels.webEdited, { date: src.date }) : src.date }) : null));
    if (src.type === 'web' && src.snippet) body.append(el('p', { class: 'ask-src-snippet', text: src.snippet }));
    if (src.video) body.append(videoControl(src, seen));
    return el('li', { class: 'ask-src', id: `src-${turnId}-${src.n}`, tabindex: '-1' }, numberTag(src), body);
  }

  function sourceDetail(src) {
    return [numberTag(src), el('div', { class: 'ask-src-body' },
      el('p', { class: 'ask-src-meta' },
        el('span', { class: 'ask-src-section', text: src.section || src.title }),
        labels.provenance[src.provenance] ? el('span', { class: `ask-prov ask-prov-${src.provenance}`, text: labels.provenance[src.provenance] }) : null),
      el('p', { class: 'ask-src-snippet', text: src.snippet }))];
  }

  function videoControl(src, seen) {
    if (opts.mock) return el('p', { class: 'ask-src-note', text: labels.sampleVideo });
    const wrap = el('div', { class: 'ask-video' });
    const note = el('small', { class: 'ask-video-note', text: youtubeNote(locale) });
    const play = el('button', { type: 'button', class: 'ask-chip ask-play' }, icon('play', 14), fill(labels.play, { t: src.video.time }));
    play.addEventListener('click', () => {
      stats.source(seen, { n: src.n, href: src.video.embed });
      track('video', { id: src.video.id });
      const frame = youtubeFrame(src.video.embed, src.title);
      const close = el('button', { type: 'button', class: 'ask-chip', text: labels.closeVideo });
      close.addEventListener('click', () => { wrap.replaceChildren(play, note); play.focus(); });
      wrap.replaceChildren(el('div', { class: 'ask-video-frame' }, frame), close);
      close.focus();
    });
    wrap.append(play, note);
    return wrap;
  }

  function bringIntoView(node, block, behavior = 'auto') {
    const box = opts.scroller;
    if (!box) { node.scrollIntoView({ block, behavior }); return; }
    const gap = 16;
    const above = node.getBoundingClientRect().top - box.getBoundingClientRect().top - gap;
    const below = node.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + gap;
    const by = block === 'start' || above < 0 ? above : Math.max(0, Math.min(below, above));
    box.scrollBy({ top: by, behavior });
  }

  function makeCiter(turnId, sources, seen) {
    const known = new Map(sources.map((src) => [src.n, src]));
    return (n) => {
      if (!known.has(n)) return null;
      const a = el('a', { class: 'ask-cite', href: `#src-${turnId}-${n}`, 'aria-label': fill(labels.source, { n }) }, String(n));
      a.addEventListener('click', (e) => {
        const node = document.getElementById(`src-${turnId}-${n}`);
        if (!node) return;
        stats.source(seen, known.get(n));
        e.preventDefault();
        bringIntoView(node, 'nearest', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
        node.focus({ preventScroll: true });
      });
      return a;
    };
  }

  function turnShell(q) {
    turnSeq += 1;
    const turnId = `t${turnSeq}`;
    const body = el('div', { class: 'ask-answer-body' });
    const status = el('p', { class: 'ask-status' });
    const answer = el('div', { class: 'ask-answer', 'aria-labelledby': `${turnId}-a` },
      el('h3', { class: 'ask-by', id: `${turnId}-a`, text: labels.answer }), body, status); // below the text, so nothing moves when it goes
    const li = el('li', { class: 'ask-turn' },
      el('div', { class: 'ask-question' }, el('span', { class: 'sr-only', text: `${labels.you}: ` }), el('p', { text: q })),
      answer);
    thread.append(li);
    return { turnId, li, answer, body, status };
  }

  /**
   * Writes the answer into its box, with a figure at its place. A figure that is already there is
   * not touched: only the text around it is renewed, so it keeps its focus and its size.
   */
  function fillBody(shell, text, sources, visuals, seen) {
    const cite = makeCiter(shell.turnId, sources, seen);
    const write = (part) => renderMarkdown(document, own(part), cite);
    const item = figures.list(visuals, text)[0];
    if (!item) { shell.body.replaceChildren(write(text)); return; }
    let node = shell.body.querySelector(':scope > .fig');
    if (!node) {
      node = figures.render(item.figure, { lang: locale, cite });
      shell.body.replaceChildren(node);
    }
    while (node.previousSibling) node.previousSibling.remove();
    while (node.nextSibling) node.nextSibling.remove();
    node.before(write(text.slice(0, item.at)));
    node.after(write(text.slice(item.at)));
  }

  function renderInquiry(q, quality) {
    const reason = wantsPerson(q) ? labels.inquiryWanted : quality === 'no_evidence' ? labels.inquiryNoAnswer : '';
    if (!reason || !opts.onInquiry) return null;
    const button = el('button', { type: 'button', class: 'ask-btn', 'aria-haspopup': 'dialog', text: labels.inquiryButton });
    button.addEventListener('click', () => opts.onInquiry());
    return el('div', { class: 'ask-inquiry' }, el('p', { text: reason }), button);
  }

  /** Adds what belongs under a finished answer; returns how many sources it cites. */
  function finishTurn(shell, { q = '', text, visuals = [], sources, followups, quality, answerId, fallback = false, web = null, seen }) {
    if (text) fillBody(shell, text, sources, visuals, seen);
    shell.status.remove();
    if (fallback && labels.fallback?.[mode]) shell.answer.append(el('p', { class: 'ask-note ask-note-quiet', text: labels.fallback[mode] }));
    // Asked about training or a project and the site has nothing: the way to a person comes first,
    // and "try other words" would be the wrong advice.
    const inquiry = text ? renderInquiry(q, quality) : null;
    const offerFirst = inquiry && quality === 'no_evidence' && wantsPerson(q);
    if (offerFirst) shell.body.before(inquiry);
    else if (quality && labels.quality[quality]) shell.answer.append(el('p', { class: 'ask-note', text: labels.quality[quality] }));
    // A source that only the figure cites is a cited source too.
    const cited = [text, ...figures.list(visuals, text).map((item) => figures.toText(item.figure, locale))].join('\n');
    const nextNode = quality === 'no_evidence' ? null : renderNext(sources, cited);
    if (nextNode) shell.answer.append(nextNode);
    const srcNode = renderSources(shell.turnId, sources, cited, seen);
    if (srcNode) shell.answer.append(srcNode);
    const webNode = renderWeb(shell.turnId, sources, cited, web?.query, seen);
    if (webNode) shell.answer.append(webNode);
    if (followups?.length) {
      const list = el('ul', {}, ...followups.map((q) => {
        const b = el('button', { type: 'button', class: 'ask-chip', text: own(q) });
        b.addEventListener('click', () => ask(q, {}, { how: 'followup', surface: seen.surface }));
        return el('li', {}, b);
      }));
      shell.answer.append(el('div', { class: 'ask-follow' }, el('p', { text: labels.followups }), list));
    }
    if (inquiry && !offerFirst) shell.answer.append(inquiry);
    if (web && text) shell.answer.append(el('p', { class: 'ask-afresh', text: labels.webAfresh })); // shown under the last answer only (ask.css)
    const actions = el('div', { class: 'ask-actions' });
    if (text) {
      const copyBtn = el('button', { type: 'button', class: 'ask-action' }, icon('copy', 15), labels.copyAnswer);
      copyBtn.addEventListener('click', async () => {
        stats.action('copy', seen);
        try { await navigator.clipboard.writeText(`${own(figures.withText(text, visuals, locale))}\n\n${labels.copiedFrom}`); announce(labels.copied); } catch { /* clipboard blocked */ }
      });
      actions.append(copyBtn);
    }
    if (answerId) {
      const share = el('button', { type: 'button', class: 'ask-action' }, icon('share', 15), labels.share);
      const out = el('p', { class: 'ask-share-out', role: 'status' });
      share.addEventListener('click', () => { stats.action('share', seen); shareThread(answerId, out); });
      actions.append(share, out);
    }
    if (actions.childElementCount) shell.answer.append(actions);
    return splitCited(sources, cited).cited.length;
  }

  const linkTo = (param, id) => shareUrl({ href: location.href, path: typeof opts.sharePath === 'function' ? opts.sharePath() : opts.sharePath, param, id, mock: opts.mock });

  async function shareThread(answerId, out) {
    let href;
    try {
      const { thread_id: id } = await backend.createThread(answerId);
      href = linkTo('thread', id);
    } catch {
      href = linkTo('a', answerId);
    }
    try {
      await navigator.clipboard.writeText(href);
      out.textContent = labels.shareCopied;
    } catch {
      out.textContent = fill(labels.shareReady, { url: href });
    }
  }

  /**
   * @param {{ how?: 'typed'|'followup'|'starter'|'retry', surface?: string, n?: number }} origin  for the visit statistics;
   *   surface: where the question was asked, when that is not this chat. Its answer and follow-ups count there too.
   */
  async function ask(q, extra = {}, { how = 'typed', surface, n } = {}) {
    if (controller) return;
    const shell = turnShell(q);
    const talk = convo; // the visitor may switch to another conversation before the answer ends
    const turn = { q, a: null, scope: scopeNow(), state: 'pending' };
    talk.turns.push(turn);
    if (!talk.title) talk.title = q.slice(0, 120);
    const place = opts.request ? opts.request() : {};
    const step = { phase: place.phase, step: place.phase === 'step' ? place.step : '' };
    const seen = stats.asked(talk, turn, { ...whereNow(), ...(surface ? { surface } : {}), how, n, ...step });
    let firstMs;
    const running = new AbortController();
    controller = running;
    const changed = () => { if (talk === convo) opts.onChange?.(); };
    changed();
    composer.setBusy(true);
    shell.answer.setAttribute('aria-busy', 'true');
    shell.status.textContent = labels.searching;
    announce(labels.searching);
    bringIntoView(shell.li, opts.scroll ?? 'nearest');

    let text = '';
    let visuals = [];
    let sources = [];
    let followups = [];
    let quality = '';
    let answerId = null;
    let fallback = false;
    let web = null;
    let tutorEvent = null;
    let frame = 0;
    const paint = () => {
      frame = 0;
      fillBody(shell, clean(text), sources, visuals, seen);
    };
    const handlers = {
      onStatus: (stage, detail) => {
        const words = stage === 'web_searching' ? oneLine(detail?.query, 100) : '';
        const line = words ? fill(labels.webSearching, { words }) : Object.hasOwn(labels, stage) ? labels[stage] : '';
        if (typeof line !== 'string' || !line) return;
        shell.status.textContent = line;
        if (words) announce(line);
      },
      onMeta: (meta) => {
        fallback = meta?.fallback === true;
        if (meta?.web?.status === 'ok') web = { query: oneLine(meta.web.query, 100) };
      },
      onTutor: (event) => { tutorEvent = event; },
      onSources: (list) => { turn.sources = list; sources = normalizeSources(list, ctx); },
      onDelta: (t) => {
        firstMs ??= stats.since(seen);
        text += t;
        if (shell.status.textContent !== labels.generating) shell.status.textContent = labels.generating;
        if (!frame) frame = requestAnimationFrame(paint);
      },
      // It goes below what has been written so far, even if the server names an earlier place:
      // text that is being read must not move.
      onVisual: (raw) => {
        if (visuals.length || !figures.parse(raw)) return;
        visuals = [{ ...raw, at: text.length }];
        if (!frame) frame = requestAnimationFrame(paint);
      },
      onQuality: ({ quality: qv }) => { quality = qv; },
      onFollowups: (list) => { followups = list; },
      onDone: (done) => {
        if (done.not_stored === 'web') web ??= { query: '' };
        else if (done.answer_id) web = null; // stored: nothing from the internet is in it
        answerId = typeof done.answer_id === 'string' ? done.answer_id : null;
      },
    };
    const request = { q, history: history(), ...(webOn || mode === 'tutor' ? {} : { web: false }), ...place, ...extra };
    try {
      if (mode === 'expert') await backend.expertAsk(target, request, handlers, running.signal);
      else if (mode === 'tutor') await backend.tutorAsk(target, request, handlers, running.signal);
      else await backend.ask(request, handlers, running.signal);
      const ms = stats.since(seen);
      if (frame) cancelAnimationFrame(frame);
      turn.a = answerId;
      seen.answer_id = answerId ?? '';
      text = clean(text);
      Object.assign(turn, { text, visuals, followups, quality, web, state: 'done' });
      const cited = finishTurn(shell, { q, text, visuals, sources, followups, quality, answerId, fallback, web, seen });
      stats.answered(seen, { quality, ms, firstMs, sources: cited, web: Boolean(web), followups: followups.length });
      if (mode === 'tutor' && tutorEvent) stats.tutor(seen, step, tutorEvent);
      announce(labels.answerReady);
      if (mode === 'tutor' && opts.onTutor) opts.onTutor(tutorEvent || { action: 'wait', valid: false, correct: null });
      const saved = convos.save(talk);
      if (saved && opts.onSaved) opts.onSaved(saved);
    } catch (err) {
      if (frame) cancelAnimationFrame(frame);
      const aborted = err && err.name === 'AbortError';
      stats.failed(seen, err, { partial: Boolean(text) });
      Object.assign(turn, { text: clean(text), visuals, state: aborted ? 'stopped' : 'failed' });
      finishTurn(shell, { text: clean(text), visuals, sources, followups: [], quality: '', answerId: null, fallback, seen });
      const note = aborted
        ? el('div', { class: 'ask-error', role: 'status' }, el('p', { text: labels.stopped }))
        : errorNote(err, labels, opts.help);
      if (!aborted) {
        const retry = el('button', { type: 'button', class: 'ask-chip', text: labels.retry });
        retry.addEventListener('click', () => {
          shell.li.remove();
          talk.turns = talk.turns.filter((t) => t !== turn);
          ask(q, extra, { how: 'retry', surface: seen.surface, n: turn.n });
        });
        note.querySelector('p').after(retry);
      }
      shell.answer.append(note);
      if (!aborted) announce(errorMessage(err, labels));
    } finally {
      shell.answer.removeAttribute('aria-busy');
      if (controller === running) {
        controller = null;
        composer.setBusy(false);
      }
      changed();
    }
  }

  function renderRecord(record) {
    const shell = turnShell(String(record.q || ''));
    finishTurn(shell, {
      q: String(record.q || ''),
      text: clean(String(record.answer || '')),
      visuals: record.visuals,
      sources: normalizeSources(record.sources, ctx),
      followups: Array.isArray(record.followups) ? record.followups.filter((x) => typeof x === 'string').slice(0, 3) : [],
      quality: record.quality || '',
      answerId: null,
      seen: stats.shown(convo, null, whereNow()),
    });
    return shell;
  }

  /** The conversation as shown, for keeping in the tab (tab.mjs). */
  const snapshot = () => ({ id: convo.id, title: convo.title, turns: convo.turns, insight: convo.insight });

  /** Shows a snapshot() again, without the server. */
  function restore(talk) {
    reset();
    greetingNode?.remove();
    greetingNode = null;
    convo = { ...convo, ...talk };
    for (const turn of talk.turns) {
      const shell = turnShell(turn.q);
      finishTurn(shell, { q: turn.q, text: turn.text, visuals: turn.visuals, sources: normalizeSources(turn.sources, ctx), followups: turn.followups, quality: turn.quality, answerId: turn.a, web: turn.web, seen: stats.shown(convo, turn, whereNow()) });
      if (turn.state === 'done') continue;
      const note = el('div', { class: 'ask-error', role: 'status' }, el('p', { text: turn.state === 'stopped' ? labels.stopped : labels.interrupted }));
      const retry = el('button', { type: 'button', class: 'ask-chip', text: labels.retry });
      retry.addEventListener('click', () => {
        if (controller) return;
        shell.li.remove();
        convo.turns = convo.turns.filter((t) => t !== turn);
        ask(turn.q, {}, { how: 'retry', n: turn.n });
      });
      note.append(retry);
      shell.answer.append(note);
    }
  }

  /** Shows (or replaces) the assistant's opening message at the top of the thread. */
  function greet(text) {
    const value = String(text || '').replaceAll('`', '').trim();
    if (!value) { greetingNode?.remove(); greetingNode = null; return; }
    const node = el('li', { class: 'ask-turn ask-greeting' },
      el('div', { class: 'ask-answer' }, el('p', { class: 'ask-greeting-by', text: labels.tutorSays || labels.answer }), el('p', { text: value })));
    if (greetingNode?.isConnected) greetingNode.replaceWith(node);
    else thread.prepend(node);
    greetingNode = node;
  }

  function reset() {
    controller?.abort();
    controller = null;
    composer.setBusy(false);
    thread.replaceChildren();
    greetingNode = null;
    convo = { id: newConvoId(), mode, target, title: '', turns: [] };
    if (opts.greeting) greet(opts.greeting());
  }

  /** The visitor's own "new conversation". */
  function restart() {
    stats.action('new', stats.shown(convo, convo.turns.at(-1), whereNow()));
    reset();
  }

  /** The visitor opened this chat, or turned to another guide in it. */
  function opened() {
    const { surface, scope } = whereNow();
    stats.opened(surface, scope);
  }

  /** Reopens a shared thread (?thread=) or answer (?a=), or a conversation saved in this browser. */
  async function open({ threadId = '', answerId = '', saved = null } = {}) {
    reset();
    const status = el('p', { class: 'ask-status', role: 'status', text: labels.loadingShared });
    thread.append(status);
    try {
      let records = [];
      if (threadId) records = (await backend.thread(threadId)).turns || [];
      else if (answerId) records = [await backend.answer(answerId)];
      else if (saved) {
        convo = { ...saved };
        target = saved.target ?? target;
        const failed = [];
        records = await Promise.all(saved.turns.map((t) => (t.a ? backend.answer(t.a).catch((err) => { failed.push(err); return { q: t.q, answer: '' }; }) : { q: t.q, answer: '' })));
        // Nothing came back: say why instead of listing questions with no answers.
        if (failed.length && failed.length === saved.turns.filter((t) => t.a).length) throw failed[0];
      }
      status.remove();
      if (threadId || answerId) thread.append(el('li', { class: 'ask-shared' }, el('p', { text: labels.sharedNotice })));
      records.forEach(renderRecord);
      const kept = (r) => ({ text: clean(String(r?.answer || '')), visuals: r?.visuals ?? [], sources: r?.sources ?? [], followups: r?.followups ?? [], quality: r?.quality || '', state: 'done' });
      if (saved) convo.turns = saved.turns.map((turn, i) => ({ ...turn, ...kept(records[i]) }));
      else {
        convo.turns = records.map((r) => ({ q: String(r.q || ''), a: typeof r.answer_id === 'string' ? r.answer_id : null, ...kept(r) }));
        convo.title = convo.turns[0]?.q.slice(0, 120) || '';
      }
      opts.onChange?.();
    } catch (err) {
      status.remove();
      thread.append(errorNote(err, labels, opts.help));
    }
  }

  /**
   * The finished turns, for the email draft. Answers the site could not give are not stored on the
   * server and have no id, so their questions are passed on as text (`unanswered`): often they are
   * the very reason to write. Tutor chats are full of commands and pasted output, so the server is
   * not asked to summarise them; that draft is made in the browser.
   */
  function conversation() {
    const done = convo.turns.filter((turn) => turn.text);
    const open = convo.turns.filter((turn) => !turn.a && !turn.web && ['done', 'failed'].includes(turn.state));
    return {
      history: mode === 'tutor' ? [] : done.filter((turn) => turn.a).map((turn) => ({ answer_id: turn.a })),
      unanswered: mode === 'tutor' ? undefined : open.slice(-5).map((turn) => forEmail({ q: turn.q }, labels.inquiryCodeLeftOut).q).filter(Boolean),
      turns: done.map((turn) => forEmail({ q: turn.q, a: own(turn.text) }, labels.inquiryCodeLeftOut)),
    };
  }

  /** Switches to another guide, tutor or the whole site and starts a fresh conversation. */
  function retarget(next, nextMode = mode) {
    target = next;
    mode = nextMode;
    paintWeb();
    reset();
  }

  if (opts.greeting) greet(opts.greeting());
  return { ask, reset, restart, opened, open, snapshot, restore, retarget, greet, conversation, composer, convos, get busy() { return Boolean(controller); } };
}
