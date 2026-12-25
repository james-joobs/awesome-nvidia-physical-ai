import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { canonicalUrl, ownAddress, readAddress } from '../address.mjs';
import { mixedAddresses } from '../scripts/check-links.mjs';
import { policyFor } from '../scripts/add-csp.mjs';
import { LIMIT, largeMedia, missingMedia, unlike } from '../scripts/remote-media.mjs';
import { headersFile, redirectsFile, robots } from '../scripts/hosting.mjs';
import { companyAddress, githubAddress } from '../src/lib/addresses.mjs';
import { normalizeSource, ownLinks } from '../src/lib/ask/sources.mjs';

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
  page('good.html', tags(githubAddress), '<a href="/learn/">x</a>');
  writeFileSync(join(root, 'data.json'), JSON.stringify({ url: `${githubAddress}ask/` }));
  page('canonical.html', tags(companyAddress));
  page('link.html', tags(githubAddress), `<a href="${githubAddress}learn/">x</a>`);
  page('og.html', tags(githubAddress).replace(/og:url" content="[^"]+/, 'og:url" content="https://learn.falconoon.com/'));
  const found = mixedAddresses(root, { address: companyAddress, canonical: githubAddress }).map((line) => line.split(' ')[0]);
  assert.deepEqual([...new Set(found)].sort(), ['canonical.html', 'data.json', 'link.html', 'og.html']);
});

test('the header file sends the policy with frame-ancestors, caches only named files and keeps to the host limits', () => {
  const [all, ...others] = headersFile("default-src 'self'").split(/\n(?=\/)/);
  assert.match(all, /^\/\*\n  Content-Security-Policy: default-src 'self'; frame-ancestors 'none'\n/);
  assert.match(all, /X-Content-Type-Options: nosniff/);
  assert.doesNotMatch(all, /Cache-Control|Strict-Transport-Security/);
  assert.ok(others.length < 100 && others.every((rule) => /^\/\S+\n  (Cache-Control: public, max-age=\d+|Content-Type: text\/\w+; charset=utf-8)/.test(rule)));
  assert.throws(() => headersFile('x'.repeat(2000)), /2000 characters/);
});

test('large media and video are found by size and type, compared with the GitHub build and redirected', () => {
  const [learn, github] = ['learn-', 'github-'].map((name) => mkdtempSync(join(tmpdir(), name)));
  const big = Buffer.alloc(LIMIT + 1, 1);
  for (const root of [learn, github]) {
    mkdirSync(join(root, 'showcase'));
    for (const name of ['drive.mp4', 'cloud.f16.gz', 'data.json', 'app.js']) writeFileSync(join(root, 'showcase', name), big);
    for (const name of ['poster.jpg', 'short.webm']) writeFileSync(join(root, 'showcase', name), 'small');
  }
  const list = largeMedia(learn);
  assert.deepEqual(list.map(({ path }) => path), ['showcase/cloud.f16.gz', 'showcase/drive.mp4', 'showcase/short.webm']);
  assert.deepEqual(unlike(list, learn, github), []);
  writeFileSync(join(github, 'showcase', 'drive.mp4'), Buffer.alloc(LIMIT + 1, 2));
  assert.deepEqual(unlike(list, learn, github), ['showcase/drive.mp4']);

  writeFileSync(join(learn, 'index.html'), '<video src="/showcase/drive.mp4" poster="/showcase/gone.jpg"></video><div data-clip="{&quot;src&quot;:&quot;/showcase/lost.mp4&quot;}"></div>');
  writeFileSync(join(learn, 'showcase', 'manifest.json'), '{"files":["cloud.f16.gz","part.spz"]}');
  assert.deepEqual(missingMedia(learn).map((line) => line.split(' → ')[1]).sort(), ['showcase/gone.jpg', 'showcase/lost.mp4', 'showcase/part.spz']);

  assert.equal(redirectsFile(list).split('\n')[1], `/showcase/drive.mp4 ${githubAddress}showcase/drive.mp4 302`);
});

test('the media host is allowed for media and data, never for scripts or styles', () => {
  const origin = 'https://james-joobs.github.io';
  const parts = Object.fromEntries(policyFor([], '', origin).split('; ').map((part) => [part.split(' ')[0], part]));
  assert.equal(parts['media-src'], `media-src 'self' blob: ${origin}`);
  assert.ok(parts['connect-src'].includes(origin));
  for (const name of ['default-src', 'script-src', 'style-src', 'worker-src', 'frame-src']) assert.ok(!parts[name].includes(origin), name);
  assert.ok(!policyFor([]).includes(origin));
});

test('videos that WebGL draws may come from the media host', () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
  assert.match(read('../../labs/nurec-rgb-reality/road/highres/panorama.js'), /video\.crossOrigin = 'anonymous'/);
  assert.match(read('../../archive/frankfurt-kitscenes/site/src/components/RingReplay.astro'), /crossorigin=\{site\.company \? 'anonymous'/);
});

test('texts name the address the reader is on, from either prefix', () => {
  for (const [here, there] of [[companyAddress, githubAddress], [githubAddress, companyAddress]]) {
    assert.equal(ownLinks(`${there}ko/labs/physics/#run, ${there.slice(0, -1)}. 끝`, here), `${here}ko/labs/physics/#run, ${here.slice(0, -1)}. 끝`);
    assert.equal(ownLinks(`${there.slice(0, -1)}에서 보세요`, here), `${here.slice(0, -1)}에서 보세요`);
    assert.equal(ownLinks(`${here}ask/`, here), `${here}ask/`);
    // Links without a page of their own, and our pages found by a search, stay on this address too.
    assert.equal(normalizeSource({ n: 1, source_type: 'guide', url: there }, { locale: 'ko', base: '/', siteUrl: here }).href, here);
    assert.equal(normalizeSource({ n: 1, source_type: 'web', url: `${there}labs/physics/` }, { locale: 'ko', base: '/', siteUrl: here }).href, `${here}labs/physics/`);
  }
  for (const other of ['https://learn.falconoon.com.evil.org/x', 'https://james-joobs.github.io/awesome-nvidia-physical-ai-2/', 'https://james-joobs.github.io/other/', 'https://github.com/james-joobs/awesome-nvidia-physical-ai', 'https://falconoon.com/']) {
    assert.equal(ownLinks(other, companyAddress), other);
    assert.equal(ownLinks(other, githubAddress), other);
  }
});
