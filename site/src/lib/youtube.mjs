// YouTube videos load only after the visitor presses play. Until then nothing is requested from YouTube:
// no player and no thumbnail. Used by chat sources (ask/chat.mjs).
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
