// Turns a citation from the Ask API into something the page can link to.
//
// Source shape (see the Ask API contract; extra fields are ignored):
//   { n, source_type, title, section?, anchor?, url, snippet, date?, provenance?,
//     video_id?, start?, end?, speaker? }
// A `url` on the public site is rewritten to this build's base path and the
// reader's language, so links stay inside the site (and work in local previews).
// Mock fixtures may send a site-relative `path` instead of `url`. Videos carry a
// YouTube `video_id` and `start` seconds. Anything that is not a plain https URL
// or a clean relative path is dropped, so a bad source cannot inject a link.

import { addresses } from '../addresses.mjs';
export const SOURCE_TYPES = ['guide', 'lab', 'workflow', 'onboarding', 'catalog', 'weekly', 'research', 'industry', 'video', 'web'];
export const PROVENANCE = ['checked', 'official', 'unreviewed'];

export const typeLabels = {
  en: { guide: 'Guide', lab: 'Lab', workflow: 'Walkthrough', onboarding: 'Setup', catalog: 'Tool', weekly: 'Weekly', research: 'Research', industry: 'Industry case', video: 'Video', web: 'Outside page' },
  ko: { guide: '가이드', lab: '실습', workflow: '따라 하기', onboarding: '환경 설정', catalog: '도구', weekly: '위클리', research: '연구', industry: '산업 사례', video: '영상', web: '외부 자료' },
};

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const PATH = /^[a-z0-9][a-z0-9._/-]{0,160}$/i;
const ANCHOR = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,80}$/;
const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export function safeHttpsUrl(raw) {
  const value = str(raw, 600);
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

// Either public address of this site where a text or link names it, but not a longer host or another repository.
const OWN = new RegExp(`(?:${addresses.map((root) => root.replace(/\/$/, '').replace(/[.]/g, '\\.')).join('|')})(?=[/\\s),;!?"'\\]>*]|[가-힣]|\\.(?:\\s|$)|$)`, 'g');

/** Names the address the reader is on (`siteUrl`) wherever a text names one of the two. */
export const ownLinks = (text, siteUrl) => (siteUrl ? String(text ?? '').replace(OWN, siteUrl.replace(/\/$/, '')) : String(text ?? ''));

/** One line without control characters or marks that hide or reorder text; for text from other sites. */
export const oneLine = (raw, max) => str(String(raw ?? '')
  .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ')
  .replace(/[\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, ''), max);

/**
 * A page found on the internet for one answer. Always shown as an outside page and never embedded; one of
 * our own pages opens at the reader's address. The host shown is the one the link really opens, whatever the server says it is.
 */
function webSource(raw, common, siteUrl) {
  const href = safeHttpsUrl(ownLinks(raw.url, siteUrl));
  if (!href) return null;
  const { hostname, port } = new URL(href);
  if (port || !/\.[a-z][a-z0-9-]*$/.test(hostname)) return null; // no ports, no bare names or IP addresses
  const day = new Date(`${common.date}T00:00:00Z`);
  const date = !Number.isNaN(day.getTime()) && day.toISOString().startsWith(common.date) ? common.date : '';
  return {
    ...common, title: oneLine(common.title, 200) || hostname, snippet: oneLine(common.snippet, 400), section: '', provenance: '',
    date, edited: raw.date_kind === 'edited', host: hostname.replace(/^www\./, ''), href, external: true, video: null,
  };
}

/** Plain text from a markdown excerpt: no backticks, bold marks, link targets, headings or line continuations. */
export function plainText(raw) {
  return String(raw ?? '')
    .replace(/!?\[([^\]\n]*)\]\((?:[^()\s]|\([^()\s]*\))*\)/g, '$1')
    .replace(/`+/g, '')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/\s\\(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "labs/physics", "/ko/labs/physics/" → "labs/physics"; anything odd → "". */
export function cleanPath(raw) {
  let value = str(raw, 200).replace(/^\/+|\/+$/g, '');
  if (value.startsWith('ko/')) value = value.slice(3);
  if (!value || value.includes('..') || value.includes('//') || !PATH.test(value)) return '';
  return value;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** YouTube id and start second from a watch / youtu.be URL, else null. */
export function youtubeFromUrl(raw) {
  const href = safeHttpsUrl(raw);
  if (!href) return null;
  const url = new URL(href);
  let id = '';
  if (/^(www\.|m\.)?youtube\.com$/.test(url.hostname)) id = url.searchParams.get('v') || '';
  else if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
  if (!VIDEO_ID.test(id)) return null;
  return { id, start: Number.parseInt(url.searchParams.get('t') || '0', 10) || 0 };
}

/**
 * The query string of a site URL, re-encoded (e.g. a catalog row's "?q=Isaac%20Lab").
 * Over 200 characters it is dropped, so the link still opens the page.
 */
function cleanQuery(url) {
  const out = new URLSearchParams();
  for (const [k, v] of url.searchParams) if (/^[a-z_]{1,20}$/.test(k)) out.append(k, v);
  const query = out.toString();
  return query && query.length <= 200 ? `?${query}` : '';
}

/** Splits a public-site URL into [path, anchor, query] when it points inside siteUrl. */
export function sitePath(raw, siteUrl) {
  const href = safeHttpsUrl(raw);
  const root = safeHttpsUrl(siteUrl);
  if (!href || !root || !href.startsWith(root.endsWith('/') ? root : `${root}/`)) return null;
  const url = new URL(href);
  const rest = url.pathname.slice(new URL(root).pathname.replace(/\/?$/, '/').length);
  const path = cleanPath(rest);
  return path ? [path, url.hash.slice(1), cleanQuery(url)] : null;
}

/** A page of this build in the reader's language. */
const pageHref = (path, { locale = 'en', base = '/' }) => `${base.replace(/\/?$/, '/')}${locale === 'ko' ? 'ko/' : ''}${path}/`;

/**
 * @param {object} raw     Source object from the API or mock
 * @param {{ locale: 'en'|'ko', base: string, siteUrl?: string }} ctx
 *   base = this build's BASE_URL ("/awesome-nvidia-physical-ai/"); siteUrl = the public site root
 * @returns {null | { n:number, type:string, label:string, title:string, section:string, snippet:string,
 *   path:string, href:string, external:boolean, provenance:string, date:string,
 *   video: null | { id:string, start:number, time:string, embed:string } }}
 */
export function normalizeSource(raw, { locale = 'en', base = '/', siteUrl = '' } = {}) {
  if (!raw || typeof raw !== 'object') return null;
  const n = Number(raw.n);
  if (!Number.isInteger(n) || n < 1 || n > 99) return null;
  const type = SOURCE_TYPES.includes(raw.source_type) ? raw.source_type : 'guide';
  const labels = typeLabels[locale === 'ko' ? 'ko' : 'en'];
  const title = ownLinks(plainText(str(raw.title, 200)), siteUrl);
  const snippet = ownLinks(plainText(str(raw.snippet, 400)), siteUrl);
  const section = plainText(str(raw.section, 160));
  const provenance = PROVENANCE.includes(raw.provenance) ? raw.provenance : '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : '';
  const common = { n, type, label: labels[type], title: title || labels[type], section, snippet, provenance, date, path: '' };

  if (type === 'web') return webSource(raw, common, siteUrl);
  if (type === 'video') {
    const fromUrl = youtubeFromUrl(raw.url);
    const id = VIDEO_ID.test(str(raw.video_id, 11)) ? str(raw.video_id, 11) : fromUrl?.id;
    if (!id) return null;
    const start = Math.max(0, Math.floor(Number(raw.start ?? fromUrl?.start) || 0));
    return {
      ...common,
      href: `https://www.youtube.com/watch?v=${id}&t=${start}s`, external: true,
      video: {
        id, start, time: formatTime(start),
        embed: `https://www.youtube-nocookie.com/embed/${id}?start=${start}&autoplay=1&rel=0`,
      },
    };
  }

  // The answer server names pages by one of the two public addresses; open them where the reader is.
  const onSite = [siteUrl, ...addresses].map((root) => sitePath(raw.url, root)).find(Boolean);
  const path = onSite ? onSite[0] : cleanPath(raw.path);
  const anchor = (onSite?.[1] || str(raw.anchor, 81)).replace(/^#/, '');
  let href = '';
  let external = false;
  if (path) {
    href = `${pageHref(path, { locale, base })}${onSite?.[2] || ''}` + (ANCHOR.test(anchor) ? `#${anchor}` : '');
  } else {
    href = safeHttpsUrl(ownLinks(raw.url, siteUrl));
    external = Boolean(href) && !(siteUrl && href.startsWith(siteUrl));
  }
  if (!href) return null;
  return { ...common, path, href, external, video: null };
}

/** The source numbers an answer cites as [n] or [n, m]. */
export function citedNumbers(text) {
  const out = new Set();
  for (const m of String(text ?? '').matchAll(/\[(\d{1,2}(?:\s*[,，]\s*\d{1,2})*)\]/g)) {
    for (const part of m[1].split(/[,，]/)) out.add(Number(part.trim()));
  }
  return out;
}

/** Sources the answer cites, and the ones that were only retrieved (kept in order). */
export function splitCited(sources, text) {
  const used = citedNumbers(text);
  return { cited: sources.filter((s) => used.has(s.n)), rest: sources.filter((s) => !used.has(s.n)) };
}

// Source types a reader can go and do or read next.
const NEXT_TYPES = ['lab', 'workflow', 'guide', 'onboarding'];

/**
 * Pages to open after an answer: the labs and guides it cites, in the order it cites them, once per page.
 * @param {Record<string, { title?: string, image?: string, tutor?: boolean }>} pages  what the site knows about its pages, by path
 */
export function nextSteps(sources, text, { pages = {}, locale = 'en', base = '/' } = {}, max = 3) {
  const byNumber = new Map(sources.map((s) => [s.n, s]));
  const steps = new Map();
  for (const n of citedNumbers(text)) {
    const src = byNumber.get(n);
    if (!src?.path || !NEXT_TYPES.includes(src.type) || steps.has(src.path)) continue;
    const page = pages[src.path];
    steps.set(src.path, {
      kind: src.type === 'lab' ? 'lab' : 'guide',
      label: src.label,
      title: page?.title || src.title,
      image: page?.image || '',
      href: pageHref(src.path, { locale, base }),
      tutor: page?.tutor ? pageHref(src.path.replace(/^labs\//, 'tutor/'), { locale, base }) : '',
    });
    if (steps.size === max) break;
  }
  return [...steps.values()];
}

/** Normalizes a list, keeps the first source for each n. */
export function normalizeSources(list, ctx) {
  const seen = new Set();
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const src = normalizeSource(raw, ctx);
    if (!src || seen.has(src.n)) continue;
    seen.add(src.n);
    out.push(src);
  }
  return out;
}
