// Use lesson routes so progress survives translation and reordered lessons.
export function readProgress(storage, slug, routes) {
  const saved = JSON.parse(storage.getItem('physical-ai:path:' + slug) || '[]');
  return routes.filter(route => Array.isArray(saved) && saved.includes(route));
}

export function saveProgress(storage, slug, completed) {
  const key = 'physical-ai:path:' + slug;
  if (completed.length) storage.setItem(key, JSON.stringify(completed));
  else storage.removeItem(key);
}
