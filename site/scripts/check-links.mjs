// Checks that every internal link in the built site opens a page that exists, and that
// its #anchor names an element there. Runs after `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`))?.slice(1).find((v) => v !== undefined);
const decode = (value) => value.replaceAll('&amp;', '&').replaceAll('&#38;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");

/** @returns {string[]} one line per broken link: "page → href (reason)" */
export function brokenLinks(root, base) {
  const pages = readdirSync(root, { recursive: true }).filter((file) => file.endsWith('.html'));
  const ids = new Map();
  const idsOf = (file) => {
    if (!ids.has(file)) {
      const html = readFileSync(file, 'utf8');
      ids.set(file, new Set([...html.matchAll(/\s(?:id|name)=(?:"([^"]*)"|([^\s>"']+))/g)].map((m) => decode(m[1] ?? m[2]))));
    }
    return ids.get(file);
  };
  const broken = [];
  for (const page of pages) {
    const file = join(root, page);
    const here = new URL(`https://site.invalid${base}${page.replace(/index\.html$/, '')}`);
    const html = readFileSync(file, 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, '');
    for (const [tag] of html.matchAll(/<a\s[^>]*>/g)) {
      const raw = attribute(tag, 'href');
      if (raw === undefined) continue;
      const url = new URL(decode(raw), here);
      if (url.origin !== here.origin) continue;
      const report = (reason) => broken.push(`${page} → ${raw} (${reason})`);
      if (!url.pathname.startsWith(base)) { report('outside the site'); continue; }
      let target = join(root, decodeURIComponent(url.pathname.slice(base.length)));
      if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      if (!existsSync(target)) { report('no such page'); continue; }
      const anchor = decodeURIComponent(url.hash.slice(1));
      if (anchor && target.endsWith('.html') && !idsOf(target).has(anchor)) report('no such anchor');
    }
  }
  return broken;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { default: config } = await import('../astro.config.mjs');
  const broken = brokenLinks(fileURLToPath(new URL('../dist/', import.meta.url)), `${config.base.replace(/\/$/, '')}/`);
  if (broken.length) {
    console.error(`${broken.length} broken internal links:\n${[...new Set(broken)].slice(0, 60).join('\n')}`);
    process.exit(1);
  }
  console.log('Internal links: all resolve.');
}
