// Build settings for the public address. Used by the Astro config, the pages and the build scripts,
// never by code that runs in the browser.
//   SITE_ADDRESS    where this build is served (default: GitHub Pages)
//   SITE_CANONICAL  which address search engines should list (default: GitHub Pages);
//                   give the same value to both builds
import { fileURLToPath } from 'node:url';
import { addresses, companyAddress, githubAddress } from './src/lib/addresses.mjs';

/** @param {Record<string, string|undefined>} env */
export function readAddress(env) {
  const pick = (name) => {
    const value = (env[name] ?? '').trim() || githubAddress;
    const address = value.endsWith('/') ? value : `${value}/`;
    if (!addresses.includes(address)) throw new Error(`${name} must be one of ${addresses.join(', ')}`);
    return address;
  };
  const address = pick('SITE_ADDRESS');
  const { origin, pathname } = new URL(address);
  return { address, origin, base: pathname, canonical: pick('SITE_CANONICAL'), company: address === companyAddress, outDir: address === companyAddress ? 'dist-learn' : 'dist' };
}

export const site = readAddress(process.env);
export const distDir = fileURLToPath(new URL(`./${site.outDir}/`, import.meta.url));

/** The canonical address of a path of this build ("/repo/ko/labs/physics/"). */
export const canonicalUrl = (path, { base, canonical } = site) => new URL(path.slice(base.length), canonical).href;

/** Repository documents link to the GitHub Pages address; each build points them at itself. */
export const ownAddress = (text, { address } = site) => text.replaceAll(githubAddress, address);
