/** Enter sends; Shift+Enter, and Enter that ends an IME composition (Korean), do not. */
export function wireEnter(textarea, send) {
  let composing = false;
  let lastCompositionEnd = 0;
  textarea.addEventListener('compositionstart', () => { composing = true; });
  textarea.addEventListener('compositionend', () => { composing = false; lastCompositionEnd = performance.now(); });
  textarea.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.key !== 'Enter' || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.isComposing || composing || e.keyCode === 229 || performance.now() - lastCompositionEnd < 30) return;
    e.preventDefault();
    send();
  });
}
