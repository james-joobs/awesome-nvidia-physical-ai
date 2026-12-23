// The company build leaves out large media and all video, and sends visitors to the same file on
// GitHub Pages. Its own host answers a request for part of a file with the whole file, and Safari
// does not play video from such a host. The rule is LIMIT, TYPES and VIDEO below: nothing is listed by hand. Pages, scripts, styles, fonts and data always stay local.
//
//   node scripts/remote-media.mjs           part of `npm run build:learn`: checks every media reference,
//                                           compares the large files with dist/, takes them out of
//                                           dist-learn/ and lists them in remote-media.json
//   node scripts/remote-media.mjs --live    before a release: is each of them on GitHub Pages already?
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distDir, site } from '../address.mjs';
import { githubAddress } from '../src/lib/addresses.mjs';

export const LIMIT = 400_000; // bytes
const TYPES = 'mp4|webm|gz|spz|ply|splat|bin|zip|glb|usdz|jpe?g|png|webp|gif';
const VIDEO = /\.(mp4|webm)$/i;
export const manifestFile = fileURLToPath(new URL('../remote-media.json', import.meta.url));

const files = (root) => readdirSync(root, { recursive: true }).filter((file) => statSync(join(root, file)).isFile());
const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

/** @returns {{ path: string, bytes: number }[]} the large media and the videos in a build, by path */
export const largeMedia = (root) => files(root)
  .filter((file) => new RegExp(`\\.(${TYPES})$`, 'i').test(file))
  .map((path) => ({ path, bytes: statSync(join(root, path)).size }))
  .filter(({ path, bytes }) => bytes > LIMIT || VIDEO.test(path))
  .sort((a, b) => a.path.localeCompare(b.path));

/** Media named in pages, and in the data files the 3D viewers read, that the build does not hold. */
export function missingMedia(root, base = '/') {
  const missing = new Set();
  const check = (from, target) => { if (!existsSync(target)) missing.add(`${from} → ${target.slice(root.length).replace(/^\//, '')}`); };
  for (const file of files(root)) {
    if (file.endsWith('.html')) {
      // Attributes only: text and code samples may name files of the reader's own.
      const html = readFileSync(join(root, file), 'utf8').match(/<[a-z][^>]*>/gi)?.join('').replaceAll('&quot;', '"') ?? '';
      for (const [, , path] of html.matchAll(new RegExp(`(["'\\s,(])(${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\w./-]+\\.(?:${TYPES}))(?=["'\\s?#),])`, 'gi'))) check(file, join(root, path.slice(base.length)));
    } else if (/(^|\/)manifest\.json$/.test(file)) {
      for (const [, path] of readFileSync(join(root, file), 'utf8').matchAll(new RegExp(`"((?!https?:|/)[\\w./-]+\\.(?:${TYPES}))"`, 'gi'))) check(file, join(root, file, '..', path));
    }
  }
  return [...missing];
}

/** Large files that GitHub Pages would not serve in the same form. */
export const unlike = (list, root, reference) => list.filter(({ path, bytes }) => {
  const other = join(reference, path);
  return !existsSync(other) || statSync(other).size !== bytes || sha(other) !== sha(join(root, path));
}).map(({ path }) => path);

export const readManifest = () => JSON.parse(readFileSync(manifestFile, 'utf8')).files;

async function live() {
  const list = readManifest();
  const problems = [];
  let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < list.length) {
      const { path, bytes } = list[next++];
      const response = await fetch(githubAddress + path, { method: 'HEAD', headers: { 'Accept-Encoding': 'identity' } }).catch((err) => ({ status: String(err), headers: new Headers() }));
      const size = Number(response.headers.get('content-length'));
      if (response.status !== 200) problems.push(`${path} (${response.status})`);
      else if (size !== bytes) problems.push(`${path} (${size} bytes there, ${bytes} here)`);
      else if (response.headers.get('access-control-allow-origin') !== '*') problems.push(`${path} (not open to other sites)`);
    }
  }));
  if (problems.length) {
    console.error(`${problems.length} of ${list.length} files are not ready on GitHub Pages. Release that site first:\n${problems.sort().join('\n')}`);
    process.exit(1);
  }
  console.log(`All ${list.length} files are on GitHub Pages.`);
}

function split() {
  const list = largeMedia(distDir);
  const reference = fileURLToPath(new URL('../dist/', import.meta.url));
  const missing = missingMedia(distDir, site.base);
  const different = unlike(list, distDir, reference);
  if (missing.length || different.length) {
    if (missing.length) console.error(`Media that is not in the build:\n${missing.slice(0, 40).join('\n')}`);
    if (different.length) console.error(`Large files that dist/ does not hold in the same form (run npm run build first):\n${different.slice(0, 40).join('\n')}`);
    process.exit(1);
  }
  for (const { path } of list) rmSync(join(distDir, path));
  writeFileSync(manifestFile, `${JSON.stringify({ from: githubAddress, limit: LIMIT, files: list }, null, 1)}\n`);
  const mb = (n) => `${(n / 1e6).toFixed(1)} MB`;
  const total = files(distDir).reduce((sum, file) => sum + statSync(join(distDir, file)).size, 0);
  console.log(`Large media and video: ${list.length} files (${mb(list.reduce((sum, item) => sum + item.bytes, 0))}) come from GitHub Pages; ${mb(total)} stay here.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === '--live') await live();
  else if (site.company) split();
}
