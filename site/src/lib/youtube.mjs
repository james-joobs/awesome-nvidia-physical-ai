// YouTube videos load only after the visitor presses play. Until then nothing is requested from YouTube:
// no player and no thumbnail. Used by chat sources (ask/chat.mjs) and lab pages.
const NOTE = { en: 'Playing this connects to YouTube.', ko: '재생하면 YouTube에 연결됩니다.' };
export const youtubeNote = (locale) => NOTE[locale === 'ko' ? 'ko' : 'en'];

/** The player itself; call it on a click only. */
export function youtubeFrame(src, title) {
  const frame = document.createElement('iframe');
  for (const [name, value] of Object.entries({
    src, title, allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: '',
    referrerpolicy: 'strict-origin-when-cross-origin',
  })) frame.setAttribute(name, value);
  return frame;
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Markup that stands in for a player on a page. Without scripts it is a link to YouTube. */
export const youtubeCover = ({ id, title, href, locale }) => `<a class="yt-cover" data-youtube="${escape(id)}" data-title="${escape(title)}" href="${escape(href)}" target="_blank" rel="noopener noreferrer">
  <span class="yt-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 4.75v14.5L20 12z" /></svg></span>
  <strong>${locale === 'ko' ? '영상 재생' : 'Play video'}<span class="sr-only">: ${escape(title)}</span></strong><small>${youtubeNote(locale)}</small></a>`;

export function wireYouTube(root = document) {
  for (const cover of root.querySelectorAll('a[data-youtube]')) {
    cover.addEventListener('click', (event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const id = encodeURIComponent(cover.dataset.youtube);
      const frame = youtubeFrame(`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&autoplay=1`, cover.dataset.title);
      cover.replaceWith(frame);
      frame.focus();
    });
  }
}
