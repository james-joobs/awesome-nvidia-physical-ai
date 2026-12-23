// Starts the visit statistics on this site. Without the build settings the page has no
// <meta name="insight">, nothing starts, and every track() call does nothing.
import { hosts, ownPage } from './config.mjs';
import { optedOut, start } from './insight.mjs';

let on = false;

export function startInsight(config = JSON.parse(document.querySelector('meta[name="insight"]')?.content ?? 'null')) {
  if (!on && config && ownPage(location)) on = start({ ...config, hosts });
  return on;
}

export const measuring = () => on && !optedOut();

/** Where a link leads, as the statistics name it: a path on our sites, only the host elsewhere. */
export function destination(href) {
  try {
    const url = new URL(href, location.href);
    if (!/^https?:$/.test(url.protocol)) return '';
    if (!hosts.includes(url.hostname)) return url.hostname;
    return url.hostname === location.hostname ? url.pathname : url.hostname + url.pathname;
  } catch { return ''; }
}
