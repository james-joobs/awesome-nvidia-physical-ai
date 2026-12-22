// Adds a Content-Security-Policy <meta> to every built page, after `astro build`. GitHub Pages
// cannot send headers, so frame-ancestors, sandbox and reporting are not available there.
// The company address can: its hosting file (hosting.mjs) sends the same policy as a header.
// Scripts run only from this site, plus the inline ones whose hashes are listed.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distDir, site } from '../address.mjs';
import { githubAddress } from '../src/lib/addresses.mjs';

const META = /<meta http-equiv="Content-Security-Policy"[^>]*>/;

/** Hashes of the inline scripts in a page, as the policy writes them. */
export function scriptHashes(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (!/\bsrc=/.test(attrs)) hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  return hashes;
}

/**
 * @param {Iterable<string>} hashes
 * @param {string} [api]    origin of the answer server, '' when there is none
 * @param {string} [media]  the one other origin that serves this build's large media (remote-media.mjs)
 */
export const policyFor = (hashes, api = '', media = '') => [
  "default-src 'self'",
  ["script-src 'self' 'wasm-unsafe-eval'", ...hashes].join(' '), // wasm: the 3D viewers
  "style-src 'self' 'unsafe-inline'", // highlighted code carries style attributes
  "img-src 'self' data: blob: https:", // guides show pictures from official docs
  `media-src 'self' blob: ${media || 'https:'}`,
  ["connect-src 'self' data: blob: https://raw.githubusercontent.com https://media.githubusercontent.com", media, api].filter(Boolean).join(' '),
  'frame-src https://www.youtube-nocookie.com',
  "worker-src 'self' blob:", "object-src 'none'", "base-uri 'none'", "form-action 'self'",
].join('; ');

/** @param {string} html  @param {string} [api]  @param {string} [media] */
export function withPolicy(html, api = '', media = '') {
  const page = html.replace(META, '');
  const charset = /<meta charset="utf-8"\s*\/?>/i;
  if (!charset.test(page)) throw new Error('no charset meta to put the policy after');
  return page.replace(charset, (tag) => `${tag}<meta http-equiv="Content-Security-Policy" content="${policyFor(scriptHashes(page), api, media)}">`);
}

export const htmlFiles = (dist) => readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.html'));

export const mediaOrigin = site.company ? new URL(githubAddress).origin : '';

/** Origin of the answer server from the build environment. */
export function apiOrigin(env = process.env) {
  const base = (env.PUBLIC_ASK_API_BASE ?? '').trim();
  return base ? new URL(base).origin : '';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const api = apiOrigin();
  const files = htmlFiles(distDir);
  for (const file of files) writeFileSync(join(distDir, file), withPolicy(readFileSync(join(distDir, file), 'utf8'), api, mediaOrigin));
  console.log(`Content-Security-Policy: ${files.length} pages${api ? `, answers from ${api}` : ''}.`);
}
