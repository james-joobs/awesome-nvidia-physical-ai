import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Use the rendered canonical links so project subpaths and both locales stay in sync.
export default {
  name: 'physical-ai-sitemap',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      const pages = (await readdir(root, {recursive:true})).filter(path => /(^|\/)index\.html$/.test(path));
      const urls = new Set();
      // Canonical links decide the address, so both builds list the same URLs.
      for (const path of pages) {
        const html = await readFile(join(root, path), 'utf8');
        if (html.includes('http-equiv="refresh"')) continue; // leads on to another page
        const url = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
        if (!url) throw new Error('Missing canonical URL for ' + path);
        urls.add(url);
      }
      const items = [...urls].sort().map(url => '<url><loc>' + url + '</loc></url>');
      await writeFile(join(root, 'sitemap.xml'), [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...items, '</urlset>', '',
      ].join('\n'));
    },
  },
};
