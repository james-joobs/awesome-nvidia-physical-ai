// Visit statistics are on only when both build settings are there:
//   PUBLIC_INSIGHT_BASE  https address of the collector, like PUBLIC_ASK_API_BASE never committed
//   PUBLIC_INSIGHT_SITE  the site id (a UUID)
import { addresses } from '../addresses.mjs';
import { cleanBase } from '../ask/config.mjs';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const pages = addresses.map((address) => new URL(address));

/** Hosts that count as ours: pages are measured there, and a link between them is not an exit. */
export const hosts = ['falconoon.com', ...pages.map(({ hostname }) => hostname)];

/** @param {Record<string, string|undefined>} env  @returns {null | { base: string, site: string }} */
export function insightConfig(env) {
  const base = cleanBase(env.PUBLIC_INSIGHT_BASE);
  const site = (env.PUBLIC_INSIGHT_SITE ?? '').trim();
  return base && UUID.test(site) ? { base, site } : null;
}

/** True on the two addresses of this site. The github.io host also serves other projects. */
export const ownPage = ({ hostname, pathname }) => pages.some((page) => page.hostname === hostname && pathname.startsWith(page.pathname));
