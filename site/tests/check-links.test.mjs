import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { youtubeCover } from '../src/lib/youtube.mjs';
import { brokenLinks, brokenShareImages, eagerPlayers } from '../scripts/check-links.mjs';

test('the link check finds missing pages and anchors, and accepts good links', () => {
  const root = mkdtempSync(join(tmpdir(), 'links-'));
  mkdirSync(join(root, 'labs'));
  writeFileSync(join(root, 'labs', 'index.html'), '<h2 id="run">Run</h2><a href="../">up</a><a href="#nope">x</a>');
  writeFileSync(join(root, 'index.html'), `
    <a href="/base/labs/#run">ok</a> <a href="/base/labs/?q=1&amp;b=2#run">ok</a> <a href="https://example.org/x">external</a>
    <a class="a" href='/base/gone/'>missing</a> <a href="/base/labs/#gone">anchor</a> <a href="/other/">outside</a>`);
  assert.deepEqual(brokenLinks(root, '/base/').sort(), [
    'index.html → /base/gone/ (no such page)',
    'index.html → /base/labs/#gone (no such anchor)',
    'index.html → /other/ (outside the site)',
    'labs/index.html → #nope (no such anchor)',
  ]);
});

test('share pictures must exist, and never be null or undefined', () => {
  const root = mkdtempSync(join(tmpdir(), 'og-'));
  const page = (name, image) => writeFileSync(join(root, name), image === undefined ? '<head></head>' : `<meta property="og:image" content="${image}">`);
  writeFileSync(join(root, 'share.jpg'), '');
  page('good.html', 'https://site.org/base/share.jpg');
  page('external.html', 'https://cdn.example.org/a.jpg');
  page('null.html', 'https://site.org/null');
  page('undefined.html', 'https://site.org/base/undefined');
  page('gone.html', 'https://site.org/base/gone.jpg');
  page('none.html');
  assert.deepEqual(brokenShareImages(root, '/base/', 'https://site.org').map((line) => line.split(' ')[0]).sort(), ['gone.html', 'none.html', 'null.html', 'undefined.html']);
});

test('no page may load a YouTube player or picture before a click', () => {
  const root = mkdtempSync(join(tmpdir(), 'yt-'));
  writeFileSync(join(root, 'good.html'), youtubeCover({ id: 'abc', title: '"Lab" <1>', href: 'https://www.youtube.com/watch?v=abc', locale: 'ko' }));
  writeFileSync(join(root, 'frame.html'), '<iframe title="x" src="https://www.youtube-nocookie.com/embed/abc" loading="lazy"></iframe>');
  writeFileSync(join(root, 'thumb.html'), '<img src="https://i.ytimg.com/vi/abc/0.jpg">');
  assert.deepEqual(eagerPlayers(root).map((line) => line.split(' ')[0]).sort(), ['frame.html', 'thumb.html']);
});
