import MarkdownIt from 'markdown-it';
import { ownAddress } from '../../address.mjs';
import { cubeScene } from './assets.mjs';
import { copy, modelGuide, pageUrl, catalogs, repositoryFile, workflows } from './catalog.mjs';
import { clips, grids, labMediaFiles, showcaseMedia } from './showcase.mjs';
import { toolGuides } from './tool-guides.mjs';
import { renderCodeBlock } from './code-blocks.mjs';
import { hideResearchMarkers } from './research-markers.mjs';

import { availability, catalogFields, licenseLabel } from './catalog-filters.mjs';

const guides = import.meta.glob([
  '../../../docs/{en,ko}/workflows/*.md',
  '../../../docs/{en,ko}/labs/*.md',
  '../../../docs/{en,ko}/onboarding/*.md',
  '../../../docs/{en,ko}/*.md',
], { query: '?raw', import: 'default', eager: true });

const toolSources = new Set(['cosmos', 'nemo-switchyard', ...toolGuides.map(({ source }) => source)]);

const lessonImages = import.meta.glob('../../../assets/lessons/**/*.{webp,svg}',
  { query: '?url&no-inline', import: 'default', eager: true });

const catalogSources = import.meta.glob('../../../CATALOG{,.ko}.md', {
  query: '?raw', import: 'default', eager: true,
});

const markdown = new MarkdownIt({ linkify: true }).use(hideResearchMarkers);
const renderToken = (tokens, index, options, _env, renderer) =>
  renderer.renderToken(tokens, index, options);

markdown.renderer.rules.fence = (tokens, index, _options, env) => {
  const token = tokens[index];
  const format = token.info.trim().split(/\s+/, 1)[0];
  return renderCodeBlock(token.content, format, env.locale);
};

function resolveLink(link, sourcePath) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(link)) return ownAddress(link);

  const target = new URL(link, `https://repository.invalid/${sourcePath}`);
  const file = decodeURIComponent(target.pathname.slice(1));
  if (labMediaFiles[file]) return showcaseMedia(labMediaFiles[file]);
  const lessonImage = lessonImages[`../../../${file}`];
  if (lessonImage) return lessonImage;
  const guide = file.match(/^docs\/(en|ko)\/workflows\/(.+)\.md$/);
  if (guide && workflows.some(({ slug }) => slug === guide[2])) {
    return pageUrl(guide[1], `workflows/${guide[2]}`);
  }

  const model = file.match(/^docs\/(en|ko)\/robot-foundation-models\.md$/);
  if (model) {
    const anchor = decodeURIComponent(target.hash.slice(1));
    const section = modelGuide.koreanAnchors[anchor] ?? anchor;
    const hash = modelGuide.sections.includes(section) ? `#${section}` : '';
    return pageUrl(model[1], modelGuide.route) + hash;
  }
  const tool = file.match(/^docs\/(en|ko)\/([\w-]+)\.md$/);
  if (tool && toolSources.has(tool[2]) && !target.hash) return pageUrl(tool[1], `tools/${tool[2]}`);
  const lesson = file.match(/^docs\/(en|ko)\/((?:labs|onboarding)\/[\w-]+)\.md$/);
  if (lesson) return pageUrl(lesson[1], lesson[2]) + target.hash;
  if (file === 'assets/lessons/isaac-sim-first-cube/cube-drop.usda') return cubeScene;

  return repositoryFile(file) + target.search + target.hash;
}

markdown.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const href = resolveLink(token.attrGet('href'), env.sourcePath);
  token.attrSet('href', env.sectionLinks?.get(href) ?? href);
  if (href === cubeScene) token.attrSet('download', 'cube-drop.usda');
  return renderToken(tokens, index, options, env, renderer);
};

const renderImage = markdown.renderer.rules.image;
markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const src = token.attrGet('src');
  let mobileAsset;
  if (src.startsWith('.')) {
    const target = new URL(src, `https://repository.invalid/${env.sourcePath}`);
    const file = `../../..${target.pathname}`;
    let asset;
    if (file.startsWith('../../../assets/lessons/')) {
      asset = lessonImages[file];
      if (!asset) throw new Error(`Missing lesson image: ${src}`);
      if (file.endsWith('.svg')) mobileAsset = lessonImages[file.replace(/(\.(?:en|ko))?\.svg$/, '-mobile$1.svg')];
    } else if (file.startsWith('../../../site/public/showcase/')) {
      const frame = [...clips, ...grids].find(({ id }) => file === `../../../site/public/showcase/${id}.jpg`);
      if (!frame) throw new Error(`Missing showcase frame: ${src}`);
      asset = showcaseMedia(`${frame.id}.jpg`);
      token.attrSet('width', String(frame.width));
      token.attrSet('height', String(frame.height));
    }
    if (asset) {
      token.attrSet('src', asset);
      token.attrSet('loading', 'lazy');
      token.attrSet('decoding', 'async');
    }
  }
  const image = renderImage(tokens, index, options, env, renderer);
  return mobileAsset ? `<picture><source media="(max-width: 640px)" srcset="${markdown.utils.escapeHtml(mobileAsset)}">${image}</picture>` : image;
};

markdown.renderer.rules.table_open = (tokens, index, options, env, renderer) => {
  const label = markdown.utils.escapeHtml(env.tableLabel);
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${label}">`
    + renderToken(tokens, index, options, env, renderer);
};

markdown.renderer.rules.table_close = (tokens, index, options, env, renderer) =>
  renderToken(tokens, index, options, env, renderer) + '</div>\n';

function indexResearchRows(tokens) {
  const start = tokens.findIndex((token, index) =>
    token.type === 'heading_open' && token.tag === 'h2' &&
    (token.attrGet('id') === 'recent-world-action-research' ||
      ['Recent world action research', '최근 월드 액션 연구'].includes(tokens[index + 1].content)));
  if (start === -1) return [];

  const rows = [];
  for (let i = start + 3; i < tokens.length && tokens[i].type !== 'heading_open'; i++) {
    if (tokens[i].type !== 'tr_open' || tokens[i + 1].type !== 'td_open') continue;
    const cells = [];
    for (let j = i + 1; tokens[j].type !== 'tr_close'; j++) {
      if (tokens[j].type === 'inline') cells.push(tokens[j]);
    }
    const first = cells[0].children;
    const open = first.findIndex(({ type }) => type === 'strong_open');
    const close = first.findIndex(({ type }) => type === 'strong_close');
    const title = open === -1 ? cells[0].content : first.slice(open + 1, close).map(({ content }) => content).join('');
    const id = 'research-' + title.toLowerCase().match(/[\p{L}\p{N}]+/gu).join('-');
    tokens[i].attrSet('id', id);
    const [, description, terms] = cells.map((cell) => markdown.renderer.renderInlineAsText(cell.children, markdown.options, {}));
    rows.push({ id, title, description, terms });
  }
  return rows;
}

export function researchEntries(locale) {
  return indexResearchRows(markdown.parse(guides[`../../../docs/${locale}/robot-foundation-models.md`], {}));
}

export function renderGuide(locale, sourcePath, sectionIds, theoryId) {
  const source = guides[`../../../${sourcePath}`];
  if (!source) throw new Error(`Missing guide: ${sourcePath}`);

  const env = { locale, sourcePath, tableLabel: copy[locale].referenceTable, sectionLinks: new Map() };
  // The lesson hero renders the repository's credited cover separately.
  const content = ownAddress(source).replace(/^(# [^\n]+\n\n[^\n]+\n\n)<p align="center">[\s\S]*?<\/p>\n\n/, '$1');
  const tokens = markdown.parse(content, env);
  let title;

  // The site layout supplies the title, language switch, and navigation.
  if (tokens[0]?.type === 'heading_open' && tokens[0].tag === 'h1') {
    title = tokens[1].content;
    tokens.splice(0, 3);
  }
  if (tokens[0]?.type === 'paragraph_open' && /\]\(\.\.\/(?:\.\.\/)?(?:en|ko)\//.test(tokens[1]?.content)) {
    tokens.splice(0, 3);
  }

  const headings = [];
  const sectionStarts = [];
  for (const [index, token] of tokens.entries()) {
    if (token.type !== 'heading_open' || token.tag !== 'h2') continue;

    const id = sectionIds[headings.length];
    const label = tokens[index + 1].content;
    sectionStarts.push(index);
    token.attrSet('id', id ?? `section-${headings.length + 1}`);
    // Keep same-page Markdown links working with the language-neutral site IDs.
    const markdownAnchor = markdown.normalizeLink('#' + label.toLowerCase().replace(/\s+/g, '-'));
    env.sectionLinks.set(markdownAnchor, '#' + token.attrGet('id'));
    headings.push({ id: token.attrGet('id'), label });
  }
  if (headings.length !== sectionIds.length) {
    throw new Error(`Update the paired section links for ${sourcePath}`);
  }

  if (sourcePath.endsWith('/robot-foundation-models.md')) indexResearchRows(tokens);

  const render = (blocks) => markdown.renderer.render(blocks, markdown.options, env);
  if (!theoryId) return { title, headings, html: render(tokens) };

  const position = headings.findIndex(({ id }) => id === theoryId);
  if (position === -1) throw new Error(`Missing theory section in ${sourcePath}`);
  const afterHeading = sectionStarts[position] + 3;
  const afterTheory = sectionStarts[position + 1] ?? tokens.length;
  const remaining = tokens.slice(afterTheory);
  // GitHub renders AlpaGym's Mermaid diagram. Pages shows the localized lesson flow instead.
  const body = sourcePath.endsWith('/alpagym.md')
    ? remaining.filter((token) => token.type !== 'fence' || token.info.trim() !== 'mermaid')
    : remaining;
  return {
    title, headings,
    theory: {
      lead: render(tokens.slice(0, afterHeading)),
      body: render(tokens.slice(afterHeading, afterTheory)),
    },
    html: render(body),
  };
}

export function renderIndustryBody(locale, sourcePath, body) {
  return markdown.render(body, { locale, sourcePath, tableLabel: copy[locale].referenceTable });
}

function parseCatalog(locale) {
  const { file } = catalogs[locale];
  const env = { locale, sourcePath: file, tableLabel: copy[locale].modelTable };
  return { env, tokens: markdown.parse(catalogSources[`../../../${file}`], env) };
}

export function renderModelList(locale) {
  const { file, modelHeading } = catalogs[locale];
  const { env, tokens } = parseCatalog(locale);
  const isSection = (token) => token.type === 'heading_open' && token.tag === 'h2';
  const start = tokens.findIndex((token, index) => isSection(token) && tokens[index + 1].content === modelHeading);
  if (start < 0) throw new Error(`Missing model catalog section in ${file}`);
  const end = tokens.findIndex((token, index) => index > start && isSection(token));
  const section = tokens.slice(start + 3, end < 0 ? undefined : end);
  for (const [index, token] of section.entries()) {
    if (token.type === 'th_open') token.attrSet('scope', 'col');
    if (token.type === 'tr_open' && section[index + 1]?.type === 'td_open') {
      const firstCell = section[index + 1];
      firstCell.tag = 'th';
      firstCell.attrSet('scope', 'row');
      // The opening and closing cell tags surround a single inline token.
      section[index + 3].tag = 'th';
    }
  }
  return markdown.renderer.render(section, markdown.options, env);
}


function extractRows(locale) {
  const { env, tokens } = parseCatalog(locale);
  const rows = [];
  let field;
  let inCatalog = false;
  let heading = '';
  for (const [index, token] of tokens.entries()) {
    if (token.type === 'heading_open') {
      const label = tokens[index + 1].content;
      if (token.tag === 'h2' && /^1\. /.test(label)) inCatalog = true;
      if (token.tag === 'h2' && /^4\. /.test(label)) inCatalog = false;
      heading = label.replace(/^\d+\. /, '');
      field = catalogFields.find((option) => option[locale] === heading);
    }
    if (!inCatalog || token.type !== 'tbody_open') continue;
    if (!field) throw new Error(`Unmapped catalog table in ${env.sourcePath}: ${heading}`);

    let cells = [];
    for (let next = index + 1; tokens[next].type !== 'tbody_close'; next++) {
      const cell = tokens[next];
      if (cell.type === 'inline') cells.push(cell.children);
      if (cell.type !== 'tr_close') continue;

      const [name, role, terms] = cells;
      const commit = field.kind === 'code' ? cells[3] : [];
      const links = field.kind === 'external' ? terms : cells.slice(commit.length ? 4 : 3).flat();
      const sources = [...name, ...links].filter((child) => child.type === 'link_open');
      const urls = sources.map((child) => child.attrGet('href'));
      if (!urls.length) throw new Error(`Missing catalog source in ${env.sourcePath} (${field.id})`);
      const identity = urls.map((url) => url.replace(/^docs\/(en|ko)\//, 'docs/').split('#')[0]).join(' ');
      const plain = (children) => markdown.renderer.renderInlineAsText(children, markdown.options, env);
      const html = (children) => markdown.renderer.renderInline(children, markdown.options, env);
      rows.push({
        key: field.id + ':' + identity,
        field: field.id,
        kind: field.kind,
        title: plain(name),
        name: html(name),
        role: html(role),
        roleText: plain(role),
        terms: html(terms),
        commit: html(commit),
        termsText: plain(terms),
        commitText: plain(commit),
        links: field.kind === 'external' ? html(cells[3]) : cells.slice(commit.length ? 4 : 3).map(html).filter((item) => item !== '—').join(' · '),
        search: [plain(name), plain(role), plain(terms), field.en, field.ko, ...urls].join(' '),
      });
      cells = [];
    }
  }
  return rows;
}

export function catalogEntries(locale) {
  const english = extractRows('en');
  const korean = extractRows('ko');
  if (korean.length !== english.length || korean.some((entry, index) => entry.key !== english[index].key)) {
    throw new Error('English and Korean catalog tables must list the same entries in the same order.');
  }

  return (locale === 'en' ? english : korean).map((entry, index) => {
    const reference = english[index];
    return {
      ...entry,
      license: licenseLabel(reference.termsText, reference.kind),
      access: availability(reference.termsText, reference.commitText, reference.kind),
      search: english[index].search + ' ' + korean[index].search,
    };
  });
}
