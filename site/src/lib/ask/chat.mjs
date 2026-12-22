// Browser-side chat: composer, streamed answers, citations, sources, follow-ups,
// share links and the local conversation list. Shared by Ask, AI guides and Tutor.

import { ApiError, stripTutorTag } from './api.mjs';
import { createConvos, newConvoId } from './convos.mjs';
import { fill } from './copy.mjs';
import { renderMarkdown } from './markdown.mjs';
import { normalizeSources, splitCited } from './sources.mjs';

const MAX = 500;
const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  send: 'M4 12h15m-6-6 6 6-6 6',
  stop: 'M7 7h10v10H7z',
  external: 'M7 17 17 7M7 7h10v10',
  play: 'M8 5v14l11-7z',
  copy: 'M9 9h10v10H9zM5 15V5h10',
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

/** Enter sends; Shift+Enter, and Enter that ends an IME composition (Korean), do not. */
export function wireComposer(form, { onSend, onStop, labels }) {
  const ta = form.querySelector('textarea');
  const btn = form.querySelector('button[type="submit"], button[data-send]');
  const btnText = btn.querySelector('.sr-only');
  const btnIcon = btn.querySelector('[data-icon]');
  let busy = false;
  let composing = false;
  let lastCompositionEnd = 0;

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
    if (onSend(q) !== false) { ta.value = ''; grow(); }
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); send(); });
  btn.addEventListener('click', (e) => { if (busy) { e.preventDefault(); onStop(); } });
  ta.addEventListener('input', grow);
  ta.addEventListener('compositionstart', () => { composing = true; });
  ta.addEventListener('compositionend', () => { composing = false; lastCompositionEnd = performance.now(); });
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && busy) { e.preventDefault(); onStop(); return; }
    if (e.key !== 'Enter' || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.isComposing || composing || e.keyCode === 229 || performance.now() - lastCompositionEnd < 30) return;
    e.preventDefault();
    send();
  });
  paint();
  return {
    textarea: ta,
    setBusy(v) { busy = Boolean(v); paint(); },
    fill(text, { focus = true } = {}) {
      ta.value = String(text).slice(0, MAX);
      grow();
      if (focus) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    },
  };
}

function errorMessage(err, labels) {
  const kind = err instanceof ApiError ? err.kind : 'http';
  const text = labels.errors[kind] || labels.errors.http;
  return fill(text, { s: err?.retryAfter || 10 });
}

/** Link that reopens a shared thread or answer; `path` sends it to another page of this site. */
export function shareUrl({ href, path, param, id, mock = false }) {
  const url = new URL(path || href, href);
  url.search = '';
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
 * @param {HTMLElement} root  element with [data-thread], [data-live] and form[data-composer]
 * @param {{ backend: object, mode: 'ask'|'expert'|'tutor', target?: string|null, locale: 'en'|'ko',
 *   base: string, siteUrl: string, labels: object, mock?: boolean,
 *   request?: () => object, onSaved?: (convo: object) => void,
 *   scope?: () => string, greeting?: () => string, onTutor?: (event: object) => void,
 *   scroll?: 'nearest'|'start', sharePath?: string, help?: { href: string, label: string } }} opts
 *   scope: tutor only; the learner's place, so `history` sends only answers of the same
 *     prerequisite, step or quiz question (that is how the server climbs the hint ladder).
 *   greeting: a first assistant message shown in an empty conversation (the tutor's opening).
 *   onTutor: called with the `tutor` control event after a tutor answer has finished.
 *   scroll: where a new question lands in the viewport ('start' leaves room for the answer below it).
 *   sharePath: page that opens share links, when it is not this one.
 *   help: link shown with server errors.
 */
export function mountChat(root, opts) {
  const { backend, mode, locale, labels } = opts;
  let target = opts.target ?? null;
  const thread = root.querySelector('[data-thread]');
  const live = root.querySelector('[data-live]');
  const convos = createConvos();
  let convo = { id: newConvoId(), mode, target, title: '', turns: [] };
  let controller = null;
  let turnSeq = 0;

  const announce = (text) => { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 30); };
  const scopeNow = () => (opts.scope ? opts.scope() : null);
  const history = () => {
    const scope = scopeNow();
    return convo.turns.filter((t) => t.a && (scope === null || t.scope === scope)).map((t) => t.a).slice(-2);
  };
  const clean = (text) => (mode === 'tutor' ? stripTutorTag(text) : text);
  let greetingNode = null;
  const ctx = { locale, base: opts.base, siteUrl: opts.siteUrl };

  const composer = wireComposer(root.querySelector('form[data-composer]'), {
    labels,
    onSend: (q) => { ask(q); },
    onStop: () => controller?.abort(),
  });

  /** Cited sources stay in view; the ones only retrieved fold away under a summary. */
  function renderSources(turnId, list, text) {
    if (!list.length) return null;
    const { cited, rest } = splitCited(list, text);
    const section = el('section', { class: 'ask-sources', 'aria-label': labels.sources },
      el('h3', { class: 'ask-sources-title', text: labels.sources }));
    if (cited.length) section.append(el('ol', {}, ...sourceItems(turnId, cited)));
    if (rest.length) {
      section.append(el('details', { class: 'ask-details ask-sources-more' },
        el('summary', { text: fill(cited.length ? labels.moreSources : labels.retrievedSources, { n: rest.length }) }),
        el('ol', {}, ...sourceItems(turnId, rest))));
    }
    return section;
  }

  function sourceItems(turnId, list) {
    return list.map((src) => {
      const meta = el('p', { class: 'ask-src-meta' }, el('span', { class: 'ask-tag', text: src.label }));
      if (src.provenance) meta.append(el('span', { class: `ask-prov ask-prov-${src.provenance}`, text: labels.provenance[src.provenance] }));
      if (src.date) meta.append(el('time', { datetime: src.date, text: src.date }));
      const title = src.video && opts.mock
        ? el('span', { class: 'ask-src-title', text: src.title })
        : el('a', { class: 'ask-src-title', href: src.href, ...(src.external ? { rel: 'noopener noreferrer', target: '_blank' } : {}) },
          src.title, src.external ? icon('external', 14) : null);
      const body = el('div', { class: 'ask-src-body' }, meta, title);
      if (src.section) body.append(el('p', { class: 'ask-src-section', text: src.section }));
      if (src.snippet) body.append(el('p', { class: 'ask-src-snippet', text: src.snippet }));
      if (src.video) body.append(videoControl(src));
      return el('li', { class: 'ask-src', id: `src-${turnId}-${src.n}`, tabindex: '-1' },
        el('span', { class: 'ask-src-n', 'aria-hidden': 'true', text: String(src.n) }), body);
    });
  }

  function videoControl(src) {
    if (opts.mock) return el('p', { class: 'ask-src-note', text: labels.sampleVideo });
    const wrap = el('div', { class: 'ask-video' });
    const play = el('button', { type: 'button', class: 'ask-chip ask-play' }, icon('play', 14), fill(labels.play, { t: src.video.time }));
    play.addEventListener('click', () => {
      const frame = el('iframe', {
        src: src.video.embed, title: src.title, loading: 'lazy',
        allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: true,
        referrerpolicy: 'strict-origin-when-cross-origin',
      });
      const close = el('button', { type: 'button', class: 'ask-chip', text: labels.closeVideo });
      close.addEventListener('click', () => { wrap.replaceChildren(play); play.focus(); });
      wrap.replaceChildren(el('div', { class: 'ask-video-frame' }, frame), close);
      close.focus();
    });
    wrap.append(play);
    return wrap;
  }

  function makeCiter(turnId, known) {
    return (n) => {
      if (!known.has(n)) return null;
      const a = el('a', { class: 'ask-cite', href: `#src-${turnId}-${n}`, 'aria-label': fill(labels.source, { n }) }, String(n));
      a.addEventListener('click', (e) => {
        const node = document.getElementById(`src-${turnId}-${n}`);
        if (!node) return;
        e.preventDefault();
        node.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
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
      el('h3', { class: 'sr-only', id: `${turnId}-a`, text: labels.answer }), status, body);
    const li = el('li', { class: 'ask-turn' },
      el('div', { class: 'ask-question' }, el('span', { class: 'sr-only', text: `${labels.you}: ` }), el('p', { text: q })),
      answer);
    thread.append(li);
    return { turnId, li, answer, body, status };
  }

  function finishTurn(shell, { text, sources, followups, quality, answerId, fallback = false }) {
    const known = new Set(sources.map((s) => s.n));
    if (text) shell.body.replaceChildren(renderMarkdown(document, text, makeCiter(shell.turnId, known)));
    shell.status.remove();
    if (fallback && labels.fallback?.[mode]) shell.answer.append(el('p', { class: 'ask-note ask-note-quiet', text: labels.fallback[mode] }));
    if (quality && labels.quality[quality]) shell.answer.append(el('p', { class: 'ask-note', text: labels.quality[quality] }));
    const srcNode = renderSources(shell.turnId, sources, text);
    if (srcNode) shell.answer.append(srcNode);
    if (followups?.length) {
      const list = el('ul', {}, ...followups.map((q) => {
        const b = el('button', { type: 'button', class: 'ask-chip', text: q });
        b.addEventListener('click', () => ask(q));
        return el('li', {}, b);
      }));
      shell.answer.append(el('div', { class: 'ask-follow' }, el('p', { text: labels.followups }), list));
    }
    const actions = el('div', { class: 'ask-actions' });
    if (text) {
      const copyBtn = el('button', { type: 'button', class: 'ask-action' }, icon('copy', 15), labels.copyAnswer);
      copyBtn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(text); announce(labels.copied); } catch { /* clipboard blocked */ }
      });
      actions.append(copyBtn);
    }
    if (answerId) {
      const share = el('button', { type: 'button', class: 'ask-action' }, icon('share', 15), labels.share);
      const out = el('p', { class: 'ask-share-out', role: 'status' });
      share.addEventListener('click', () => shareThread(answerId, out));
      actions.append(share, out);
    }
    if (actions.childElementCount) shell.answer.append(actions);
  }

  const linkTo = (param, id) => shareUrl({ href: location.href, path: opts.sharePath, param, id, mock: opts.mock });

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

  async function ask(q, extra = {}) {
    if (controller) return;
    const shell = turnShell(q);
    const turn = { q, a: null, scope: scopeNow() };
    convo.turns.push(turn);
    if (!convo.title) convo.title = q.slice(0, 120);
    controller = new AbortController();
    composer.setBusy(true);
    shell.answer.setAttribute('aria-busy', 'true');
    shell.status.textContent = labels.searching;
    announce(labels.searching);
    shell.li.scrollIntoView({ block: opts.scroll ?? 'nearest' });

    let text = '';
    let sources = [];
    let followups = [];
    let quality = '';
    let answerId = null;
    let fallback = false;
    let tutorEvent = null;
    let frame = 0;
    const paint = () => {
      frame = 0;
      shell.body.replaceChildren(renderMarkdown(document, clean(text), makeCiter(shell.turnId, new Set(sources.map((s) => s.n)))));
    };
    const handlers = {
      onStatus: (stage) => { if (labels[stage]) shell.status.textContent = labels[stage]; },
      onMeta: (meta) => { fallback = meta?.fallback === true; },
      onTutor: (event) => { tutorEvent = event; },
      onSources: (list) => { sources = normalizeSources(list, ctx); },
      onDelta: (t) => {
        text += t;
        if (shell.status.textContent !== labels.generating) shell.status.textContent = labels.generating;
        if (!frame) frame = requestAnimationFrame(paint);
      },
      onQuality: ({ quality: qv }) => { quality = qv; },
      onFollowups: (list) => { followups = list; },
      onDone: (done) => { answerId = typeof done.answer_id === 'string' ? done.answer_id : null; },
    };
    const request = { q, history: history(), ...(opts.request ? opts.request() : {}), ...extra };
    try {
      if (mode === 'expert') await backend.expertAsk(target, request, handlers, controller.signal);
      else if (mode === 'tutor') await backend.tutorAsk(target, request, handlers, controller.signal);
      else await backend.ask(request, handlers, controller.signal);
      if (frame) cancelAnimationFrame(frame);
      turn.a = answerId;
      text = clean(text);
      finishTurn(shell, { text, sources, followups, quality, answerId, fallback });
      announce(labels.answerReady);
      if (mode === 'tutor' && opts.onTutor) opts.onTutor(tutorEvent || { action: 'wait', valid: false, correct: null });
      const saved = convos.save(convo);
      if (saved && opts.onSaved) opts.onSaved(saved);
    } catch (err) {
      if (frame) cancelAnimationFrame(frame);
      const aborted = err && err.name === 'AbortError';
      finishTurn(shell, { text: clean(text), sources, followups: [], quality: '', answerId: null, fallback });
      const note = aborted
        ? el('div', { class: 'ask-error', role: 'status' }, el('p', { text: labels.stopped }))
        : errorNote(err, labels, opts.help);
      if (!aborted) {
        const retry = el('button', { type: 'button', class: 'ask-chip', text: labels.retry });
        retry.addEventListener('click', () => {
          shell.li.remove();
          convo.turns = convo.turns.filter((t) => t !== turn);
          ask(q, extra);
        });
        note.querySelector('p').after(retry);
      }
      shell.answer.append(note);
      if (!aborted) announce(errorMessage(err, labels));
    } finally {
      shell.answer.removeAttribute('aria-busy');
      controller = null;
      composer.setBusy(false);
    }
  }

  function renderRecord(record) {
    const shell = turnShell(String(record.q || ''));
    finishTurn(shell, {
      text: clean(String(record.answer || '')),
      sources: normalizeSources(record.sources, ctx),
      followups: Array.isArray(record.followups) ? record.followups.filter((x) => typeof x === 'string').slice(0, 3) : [],
      quality: record.quality || '',
      answerId: null,
    });
  }

  /** Shows (or replaces) the assistant's opening message at the top of the thread. */
  function greet(text) {
    const value = String(text || '').trim();
    if (!value) { greetingNode?.remove(); greetingNode = null; return; }
    const node = el('li', { class: 'ask-turn ask-greeting' },
      el('div', { class: 'ask-answer' }, el('p', { class: 'ask-greeting-by', text: labels.tutorSays || labels.answer }), el('p', { text: value })));
    if (greetingNode?.isConnected) greetingNode.replaceWith(node);
    else thread.prepend(node);
    greetingNode = node;
  }

  function reset() {
    controller?.abort();
    thread.replaceChildren();
    greetingNode = null;
    convo = { id: newConvoId(), mode, target, title: '', turns: [] };
    if (opts.greeting) greet(opts.greeting());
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
      records.forEach(renderRecord);
      if (!saved) {
        convo.turns = records.map((r) => ({ q: String(r.q || ''), a: typeof r.answer_id === 'string' ? r.answer_id : null }));
        convo.title = convo.turns[0]?.q.slice(0, 120) || '';
      }
    } catch (err) {
      status.remove();
      thread.append(errorNote(err, labels, opts.help));
    }
  }

  /** Switches to another expert or lab and starts a fresh conversation. */
  function retarget(next) {
    target = next;
    reset();
  }

  if (opts.greeting) greet(opts.greeting());
  return { ask, reset, open, retarget, greet, composer, convos, get busy() { return Boolean(controller); } };
}
