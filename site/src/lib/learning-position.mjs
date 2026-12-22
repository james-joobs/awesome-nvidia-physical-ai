// Kept apart from learning.mjs so lab pages do not download the whole course list.

/** The position to show for this visit: the path the reader came from, then the linked or first unfinished step. */
export function currentPosition(positions, { slug = '', route = '', done = () => [] } = {}) {
  const own = positions.filter((p) => p.slug === slug);
  const candidates = own.length ? own : positions.filter((p) => p.slug === positions[0]?.slug);
  return candidates.find((p) => p.routes.includes(route))
    ?? candidates.find((p) => p.routes.some((r) => !done(p.slug).includes(r)))
    ?? candidates[0] ?? null;
}
