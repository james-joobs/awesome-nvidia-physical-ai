import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../src/lib/ask/markdown.mjs';

// Just enough DOM for the renderer: elements, text nodes, fragments; serialised as tiny HTML.
class Node_ {
  constructor(tag) { this.tagName = tag ? tag.toUpperCase() : ''; this.children = []; this.attrs = {}; this.className = ''; }
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(k, v) { this.attrs[k] = v; }
  get html() {
    const inner = this.children.map((c) => (typeof c === 'string' ? c : c.html)).join('');
    if (!this.tagName) return inner;
    const tag = this.tagName.toLowerCase();
    const cls = this.className ? ` class="${this.className}"` : '';
    return tag === 'br' ? '<br>' : `<${tag}${cls}>${inner}</${tag}>`;
  }
}
const doc = {
  createDocumentFragment: () => new Node_(''),
  createElement: (t) => new Node_(t),
  createTextNode: (t) => t,
};
const md = (text) => renderMarkdown(doc, text, (n) => { const a = new Node_('a'); a.append(String(n)); return a; }).html;

test('fenced code blocks render as pre/code, verbatim, without citations', () => {
  const html = md('Run this:\n\n```sh\npython run.py --plan [1] \\\n  --takes a\n```\n\nThen check [2].');
  assert.equal(html, '<p>Run this:</p><pre><code>python run.py --plan [1] \\\n  --takes a</code></pre><p>Then check <span class="cites"><a>2</a></span>.</p>');
});

test('an unclosed fence (stream still running or cut) stays code', () => {
  assert.equal(md('Paste:\n```bash\nls -la\n--plan ...'), '<p>Paste:</p><pre><code>ls -la\n--plan ...</code></pre>');
});

test('a fence right after a paragraph line or list closes them', () => {
  assert.equal(md('- step\n```\nx\n```\nafter'), '<ul><li>step</li></ul><pre><code>x</code></pre><p>after</p>');
});
