// Where the Ask / Experts / Tutor pages get their answers.
//   live: PUBLIC_ASK_API_BASE is set at build time (an https:// origin, never committed)
//   mock: ?mock=1 in the page URL, answered from bundled sample fixtures
//   off:  no API configured; pages show "coming soon" with a link to the sample mode
//
// Local development exception: an http://localhost:<port> or http://127.0.0.1:<port>
// base is accepted, but only while the page itself is served from one of those
// loopback hosts. A deployed (https) page never talks to a plain-http API.

const SAFE_BASE = /^https:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?(?:\/[A-Za-z0-9._~/-]*)?$/;
const LOOPBACK_BASE = /^http:\/\/(?:localhost|127\.0\.0\.1):\d{1,5}(?:\/[A-Za-z0-9._~/-]*)?$/;
const LOOPBACK_HOSTS = ['localhost', '127.0.0.1'];

/** True when the page is served from localhost / 127.0.0.1 (a local preview or dev server). */
export function isLoopbackHost(hostname) {
  return LOOPBACK_HOSTS.includes(String(hostname ?? '').toLowerCase());
}

/**
 * Accepts an https origin (optionally with a path); with `{ local: true }` also a
 * loopback http origin with an explicit port. Anything else counts as unset.
 */
export function cleanBase(raw, { local = false } = {}) {
  const value = typeof raw === 'string' ? raw.trim().replace(/\/+$/, '') : '';
  if (SAFE_BASE.test(value)) return value;
  if (local && LOOPBACK_BASE.test(value)) return value;
  return '';
}

/**
 * @param {{ base?: string, search?: string, host?: string }} input  host: the page's location.hostname
 * @returns {{ mode: 'live' | 'mock' | 'off', base: string }}
 */
export function resolveMode({ base = '', search = '', host = '' } = {}) {
  const params = new URLSearchParams(search);
  if (params.get('mock') === '1') return { mode: 'mock', base: '' };
  const clean = cleanBase(base, { local: isLoopbackHost(host) });
  return clean ? { mode: 'live', base: clean } : { mode: 'off', base: '' };
}
