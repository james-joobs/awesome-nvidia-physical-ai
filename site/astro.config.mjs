import sitemap from './sitemap.mjs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://james-joobs.github.io',
  integrations: [sitemap],
  base: '/awesome-nvidia-physical-ai/',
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
