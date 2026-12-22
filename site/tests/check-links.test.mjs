import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brokenLinks } from '../scripts/check-links.mjs';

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
