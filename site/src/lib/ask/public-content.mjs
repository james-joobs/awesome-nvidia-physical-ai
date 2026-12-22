// Validates the bundled Ask content (use-case cards, expert roles, tutor flows)
// and keeps only fields the pages show. Pure functions so they can be tested in Node.

const ID = /^[a-z0-9-]{2,48}$/;
const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
export const l10n = (o, n = 600) => ({ en: str(o?.en, n), ko: str(o?.ko, n) });
const l10nList = (o, n = 300) => ({
  en: (Array.isArray(o?.en) ? o.en : []).map((x) => str(x, n)).filter(Boolean),
  ko: (Array.isArray(o?.ko) ? o.ko : []).map((x) => str(x, n)).filter(Boolean),
});
const filled = (o) => Boolean(o.en && o.ko);

/** Domain names differ between the content files and the API; this maps both to one set. */
const DOMAIN_ALIASES = { simulation: 'physics', driving: 'autonomous-driving' };
export const DOMAINS = ['robotics', 'physics', 'world-models', 'autonomous-driving', 'deployment', 'data-3d', 'start'];
export const apiDomain = (d) => {
  const name = typeof d === 'string' ? DOMAIN_ALIASES[d] || d : '';
  return DOMAINS.includes(name) ? name : '';
};

const MODES = ['ask', 'expert', 'tutor'];

export function publicUsecases(raw) {
  const categories = (Array.isArray(raw?.categories) ? raw.categories : [])
    .filter((c) => c && ID.test(c.id))
    .map((c) => ({
      id: c.id,
      icon: str(c.icon, 20) || 'search',
      title: l10n(c.title, 40),
      cards: (Array.isArray(c.cards) ? c.cards : [])
        .filter((card) => card && ID.test(card.id) && MODES.includes(card.mode))
        .map((card) => ({
          id: card.id,
          mode: card.mode,
          target: card.mode !== 'ask' && ID.test(card.target) ? card.target : null,
          title: l10n(card.title, 80),
          desc: l10n(card.desc, 200),
          q: l10n(card.q, 500),
          domain: apiDomain(card.domain),
          sourceType: Array.isArray(card.source_type) ? card.source_type.filter((t) => typeof t === 'string').slice(0, 8) : [],
        }))
        .filter((card) => filled(card.title) && filled(card.q) && (card.mode === 'ask' || card.target)),
    }))
    .filter((c) => filled(c.title) && c.cards.length);
  return { categories };
}

/** The reviewed question about a weekly update, if there is one: the "what's new" card that names it. */
export function updateQuestion(usecases, title, locale) {
  const cards = usecases.categories.find((c) => c.id === 'whats-new')?.cards ?? [];
  return cards.find((card) => card.q.en.toLowerCase().includes(title.toLowerCase()))?.q[locale] ?? null;
}

export function publicExperts(raw) {
  const experts = (Array.isArray(raw?.experts) ? raw.experts : [])
    .filter((e) => e && ID.test(e.id))
    .map((e) => ({
      id: e.id,
      name: l10n(e.name, 60),
      domain: apiDomain(e.domain),
      icon: str(e.icon, 20) || 'cube',
      tagline: l10n(e.tagline, 120),
      about: l10n(e.about, 600),
      focus: (Array.isArray(e.focus) ? e.focus : []).map((f) => l10n(f, 60)).filter(filled).slice(0, 4),
      pages: (Array.isArray(e.pages) ? e.pages : [])
        .filter((p) => p && /^[a-z0-9][a-z0-9/-]{1,120}$/.test(p.path))
        .map((p) => ({ path: p.path, title: l10n(p, 80) }))
        .slice(0, 4),
      starters: l10nList(e.starter_questions, 200),
    }))
    .filter((e) => filled(e.name));
  return { disclaimer: l10n(raw?.disclaimer, 400), experts };
}

/** Lab sections that exist on every lab page, for linking a tutor step. */
export function stepAnchor(anchor) {
  const a = str(anchor, 120);
  if (/^(check|inspect|verify)/.test(a)) return 'verify';
  return 'run';
}

export function publicTutor(raw) {
  if (!raw || !ID.test(raw.id)) return null;
  const steps = (Array.isArray(raw.steps) ? raw.steps : [])
    .filter((s) => s && /^[a-z0-9-]{1,32}$/.test(s.id))
    .map((s) => ({
      id: s.id,
      title: l10n(s.title, 120),
      goal: l10n(s.goal, 600),
      anchor: stepAnchor(s.anchor),
      commands: (Array.isArray(s.commands) ? s.commands : []).map((c) => str(c, 400)).filter(Boolean).slice(0, 6),
      check: l10n(s.check_question, 600),
      expected: l10n(s.expected_answer, 800),
      pitfalls: l10nList(s.common_pitfalls, 300),
      hints: (Array.isArray(s.hint_ladder) ? s.hint_ladder : []).map((h) => l10n(h, 400)).filter(filled).slice(0, 3),
    }))
    .filter((s) => filled(s.title));
  if (!steps.length) return null;
  const quiz = (Array.isArray(raw.quiz) ? raw.quiz : [])
    .map((q) => {
      const choices = l10nList(q.choices, 200);
      const answer = l10n(q.answer, 400);
      const hasChoices = choices.en.length > 1 && choices.en.length === choices.ko.length && choices.en.includes(answer.en);
      return { q: l10n(q.q, 400), answer, explanation: l10n(q.explanation, 600), choices: hasChoices ? choices : null };
    })
    .filter((q) => filled(q.q) && filled(q.answer))
    .slice(0, 5);
  return {
    id: raw.id,
    title: l10n(raw.title, 160),
    domain: apiDomain(raw.domain),
    level: ['beginner', 'intermediate', 'advanced'].includes(raw.level) ? raw.level : '',
    minutes: Number.isInteger(raw.est_minutes) && raw.est_minutes > 0 && raw.est_minutes < 600 ? raw.est_minutes : null,
    objectives: l10nList(raw.objectives, 300),
    prerequisites: (Array.isArray(raw.prerequisites) ? raw.prerequisites : [])
      .map((p) => ({ check: l10n(p.check, 300), ifMissing: l10n(p.if_missing, 400) }))
      .filter((p) => filled(p.check))
      .slice(0, 5),
    steps,
    quiz,
  };
}
