import sitemap from './sitemap.mjs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { site } from './address.mjs';

export default defineConfig({
  site: site.origin,
  integrations: [sitemap],
  base: site.base,
  outDir: `./${site.outDir}`,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    resolve: { dedupe: ['three', '@sparkjsdev/spark'] },
    server: {
      fs: {
        allow: [fileURLToPath(new URL('..', import.meta.url))],
      },
    },
  },
});
