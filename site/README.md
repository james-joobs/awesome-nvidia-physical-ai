# GitHub Pages site

Use Node.js 24 LTS from a checkout of this repository.

```sh
cd site
npm ci
npm run build
npm run preview
```

Open the local URL printed by Astro and append `/awesome-nvidia-physical-ai/` for the English home or `/awesome-nvidia-physical-ai/ko/` for Korean. Use `npm run dev` for live edits.

- Follow each learning path and its lesson links from both homes. The language selector opens the matching page and keeps the section when you follow an in-page link.
- Open the browser exercise from both homes. Submit an incorrect answer and a correct answer, then follow the link to the Python result check.
- Open the catalog on both homes. Try search and all three filters together, clear the search, and switch languages with filters active.
- Open the ecosystem map at full size, check the model table and selection guide, and download `cube-drop.usda` from the cube lesson.
- At a narrow viewport, check the stacked learning paths and scroll the model table horizontally to reach the license and source columns.

The site reads workflow guides from `docs/` and the model table from `CATALOG.md` and `CATALOG.ko.md` and bundles the existing diagrams and lesson asset. Update paired section IDs in `src/lib/catalog.mjs` if the top-level sections of a guide change. The static output in `site/dist/` is configured for a GitHub Pages project site. The catalog search reads the same Markdown tables. Keep the English and Korean rows in matching order and update the field labels in `src/lib/catalog-filters.mjs` when renaming a section. The deploy workflow publishes from `main` and runs again after the weekly commit-date refresh succeeds.

## Two public addresses

The same commit is served at two addresses. Neither redirects to the other.

| | GitHub Pages | Falcon Eyes |
| --- | --- | --- |
| Address | `https://james-joobs.github.io/awesome-nvidia-physical-ai/` | `https://learn.falconoon.com/` |
| Command | `npm run build` | `npm run build:learn` |
| Output | `dist/` | `dist-learn/` |

Settings, read from the environment by `address.mjs`:

- `SITE_ADDRESS`: where the build is served. The default is GitHub Pages. `build:learn` sets it.
- `SITE_CANONICAL`: the address search engines should list. The default is GitHub Pages. Give both builds the same value. Canonical links, `hreflang`, `og:url` and the sitemap all follow it, so the other copy tells search engines to list this one. Switch it to `https://learn.falconoon.com/` only after that address is live.
- `PUBLIC_ASK_API_BASE`: the answer server, which must accept requests from both origins.
- `PUBLIC_INSIGHT_BASE` and `PUBLIC_INSIGHT_SITE`: collector address and site id of the visit statistics. Unless both are set, nothing is recorded and the content policy does not change. Give both builds the same values: the privacy notice says that both addresses have the switch. No cookies; the footer has a switch to turn them off. Never sent: chat text, answers, what is written in an inquiry, share ids. Text that a visitor or the chat wrote must sit under `data-insight-private`.

`build:learn` builds both copies. Videos and other media files over 400 KB are then taken out of `dist-learn/`, and that address redirects them to the same path on GitHub Pages (`scripts/remote-media.mjs` has the rule and writes the list to `remote-media.json`). Release GitHub Pages first, then run `npm run check:media`: it fails while a file is missing there.

The Falcon Eyes address is a static site on Cloudflare Workers. `cf deploy dist-learn` publishes it with the settings in `cloudflare.config.ts`; `dist-learn/_headers` and `dist-learn/_redirects` hold the response headers and those redirects. That host sends whole files only, and Safari needs parts of a file to play video, so no video stays there. `remote-media.json` and `dist-learn/` stay out of Git, and the GitHub Pages workflow uses none of this. The build stops if a page links to the other address, or if its search tags disagree.
