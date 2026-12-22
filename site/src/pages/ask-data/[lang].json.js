// What the chat panel needs beyond its markup, loaded with the chat on first use: labels, the pages
// cards can point to, whom the visitor can talk to, and first questions.
import { expertData, nextPages, tutorFlows, usecases } from '../../lib/ask/content.mjs';
import { askCopy } from '../../lib/ask/copy.mjs';
import { homeStarters } from '../../lib/ask/starters.mjs';
import { languages } from '../../lib/catalog.mjs';

export const getStaticPaths = () => languages.map((lang) => ({ params: { lang } }));
export const GET = ({ params: { lang } }) => new Response(JSON.stringify({
  labels: askCopy[lang],
  pages: nextPages(lang),
  intro: askCopy[lang].askIntro,
  starters: homeStarters(usecases).map((card) => card.q[lang]),
  disclaimer: expertData.disclaimer[lang],
  guides: expertData.experts.map((e) => ({ id: e.id, name: e.name[lang], tagline: e.tagline[lang], starters: e.starters[lang] })),
  tutors: tutorFlows.map((flow) => ({ id: flow.id, title: flow.title[lang] })),
}), { headers: { 'Content-Type': 'application/json' } });
