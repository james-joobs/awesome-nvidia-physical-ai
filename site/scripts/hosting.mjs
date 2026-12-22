// Files that only the company address needs, written after its build: robots.txt in the site, and
// firebase.json beside it with the headers GitHub Pages cannot send. Does nothing for GitHub Pages,
// where robots.txt would have to sit at the root of the whole github.io host.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distDir, site } from '../address.mjs';
import { githubAddress } from '../src/lib/addresses.mjs';
import { apiOrigin, htmlFiles, mediaOrigin, policyFor, scriptHashes } from './add-csp.mjs';
import { readManifest } from './remote-media.mjs';

const header = (key, value) => ({ key, value });

/** Firebase Hosting settings. HSTS is left to the host, which adds it itself. */
export function hostingConfig({ publicDir, policy, media = [] }) {
  return {
    hosting: {
      target: 'learn',
      public: publicDir,
      ignore: ['firebase.json', '**/.*', '**/node_modules/**'],
      // cleanUrls and trailingSlash stay unset: /labs/physics goes to /labs/physics/, as on GitHub Pages.
      // Large media stays on GitHub Pages. A redirect also covers addresses that scripts put together,
      // such as the parts of a 3D model. 302, so that the choice can be taken back.
      redirects: media.map(({ path }) => ({ source: `/${path}`, destination: githubAddress + path, type: 302 })),
      headers: [
        { source: '**', headers: [
          header('Content-Security-Policy', `${policy}; frame-ancestors 'none'`),
          header('X-Frame-Options', 'DENY'),
          header('X-Content-Type-Options', 'nosniff'),
          header('Referrer-Policy', 'strict-origin-when-cross-origin'),
          header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()'),
          header('Cross-Origin-Opener-Policy', 'same-origin'),
          header('Cache-Control', 'no-cache'), // pages, data and unversioned scripts: ask, then reuse
        ] },
        { source: '/_astro/**', headers: [header('Cache-Control', 'public, max-age=31536000, immutable')] }, // names change with content
        { source: '/@(showcase|weekly-media|industry-cases)/**/*.@(jpg|jpeg|png|webp|gif|svg|mp4|webm|spz|ply|splat|bin|gz|zip|glb|usda|usdc|usdz)', headers: [header('Cache-Control', 'public, max-age=86400')] },
      ],
    },
  };
}

export const robots = (canonical) => `User-agent: *\nAllow: /\n\nSitemap: ${canonical}sitemap.xml\n`;

if (process.argv[1] === fileURLToPath(import.meta.url) && site.company) {
  writeFileSync(join(distDir, 'robots.txt'), robots(site.canonical));
  const hashes = new Set(htmlFiles(distDir).flatMap((file) => [...scriptHashes(readFileSync(join(distDir, file), 'utf8'))]));
  const policy = policyFor([...hashes].sort(), apiOrigin(), mediaOrigin);
  const target = fileURLToPath(new URL('../firebase.json', import.meta.url));
  writeFileSync(target, `${JSON.stringify(hostingConfig({ publicDir: site.outDir, policy, media: readManifest() }), null, 2)}\n`);
  console.log(`Hosting: robots.txt and firebase.json (${hashes.size} inline scripts, canonical ${site.canonical}).`);
}
