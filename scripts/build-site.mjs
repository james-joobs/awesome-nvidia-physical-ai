// Generates the VitePress source tree in site/ from the Markdown that GitHub renders.
// README.md, README.ko.md, docs/ and assets/ stay the single source of truth;
// everything this script writes is git-ignored.

import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const posix = path.posix
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'site')
const REPO_URL = 'https://github.com/james-joobs/awesome-nvidia-physical-ai'
const IMAGE_EXT = new Set(['.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif'])

const LOCALES = {
  en: { readme: 'README.md', prefix: '', walkthroughs: 'Walkthroughs', more: 'More guides' },
  ko: { readme: 'README.ko.md', prefix: 'ko/', walkthroughs: '워크스루', more: '기타 가이드' },
}

/** Repo-relative path -> path inside site/, or null when the file is not part of the site. */
function sitePathFor(repoPath) {
  for (const [lang, { readme, prefix }] of Object.entries(LOCALES)) {
    if (repoPath === readme) return `${prefix}index.md`
    if (repoPath.startsWith(`docs/${lang}/`)) return `${prefix}docs/${repoPath.slice(`docs/${lang}/`.length)}`
  }
  if (repoPath.startsWith('assets/')) return repoPath
  return null
}

function relativeFrom(fromSitePath, toSitePath) {
  const rel = posix.relative(posix.dirname(fromSitePath), toSitePath)
  return rel.startsWith('.') ? rel : `./${rel}`
}

function rewriteUrl(url, sourceRepoPath, kind) {
  if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(url)) return url
  const cut = url.search(/[?#]/)
  const pathPart = cut === -1 ? url : url.slice(0, cut)
  const suffix = cut === -1 ? '' : url.slice(cut)
  const target = posix.normalize(posix.join(posix.dirname(sourceRepoPath), decodeURI(pathPart)))
  if (target.startsWith('..')) return url
  if (!existsSync(path.join(ROOT, target))) {
    throw new Error(`${sourceRepoPath}: link target does not exist: ${url}`)
  }

  const mapped = sitePathFor(target)
  const from = sitePathFor(sourceRepoPath)
  const ext = posix.extname(target).toLowerCase()
  if (mapped && kind === 'image' && IMAGE_EXT.has(ext)) return relativeFrom(from, mapped)
  if (mapped && kind === 'link' && ext === '.md') return relativeFrom(from, mapped) + suffix
  // Files that only exist in the repository (LICENSE, sample assets, ...) open on GitHub.
  return `${REPO_URL}/blob/main/${encodeURI(target)}${suffix}`
}

function rewriteLine(line, sourceRepoPath) {
  return line
    .replace(/(!\[[^\]]*)?\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g, (match, image, url, title) => {
      const rewritten = rewriteUrl(url, sourceRepoPath, image ? 'image' : 'link')
      return `${image ?? ''}](${rewritten}${title})`
    })
    .replace(/\b(src|href)="([^"]+)"/g, (match, attr, url) => {
      return `${attr}="${rewriteUrl(url, sourceRepoPath, attr === 'src' ? 'image' : 'link')}"`
    })
    .replace(/\bsrcset="([^"]+)"/g, (match, value) => {
      const candidates = value.split(',').map((candidate) => {
        const [url, ...descriptor] = candidate.trim().split(/\s+/)
        return [rewriteUrl(url, sourceRepoPath, 'image'), ...descriptor].join(' ')
      })
      return `srcset="${candidates.join(', ')}"`
    })
}

function rewriteMarkdown(markdown, sourceRepoPath) {
  let fence = null
  return markdown
    .split('\n')
    .map((line) => {
      const marker = line.match(/^\s*(`{3,}|~{3,})/)
      if (marker) {
        if (!fence) fence = marker[1][0]
        else if (marker[1][0] === fence) fence = null
        return line
      }
      return fence ? line : rewriteLine(line, sourceRepoPath)
    })
    .join('\n')
}

async function listMarkdown(dir) {
  const entries = await readdir(path.join(ROOT, dir), { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const rel = `${dir}/${entry.name}`
    if (entry.isDirectory()) files.push(...(await listMarkdown(rel)))
    else if (entry.name.endsWith('.md')) files.push(rel)
  }
  return files.sort()
}

function titleOf(markdown, fallback) {
  const heading = markdown.match(/^#\s+(.+)$/m)
  return heading ? heading[1].trim() : fallback
}

async function emit(repoPath, frontmatter = '') {
  const markdown = await readFile(path.join(ROOT, repoPath), 'utf8')
  const target = path.join(OUT, sitePathFor(repoPath))
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, frontmatter + rewriteMarkdown(markdown, repoPath))
  return markdown
}

/** Groups detail pages by the README section that first lists them in the catalog. */
function buildSidebar(lang, readme, titles) {
  const { prefix, walkthroughs, more } = LOCALES[lang]
  const linkFor = (repoPath) => `/${sitePathFor(repoPath).replace(/\.md$/, '')}`
  const item = (repoPath) => ({ text: titles.get(repoPath), link: linkFor(repoPath) })
  const seen = new Set()
  const groups = []

  const walkthroughPages = [...titles.keys()].filter((p) => p.startsWith(`docs/${lang}/workflows/`))
  walkthroughPages.forEach((p) => seen.add(p))
  if (walkthroughPages.length) {
    groups.push({ text: walkthroughs, collapsed: false, items: walkthroughPages.map(item) })
  }

  let inCatalog = false
  let current = null
  const linkPattern = new RegExp(`\\]\\((docs/${lang}/[^)#\\s]+\\.md)`, 'g')
  for (const line of readme.split('\n')) {
    const heading = line.match(/^(#{2,3})\s+(.+)$/)
    if (heading) {
      if (heading[1] === '##' && /^\d+\./.test(heading[2])) inCatalog = true
      current = { text: heading[2].replace(/^\d+\.\s*/, ''), collapsed: true, items: [] }
      if (inCatalog) groups.push(current)
      continue
    }
    if (!inCatalog) continue
    for (const [, repoPath] of line.matchAll(linkPattern)) {
      if (seen.has(repoPath) || !titles.has(repoPath)) continue
      seen.add(repoPath)
      current.items.push(item(repoPath))
    }
  }

  const rest = [...titles.keys()].filter((p) => !seen.has(p))
  if (rest.length) groups.push({ text: more, collapsed: true, items: rest.map(item) })

  return groups
    .filter((group) => group.items.length)
    .map((group) => ({
      ...group,
      items: group.items.sort((a, b) => a.text.localeCompare(b.text, lang)),
    }))
}

async function main() {
  for (const generated of ['index.md', 'docs', 'ko', 'assets']) {
    await rm(path.join(OUT, generated), { recursive: true, force: true })
  }
  await cp(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true })

  const sidebar = {}
  let pageCount = 0
  for (const [lang, { readme }] of Object.entries(LOCALES)) {
    const titles = new Map()
    for (const repoPath of await listMarkdown(`docs/${lang}`)) {
      const markdown = await emit(repoPath)
      titles.set(repoPath, titleOf(markdown, posix.basename(repoPath, '.md')))
    }
    const readmeMarkdown = await emit(readme, '---\npageClass: catalog-page\noutline: [2, 3]\n---\n\n')
    sidebar[lang] = buildSidebar(lang, readmeMarkdown, titles)
    pageCount += titles.size + 1
  }

  const generatedDir = path.join(OUT, '.vitepress', 'generated')
  await mkdir(generatedDir, { recursive: true })
  await writeFile(path.join(generatedDir, 'sidebar.json'), JSON.stringify(sidebar, null, 2) + '\n')

  const assets = await stat(path.join(OUT, 'assets'))
  if (!assets.isDirectory()) throw new Error('assets were not copied')
  console.log(`Generated ${pageCount} pages in ${path.relative(ROOT, OUT)}/`)
}

await main()
