// Build-time loader for the bundled Ask content (Astro/Vite only: uses import.meta.glob).
import usecasesRaw from '../../data/ask/usecases.json';
import expertsRaw from '../../data/ask/experts.json';
import mockAnswers from '../../data/ask/mock-answers.json';
import { labs } from '../labs.mjs';
import { courses } from '../learning.mjs';
import { workflows } from '../catalog.mjs';
import { showcaseMedia } from '../showcase.mjs';
import { topics } from '../topics.mjs';
import { publicExperts, publicTutor, publicUsecases } from './public-content.mjs';

const tutorFiles = import.meta.glob('../../data/ask/tutor/*.json', { eager: true, import: 'default' });
const labIds = new Set(labs.map((lab) => lab.id));

export const usecases = publicUsecases(usecasesRaw);
export const expertData = publicExperts(expertsRaw);
export const tutorFlows = Object.values(tutorFiles)
  .map(publicTutor)
  .filter((flow) => flow && labIds.has(flow.id))
  .sort((a, b) => a.id.localeCompare(b.id));
export const tutorById = new Map(tutorFlows.map((flow) => [flow.id, flow]));
export { mockAnswers };

/** Course lesson routes that point at a lab, for ticking them when the tutor is finished. */
export function labCourses(labId) {
  return courses.map((course) => {
    const routes = [...course.lessons.map((lesson) => lesson.route)];
    return { slug: course.slug, routes, lab: routes.filter((route) => route.split('#')[0] === `labs/${labId}`) };
  }).filter((entry) => entry.lab.length);
}

/** What the cards under an answer show for a lab or walkthrough: title, thumbnail, and whether it has a tutor. */
export function nextPages(locale) {
  const pages = {};
  for (const { slug, [locale]: entry } of workflows) pages[`workflows/${slug}`] = { title: entry.title };
  for (const { page, image, clip, credit, [locale]: entry } of topics.flatMap((topic) => topic.entries)) {
    if (!/^(labs|workflows)\//.test(page)) continue;
    // Pictures from other projects stay where their credit line is shown.
    pages[page] = { title: entry.title, image: credit ? undefined : clip ? showcaseMedia(`${clip.media?.[locale] ?? clip.id}.jpg`) : image };
  }
  for (const [id, flow] of tutorById) pages[`labs/${id}`] = { ...pages[`labs/${id}`], title: flow.title[locale], tutor: true };
  return pages;
}

/** The public site root (e.g. https://example.github.io/repo/) used to rewrite source URLs. */
export const publicSiteUrl = (site) => new URL(import.meta.env.BASE_URL, site).href;

/** API base from the build environment. Empty means the feature is off. */
export const apiBase = (import.meta.env.PUBLIC_ASK_API_BASE ?? '').trim();
