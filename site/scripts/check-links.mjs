// Checks that every internal link in the built site opens a page that exists, and that
// its #anchor names an element there. Runs after `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distDir, site } from '../address.mjs';
import { addresses } from '../src/lib/addresses.mjs';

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

/** Pages that only lead on to another one have no search tags or picture (components/Moved.astro). */
const leadsOn = (html) => /<meta http-equiv="refresh"/.test(html);

/** Share pictures (og:image) that lead nowhere: missing, "null" or "undefined", or a local file that was not built. */
export function brokenShareImages(root, base, origin) {
  const broken = [];
  for (const page of readdirSync(root, { recursive: true }).filter((file) => file.endsWith('.html'))) {
    const html = readFileSync(join(root, page), 'utf8');
    if (leadsOn(html)) continue;
    const tag = html.match(/<meta property="og:image"[^>]*>/)?.[0];
    const raw = tag && decode(attribute(tag, 'content') ?? '');
    let url = null;
    try { url = new URL(raw); } catch { /* reported below */ }
    const local = url?.origin === origin;
    const file = local && url.pathname.startsWith(base) ? join(root, decodeURIComponent(url.pathname.slice(base.length))) : '';
    if (!url || /\/(null|undefined)?$/.test(url.pathname) || (local && !(file && existsSync(file)))) broken.push(`${page} → og:image ${raw || 'missing'}`);
  }
  return broken;
}

/**
 * Search tags that do not agree, and links that leave for the other public address.
 * @param {{ address: string, canonical: string }} site
 */
export function mixedAddresses(root, { address, canonical }, known = addresses) {
  const wrong = [];
  const others = known.filter((item) => item !== address);
  for (const page of readdirSync(root, { recursive: true }).filter((file) => file.endsWith('.html'))) {
    const html = readFileSync(join(root, page), 'utf8');
    const report = (what) => wrong.push(`${page} → ${what}`);
    const tags = [...html.matchAll(/<(?:link|meta)\b[^>]*>/g)].map(([tag]) => tag);
    const main = tags.filter((tag) => attribute(tag, 'rel') === 'canonical').map((tag) => decode(attribute(tag, 'href')));
    const alternates = tags.filter((tag) => attribute(tag, 'hreflang')).map((tag) => decode(attribute(tag, 'href')));
    if (page !== '404.html' && !leadsOn(html)) {
      if (main.length !== 1 || !main[0].startsWith(canonical)) report(`canonical ${main}`);
      if (!alternates.includes(main[0]) || alternates.some((href) => !href.startsWith(canonical))) report(`hreflang ${alternates}`);
      const og = tags.find((tag) => attribute(tag, 'property') === 'og:url');
      if (!og || decode(attribute(og, 'content')) !== main[0]) report('og:url differs from canonical');
    }
    const body = html.replace(/<(?:link|meta)\b[^>]*>/g, '');
    for (const other of others) if (body.includes(other)) report(`mentions ${other}`);
  }
  // Data the pages load: search index, chat data.
  for (const file of readdirSync(root, { recursive: true }).filter((name) => name.endsWith('.json'))) {
    const text = readFileSync(join(root, file), 'utf8');
    for (const other of others) if (text.includes(other)) wrong.push(`${file} → mentions ${other}`);
  }
  return wrong;
}

/** Pages that would load a YouTube player before the visitor presses play (src/lib/youtube.mjs). */
export const eagerPlayers = (root) => readdirSync(root, { recursive: true }).filter((file) => file.endsWith('.html'))
  .filter((file) => /<iframe\b[^>]*youtu|<(?:img|source|link)\b[^>]*(?:ytimg\.com|youtube)/i.test(readFileSync(join(root, file), 'utf8')))
  .map((file) => `${file} → loads YouTube before a click`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { base, origin } = site;
  const broken = [...brokenLinks(distDir, base), ...brokenShareImages(distDir, base, origin), ...mixedAddresses(distDir, site), ...eagerPlayers(distDir)];
  if (broken.length) {
    console.error(`${broken.length} broken links or share pictures:\n${[...new Set(broken)].slice(0, 60).join('\n')}`);
    process.exit(1);
  }
  console.log('Internal links and share pictures: all resolve.');
}
