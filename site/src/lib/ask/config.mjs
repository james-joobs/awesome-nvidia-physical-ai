// Where the Ask / Experts / Tutor pages get their answers.
//   live: PUBLIC_ASK_API_BASE is set at build time (an https:// origin, never committed)
//   mock: ?mock=1 in the page URL, answered from bundled sample fixtures
//   off:  no API configured; pages show "coming soon" with a link to the sample mode

const SAFE_BASE = /^https:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?(?:\/[A-Za-z0-9._~/-]*)?$/;

/** Accepts only an https origin (optionally with a path); anything else counts as unset. */
export function cleanBase(raw) {
  const value = typeof raw === 'string' ? raw.trim().replace(/\/+$/, '') : '';
  return SAFE_BASE.test(value) ? value : '';
}

/**
 * @param {{ base?: string, search?: string }} input
 * @returns {{ mode: 'live' | 'mock' | 'off', base: string }}
 */
export function resolveMode({ base = '', search = '' } = {}) {
  const params = new URLSearchParams(search);
  if (params.get('mock') === '1') return { mode: 'mock', base: '' };
  const clean = cleanBase(base);
  return clean ? { mode: 'live', base: clean } : { mode: 'off', base: '' };
}
