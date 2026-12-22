import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { withPolicy } from '../scripts/add-csp.mjs';

const page = '<!doctype html><html><head><meta charset="utf-8"><script>let a = 1;</script><script type="module" src="/x.js"></script></head><body></body></html>';

test('every page gets one policy that lists its own inline scripts', () => {
  const out = withPolicy(page, 'https://ask.example.org');
  const policy = out.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  const hash = createHash('sha256').update('let a = 1;').digest('base64');
  assert.ok(policy.includes(`script-src 'self' 'wasm-unsafe-eval' 'sha256-${hash}'`));
  assert.doesNotMatch(policy.split('; ').find((part) => part.startsWith('script-src')), /unsafe-inline|https:/);
  assert.match(policy, /connect-src [^;]*https:\/\/ask\.example\.org/);
  assert.match(policy, /object-src 'none'; base-uri 'none'; form-action 'self'/);
  assert.ok(out.indexOf('Content-Security-Policy') < out.indexOf('<script'), 'the policy comes before the first script');
  assert.equal(withPolicy(out, '').match(/Content-Security-Policy/g).length, 1);
  assert.doesNotMatch(withPolicy(page), /ask\.example/);
  assert.throws(() => withPolicy('<html></html>'), /charset/);
});
