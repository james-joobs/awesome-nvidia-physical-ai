// Files that only the company address needs, written into its build: robots.txt, _redirects, and
// _headers with the headers GitHub Pages cannot send. Does nothing for GitHub Pages,
// where robots.txt would have to sit at the root of the whole github.io host.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distDir, site } from '../address.mjs';
import { githubAddress } from '../src/lib/addresses.mjs';
import { apiOrigin, htmlFiles, insightOrigin, mediaOrigin, policyFor, scriptHashes } from './add-csp.mjs';
import { readManifest } from './remote-media.mjs';

const LINE = 2000; // characters: the host drops longer lines, and with them the policy
const RULES = 100;
const MEDIA = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'spz', 'ply', 'splat', 'bin', 'gz', 'zip', 'glb', 'usda', 'usdc', 'usdz'];

/** Response headers. HSTS is left to the host, which adds it itself. When two rules set the same
 *  header the host joins the values, so the rule for every path sets no caching: files that no other
 *  rule names are revalidated on each visit, which is the host's default. */
export function headersFile(policy) {
  const rules = [
    ['/*', [
      `Content-Security-Policy: ${policy}; frame-ancestors 'none'`,
      'X-Frame-Options: DENY',
      'X-Content-Type-Options: nosniff',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()',
      'Cross-Origin-Opener-Policy: same-origin',
    ]],
    ...[['txt', 'plain'], ['md', 'markdown']].map(([type, name]) => [`/*.${type}`, [`Content-Type: text/${name}; charset=utf-8`]]), // the host names no charset
    ['/_astro/*', ['Cache-Control: public, max-age=31536000, immutable']], // names change with content
    ...['showcase', 'weekly-media', 'industry-cases'].flatMap((folder) => MEDIA.map((type) => [`/${folder}/*.${type}`, ['Cache-Control: public, max-age=86400']])),
  ];
  const lines = rules.flatMap(([path, headers]) => [path, ...headers.map((header) => `  ${header}`)]);
  const long = lines.find((line) => line.length > LINE);
  if (long) throw new Error(`The host allows ${LINE} characters a line in _headers, this one has ${long.length}: ${long.slice(0, 60)}…`);
  if (rules.length > RULES) throw new Error(`The host allows ${RULES} rules in _headers, there are ${rules.length}`);
  return `${lines.join('\n')}\n`;
}

/** Large media and all video stay on GitHub Pages. A redirect also covers addresses that scripts put
 *  together, such as the parts of a 3D model. 302, so that the choice can be taken back. */
export const redirectsFile = (media) => media.map(({ path }) => `/${path} ${githubAddress}${path} 302\n`).join('');

export const robots = (canonical) => `User-agent: *\nAllow: /\n\nSitemap: ${canonical}sitemap.xml\n`;

if (process.argv[1] === fileURLToPath(import.meta.url) && site.company) {
  writeFileSync(join(distDir, 'robots.txt'), robots(site.canonical));
  const hashes = new Set(htmlFiles(distDir).flatMap((file) => [...scriptHashes(readFileSync(join(distDir, file), 'utf8'))]));
  const policy = policyFor([...hashes].sort(), apiOrigin(), mediaOrigin, insightOrigin());
  const media = readManifest();
  writeFileSync(join(distDir, '_headers'), headersFile(policy));
  writeFileSync(join(distDir, '_redirects'), redirectsFile(media));
  console.log(`Hosting: robots.txt, _headers and _redirects (${hashes.size} inline scripts, policy ${policy.length} characters, ${media.length} files elsewhere, canonical ${site.canonical}).`);
}
