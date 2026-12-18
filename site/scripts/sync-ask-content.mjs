#!/usr/bin/env node
// Copies the Ask content (use-case cards, AI guide roles, tutor flows) from the
// answer server's content directory into site/src/data/ask/.
//
//   ASK_CONTENT_DIR=/path/to/physical-ai-ask/content npm run sync:ask
//
// Without ASK_CONTENT_DIR it prints a notice and keeps the committed copies, so a
// normal build never depends on the server repository.
//
// What it does, in this order, and only writes when every check passes:
// - reads <dir>/usecases.json, <dir>/experts/*.json and <dir>/tutor/*.json
// - removes prompt-only fields (voice, do, dont) wherever they appear; for experts it
//   keeps only the fields the site shows, so source_filter and role stay on the server
// - keeps the site-only expert text (about, focus, icon) from the committed experts.json
// - checks shapes with the same validators the pages use, that every tutor flow is a lab
//   in labs/index.json, and that every card points at an expert or tutor flow that exists
// - writes sorted, 2-space JSON with a trailing newline (same input, same bytes) and
//   deletes tutor files that are no longer in the source

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { publicExperts, publicTutor, publicUsecases } from '../src/lib/ask/public-content.mjs';

export const PROMPT_ONLY = ['voice', 'do', 'dont'];
const ID = /^[a-z0-9-]{2,48}$/;
const DEFAULT_DST = fileURLToPath(new URL('../src/data/ask/', import.meta.url));
const DEFAULT_LABS = fileURLToPath(new URL('../../labs/index.json', import.meta.url));
const CATEGORY_ICONS = { start: 'terminal', robotics: 'robot', simulation: 'cube', 'world-models': 'layers', driving: 'car', 'whats-new': 'file' };
const DOMAIN_ICONS = { start: 'terminal', robotics: 'robot', simulation: 'cube', physics: 'cube', 'world-models': 'layers', driving: 'car', 'autonomous-driving': 'car', deployment: 'monitor', 'data-3d': 'database' };

const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    throw new Error(`${path}: ${err.message}`);
  }
};
const jsonFiles = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []);
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** Returns a copy without prompt-only keys at any depth. */
export function stripPromptOnly(value) {
  if (Array.isArray(value)) return value.map(stripPromptOnly);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([k]) => !PROMPT_ONLY.includes(k)).map(([k, v]) => [k, stripPromptOnly(v)]));
}

/**
 * @param {{ src: string, dst?: string, labsIndex?: string, log?: (msg: string) => void }} opts
 * @returns {Promise<{ skipped: true } | { skipped: false, experts: number, tutor: number, cards: number }>}
 */
export async function syncAskContent({ src, dst = DEFAULT_DST, labsIndex = DEFAULT_LABS, log = console.log }) {
  if (!src) {
    log('sync-ask-content: ASK_CONTENT_DIR is not set; keeping the committed Ask content in src/data/ask/.');
    return { skipped: true };
  }
  const root = resolve(src);
  const problems = [];
  const labIds = new Set((readJson(labsIndex).labs || []).map((lab) => lab.id));

  // Tutor flows: one file per lab, named after the lab id.
  const tutor = new Map();
  for (const file of jsonFiles(join(root, 'tutor'))) {
    const raw = stripPromptOnly(readJson(join(root, 'tutor', file)));
    const id = file.replace(/\.json$/, '');
    if (raw.id !== id) problems.push(`tutor/${file}: id "${raw.id}" does not match the file name`);
    else if (!labIds.has(id)) problems.push(`tutor/${file}: "${id}" is not a lab in labs/index.json`);
    else if (!publicTutor(raw)) problems.push(`tutor/${file}: no valid steps`);
    else tutor.set(id, raw);
  }

  // Experts: public fields from the server content, site-only text from the committed copy.
  const committedPath = join(dst, 'experts.json');
  const committed = existsSync(committedPath) ? readJson(committedPath) : { experts: [] };
  const siteText = new Map((committed.experts || []).map((e) => [e.id, e]));
  const order = (committed.experts || []).map((e) => e.id);
  const incoming = jsonFiles(join(root, 'experts'))
    .map((file) => ({ file, raw: stripPromptOnly(readJson(join(root, 'experts', file))) }))
    .filter(({ file, raw }) => {
      const ok = ID.test(raw.id) && raw.id === file.replace(/\.json$/, '');
      if (!ok) problems.push(`experts/${file}: bad or mismatched id`);
      return ok;
    })
    .sort((a, b) => {
      const ia = order.indexOf(a.raw.id);
      const ib = order.indexOf(b.raw.id);
      return (ia < 0 ? Infinity : ia) - (ib < 0 ? Infinity : ib) || a.raw.id.localeCompare(b.raw.id);
    });
  const experts = incoming.map(({ raw }) => {
    const prev = siteText.get(raw.id) || {};
    if (!prev.about || !prev.focus) log(`sync-ask-content: experts/${raw.id}.json has no site text yet (about, focus); add it to src/data/ask/experts.json.`);
    const labs = (Array.isArray(raw.recommend_labs) ? raw.recommend_labs : []).filter((id) => tutor.has(id)).slice(0, 4);
    return {
      id: raw.id,
      name: raw.name,
      domain: raw.domain,
      emoji: raw.emoji,
      icon: prev.icon || DOMAIN_ICONS[raw.domain] || 'cube',
      tagline: raw.tagline,
      about: prev.about,
      focus_tags: Array.isArray(raw.focus_tags) ? raw.focus_tags : [],
      focus: prev.focus,
      recommend_labs: labs,
      pages: labs.map((id) => ({ path: `labs/${id}`, en: tutor.get(id).title.en, ko: tutor.get(id).title.ko })),
      starter_questions: raw.starter_questions,
    };
  });
  const disclaimer = incoming.map(({ raw }) => raw.disclaimer).find((d) => d?.en && d?.ko) || committed.disclaimer;
  const expertsOut = { version: 1, disclaimer, experts };
  const checkedExperts = publicExperts(expertsOut);
  if (checkedExperts.experts.length !== experts.length) problems.push('experts: some roles have no name in both languages');
  if (!checkedExperts.disclaimer.en || !checkedExperts.disclaimer.ko) problems.push('experts: no bilingual disclaimer');

  // Use cases: category icons, and every card must point at something that exists.
  const usecases = stripPromptOnly(readJson(join(root, 'usecases.json')));
  const committedCats = existsSync(join(dst, 'usecases.json')) ? readJson(join(dst, 'usecases.json')).categories || [] : [];
  const iconOf = new Map(committedCats.map((c) => [c.id, c.icon]));
  const expertIds = new Set(experts.map((e) => e.id));
  let cards = 0;
  for (const category of usecases.categories || []) {
    category.icon = iconOf.get(category.id) || CATEGORY_ICONS[category.id] || 'search';
    for (const card of category.cards || []) {
      cards += 1;
      if (card.mode === 'expert' && !expertIds.has(card.target)) problems.push(`usecases: card ${card.id} points at unknown expert "${card.target}"`);
      if (card.mode === 'tutor' && !tutor.has(card.target)) problems.push(`usecases: card ${card.id} points at unknown tutor lab "${card.target}"`);
    }
  }
  const shown = publicUsecases(usecases).categories.reduce((n, c) => n + c.cards.length, 0);
  if (!problems.length && shown !== cards) problems.push(`usecases: ${cards - shown} card(s) fail validation (title, q or mode)`);

  if (problems.length) throw new Error(`sync-ask-content: nothing written.\n- ${problems.join('\n- ')}`);

  mkdirSync(join(dst, 'tutor'), { recursive: true });
  writeFileSync(join(dst, 'usecases.json'), serialize(usecases));
  writeFileSync(committedPath, serialize(expertsOut));
  for (const [id, raw] of [...tutor].sort(([a], [b]) => a.localeCompare(b))) writeFileSync(join(dst, 'tutor', `${id}.json`), serialize(raw));
  for (const file of jsonFiles(join(dst, 'tutor'))) {
    if (!tutor.has(file.replace(/\.json$/, ''))) rmSync(join(dst, 'tutor', file));
  }
  log(`sync-ask-content: ${experts.length} AI guides, ${tutor.size} tutor flows, ${cards} cards from ${root}.`);
  return { skipped: false, experts: experts.length, tutor: tutor.size, cards };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  syncAskContent({ src: (process.env.ASK_CONTENT_DIR || '').trim() }).catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
