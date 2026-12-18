// "Recent conversations" list (this browser only), shared by the Ask, AI guide and Tutor pages.
import { createConvos } from './convos.mjs';
import { fill } from './copy.mjs';

/** Where a saved conversation reopens. */
export function convoHref(convo, { base, locale }, mode = 'live') {
  const root = `${base.replace(/\/?$/, '/')}${locale === 'ko' ? 'ko/' : ''}`;
  const params = new URLSearchParams({ c: convo.id });
  let path = `${root}ask/`;
  if (convo.mode === 'expert' && convo.target) { path = `${root}experts/`; params.set('expert', convo.target); }
  if (convo.mode === 'tutor' && convo.target) path = `${root}tutor/${convo.target}/`;
  if (mode === 'mock') params.set('mock', '1');
  return `${path}?${params}`;
}

export function mountRecent(box, { labels, pages, filter = () => true }) {
  const list = box.querySelector('[data-recent-list]');
  const empty = box.querySelector('[data-recent-empty]');
  const clearAll = box.querySelector('[data-clear-all]');
  const convos = createConvos();
  let current = 'live';

  const refresh = (mode = current) => {
    current = mode;
    const items = convos.list().filter(filter);
    list.hidden = !items.length;
    empty.hidden = Boolean(items.length);
    if (clearAll) clearAll.hidden = !items.length;
    list.replaceChildren(...items.map((c) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = convoHref(c, pages, current);
      a.textContent = c.title;
      if (c.mode !== 'ask') {
        const small = document.createElement('small');
        small.textContent = c.mode === 'tutor' ? labels.tutorNav : labels.aiGuide;
        a.append(small);
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ask-remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', fill(labels.removeLabel, { title: c.title }));
      remove.addEventListener('click', () => {
        const next = li.nextElementSibling?.querySelector('a') || li.previousElementSibling?.querySelector('a');
        convos.remove(c.id);
        refresh();
        (next ? box.querySelector(`a[href="${next.getAttribute('href')}"]`) : box.querySelector('h2'))?.focus?.();
      });
      li.append(a, remove);
      return li;
    }));
  };
  clearAll?.addEventListener('click', () => { convos.clear(); refresh(); });
  return { refresh };
}
