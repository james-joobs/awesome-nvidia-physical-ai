import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { labNeed, labNeeds } from '../src/lib/lab-needs.mjs';

const tutorLabs = readdirSync(new URL('../src/data/ask/tutor/', import.meta.url))
  .filter((name) => name.endsWith('.json')).map((name) => name.replace('.json', ''));

test('every tutor lab says what it needs in both languages', () => {
  assert.ok(tutorLabs.length >= 23);
  for (const id of tutorLabs) {
    assert.ok(labNeeds[id], `${id} has no requirement`);
    for (const locale of ['en', 'ko']) {
      const line = labNeed(locale, id);
      assert.ok(line && !/undefined|\n/.test(line), `${id} ${locale}: ${line}`);
    }
    assert.match(labNeed('ko', id), /[가-힣]/, `${id} has no Korean line`);
  }
});

test('a lab that starts without a GPU still says what the full run takes', () => {
  assert.equal(labNeed('en', 'gr00t-placement'), 'Starts in the browser; full run needs Linux, RTX GPU, Isaac Lab-Arena');
  assert.equal(labNeed('ko', 'worldgen-scenes'), '브라우저에서 시작, 전체 실행은 Linux·RTX 5090 32GB에서 검증');
  assert.equal(labNeed('en', 'workflows/alpasim-closed-loop'), null);
});
