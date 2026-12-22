/** Icon for a link that leaves the site: the service's logo where its owner allows that. */
export const linkIcon = (url) => (url.startsWith('https://github.com/') ? 'github' : url.startsWith('https://huggingface.co/') ? 'huggingface' : 'external');
