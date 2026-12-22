import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { canonicalUrl, ownAddress, readAddress } from '../address.mjs';
import { mixedAddresses } from '../scripts/check-links.mjs';
import { hostingConfig, robots } from '../scripts/hosting.mjs';
import { companyAddress, githubAddress } from '../src/lib/addresses.mjs';
import { normalizeSource } from '../src/lib/ask/sources.mjs';

test('without settings the build is the GitHub Pages one, and its own original', () => {
  assert.deepEqual(readAddress({}), {
    address: githubAddress, origin: 'https://james-joobs.github.io', base: '/awesome-nvidia-physical-ai/', canonical: githubAddress, company: false, outDir: 'dist',
  });
  const learn = readAddress({ SITE_ADDRESS: 'https://learn.falconoon.com' });
  assert.deepEqual([learn.base, learn.canonical, learn.outDir], ['/', githubAddress, 'dist-learn']);
  for (const bad of ['http://learn.falconoon.com/', 'https://learn.falconoon.com.evil.org/', 'learn']) {
    assert.throws(() => readAddress({ SITE_ADDRESS: bad }), /SITE_ADDRESS/);
    assert.throws(() => readAddress({ SITE_CANONICAL: bad }), /SITE_CANONICAL/);
  }
});

test('both builds name the same original page', () => {
  for (const [SITE_CANONICAL, expected] of [['', `${githubAddress}ko/labs/physics/`], [companyAddress, 'https://learn.falconoon.com/ko/labs/physics/']]) {
    assert.equal(canonicalUrl('/awesome-nvidia-physical-ai/ko/labs/physics/', readAddress({ SITE_CANONICAL })), expected);
    assert.equal(canonicalUrl('/ko/labs/physics/', readAddress({ SITE_ADDRESS: companyAddress, SITE_CANONICAL })), expected);
  }
  assert.match(robots(companyAddress), /^Sitemap: https:\/\/learn\.falconoon\.com\/sitemap\.xml$/m);
  assert.equal(ownAddress(`see ${githubAddress}showcase/a.zip`, { address: companyAddress }), 'see https://learn.falconoon.com/showcase/a.zip');
});

test('answer links to either address open on the address the reader is on', () => {
  const open = (url, base, siteUrl) => { const s = normalizeSource({ n: 1, source_type: 'lab', url }, { locale: 'ko', base, siteUrl }); return s && [s.href, s.external]; };
  for (const root of [githubAddress, companyAddress]) {
    assert.deepEqual(open(`${root}labs/physics/#run`, '/', companyAddress), ['/ko/labs/physics/#run', false]);
    assert.deepEqual(open(`${root}labs/physics/#run`, '/awesome-nvidia-physical-ai/', githubAddress), ['/awesome-nvidia-physical-ai/ko/labs/physics/#run', false]);
  }
  for (const url of [
    'https://james-joobs.github.io/another-repo/labs/physics/', 'https://james-joobs.github.io.evil.org/awesome-nvidia-physical-ai/labs/physics/',
    'https://learn.falconoon.com.evil.org/labs/physics/', 'https://learn.falconoon.com@evil.org/labs/physics/', 'https://falconoon.com/labs/physics/', 'https://docs.nvidia.com/labs/physics/',
  ]) assert.notEqual(open(url, '/', companyAddress)?.[0], '/ko/labs/physics/', url);
  assert.equal(open('http://learn.falconoon.com/labs/physics/', '/', companyAddress), null);
});

test('the build check finds mixed addresses', () => {
  const root = mkdtempSync(join(tmpdir(), 'mixed-'));
  const page = (name, head, body = '') => writeFileSync(join(root, name), `<head>${head}</head><body>${body}</body>`);
  const tags = (url) => `<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${url}"><meta property="og:url" content="${url}">`;
  page('good.html', tags(githubAddress), `<a href="${githubAddress}learn/" data-other-address>x</a>`);
  page('canonical.html', tags(companyAddress));
  page('link.html', tags(githubAddress), `<a href="${githubAddress}learn/">x</a>`);
  page('og.html', tags(githubAddress).replace(/og:url" content="[^"]+/, 'og:url" content="https://learn.falconoon.com/'));
  const found = mixedAddresses(root, { address: companyAddress, canonical: githubAddress }).map((line) => line.split(' ')[0]);
  assert.deepEqual([...new Set(found)].sort(), ['canonical.html', 'link.html', 'og.html']);
});

test('the hosting file sends the policy with frame-ancestors and caches only named files', () => {
  const { hosting } = hostingConfig({ publicDir: 'dist-learn', policy: "default-src 'self'" });
  const all = Object.fromEntries(hosting.headers[0].headers.map(({ key, value }) => [key, value]));
  assert.equal(all['Content-Security-Policy'], "default-src 'self'; frame-ancestors 'none'");
  assert.equal(all['X-Content-Type-Options'], 'nosniff');
  assert.equal('Strict-Transport-Security' in all, false);
  assert.equal('trailingSlash' in hosting || 'cleanUrls' in hosting || 'redirects' in hosting, false);
});
