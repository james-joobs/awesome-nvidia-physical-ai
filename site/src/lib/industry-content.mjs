import { languages } from './catalog.mjs';
import { industryFields, industryStages } from './industry.mjs';

const documents = import.meta.glob('../../../docs/{en,ko}/industry-cases.md', {
  query: '?raw', import: 'default', eager: true,
});
const caseMarker = /^<!-- case: ([\w-]+) \| ([\w-]+) \| ([\w-]+) \| (.+) -->$/m;
const coverMarkup = /^!\[(.+)\]\(\.\.\/\.\.\/site\/public\/([^()]+)\)\n\n\[(.+)\]\(([^()]+)\)$/;
const fieldBoundary = /\n<a name="[\w-]+"><\/a>\n\n## /;

function readCases(locale) {
  const sourcePath = `docs/${locale}/industry-cases.md`;
  const [, ...blocks] = documents[`../../../${sourcePath}`].split(caseMarker);
  const entries = new Map();
  for (let i = 0; i < blocks.length; i += 5) {
    const [id, field, stage, stack, source] = blocks.slice(i, i + 5);
    const [heading, name, summary, published, ...sections] = source.split(fieldBoundary, 1)[0].trim().split('\n\n').slice(1);
    const title = heading?.match(/^### (.+)$/)?.[1];
    const company = name?.match(/^\*\*(.+)\*\*$/)?.[1];
    const scope = published?.match(/^\*\*.+\*\* (.+)$/)?.[1];
    if (entries.has(id) || !title || !company || !summary || !scope ||
        !industryFields.some((item) => item.id === field) || !Object.hasOwn(industryStages, stage)) {
      throw new Error(`Invalid industry case ${id} in ${sourcePath}`);
    }

    const cover = sections.slice(0, 2).join('\n\n').match(coverMarkup);
    if (cover) sections.splice(0, 2);
    const body = sections.join('\n\n').replace(/^#### /gm, '## ');
    if (!/^\s*- \[[^\]]+\]\(https:\/\//m.test(body)) throw new Error(`Missing official source for ${id}`);

    entries.set(id, {
      id, field, stage, stack, sourcePath, title, company, summary, scope, body,
      image: cover && { alt: cover[1], path: cover[2], credit: cover[3], creditUrl: cover[4] },
    });
  }
  return entries;
}

const localized = Object.fromEntries(languages.map((locale) => [locale, readCases(locale)]));
export const industryCases = [...localized.en.values()].map(({ id, field, stage, stack }) => {
  const en = localized.en.get(id);
  const ko = localized.ko.get(id);
  if (!ko || ko.field !== field || ko.stage !== stage || ko.stack !== stack || en.image?.path !== ko.image?.path) {
    throw new Error(`Mismatched English and Korean entries for ${id}`);
  }

  const fieldLabels = industryFields.find((item) => item.id === field);
  const search = [stack, fieldLabels.en, fieldLabels.ko, ...[en, ko].flatMap(
    ({ title, company, summary, scope }) => [title, company, summary, scope]
  )].join(' ');

  return { id, field, stage, tools: stack.split(', '), search, en, ko };
});

if (!industryCases.length || industryCases.length !== localized.ko.size) {
  throw new Error('English and Korean industry cases must have the same entries.');
}

export const featuredIndustryCases = [
  'bosch-hyperion', 'porsche-av-data-flywheel', 'siemens-pcb-inspection', 'lg-cloid-tennessee',
].map((id) => {
  const entry = industryCases.find((item) => item.id === id);
  if (!entry) throw new Error(`Missing featured industry case ${id}`);
  return entry;
});
