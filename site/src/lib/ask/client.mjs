// Picks the backend for this page view: live API, sample fixtures (?mock=1), or none.
import { createApi } from './api.mjs';
import { resolveMode } from './config.mjs';

/**
 * @param {string} base   PUBLIC_ASK_API_BASE baked in at build time ('' when unset)
 * @param {{ tutor?: Map<string, object>, experts?: Map<string, object> }} extras  data the mock tutor/guides answer from
 */
export async function createBackend(base, extras = {}) {
  const { mode, base: clean } = resolveMode({ base, search: location.search, host: location.hostname });
  if (mode === 'live') return { mode, backend: createApi(clean) };
  if (mode === 'mock') {
    // Loaded only in sample mode, so normal visitors never download the fixtures.
    const [{ createMock }, { default: answers }] = await Promise.all([
      import('./mock.mjs'),
      import('../../data/ask/mock-answers.json'),
    ]);
    return { mode, backend: createMock({ answers, ...extras }) };
  }
  return { mode, backend: null };
}
