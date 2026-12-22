// Adds a Content-Security-Policy <meta> to every built page, after `astro build`. GitHub Pages
// cannot send headers, so frame-ancestors, sandbox and reporting are not available here.
// Scripts run only from this site, plus the inline ones whose hashes are listed.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const META = /<meta http-equiv="Content-Security-Policy"[^>]*>/;

/** @param {string} html  @param {string} [api]  origin of the answer server, '' when there is none */
export function withPolicy(html, api = '') {
  const page = html.replace(META, '');
  const hashes = new Set();
  for (const [, attrs, body] of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (!/\bsrc=/.test(attrs)) hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  const policy = [
    "default-src 'self'",
    ["script-src 'self' 'wasm-unsafe-eval'", ...hashes].join(' '), // wasm: the 3D viewers
    "style-src 'self' 'unsafe-inline'", // highlighted code carries style attributes
    "img-src 'self' data: blob: https:", // guides show pictures from official docs
    "media-src 'self' blob: https:",
    ["connect-src 'self' data: blob: https://raw.githubusercontent.com https://media.githubusercontent.com", api].filter(Boolean).join(' '),
    'frame-src https://www.youtube-nocookie.com',
    "worker-src 'self' blob:", "object-src 'none'", "base-uri 'none'", "form-action 'self'",
  ].join('; ');
  const charset = /<meta charset="utf-8"\s*\/?>/i;
  if (!charset.test(page)) throw new Error('no charset meta to put the policy after');
  return page.replace(charset, (tag) => `${tag}<meta http-equiv="Content-Security-Policy" content="${policy}">`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  const base = (process.env.PUBLIC_ASK_API_BASE ?? '').trim();
  const api = base ? new URL(base).origin : '';
  const files = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.html'));
  for (const file of files) writeFileSync(join(dist, file), withPolicy(readFileSync(join(dist, file), 'utf8'), api));
  console.log(`Content-Security-Policy: ${files.length} pages${api ? `, answers from ${api}` : ''}.`);
}
