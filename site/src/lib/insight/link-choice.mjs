// The boxes that connect a visit with its questions (components/InsightLink.astro). A page can have several; they always agree.
import { linked, setLinked } from './insight.mjs';
import { measuring } from './site.mjs';

const CHANGED = 'insight:choice'; // also sent by the switch that turns the statistics off

export function wireLinks(root) {
  const boxes = [...root.querySelectorAll('[data-insight-link]')];
  if (!boxes.length || boxes[0].dataset.wired) return;
  const sync = () => {
    for (const box of boxes) {
      const on = linked();
      box.hidden = !on && !measuring(); // nothing to connect; but a consent once given can always be taken back
      box.querySelector('input').checked = on;
    }
  };
  for (const box of boxes) {
    box.dataset.wired = 'true';
    const input = box.querySelector('input');
    const status = box.querySelector('[role=status]');
    input.addEventListener('change', () => {
      status.textContent = setLinked(input.checked) ? '' : status.dataset.failed;
      sync();
    });
  }
  document.addEventListener(CHANGED, sync);
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
  sync();
}
export const choiceChanged = () => document.dispatchEvent(new Event(CHANGED));
