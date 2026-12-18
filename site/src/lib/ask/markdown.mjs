// Small, safe markdown renderer for streamed answers.
// Paragraphs, line breaks, -/*/1. lists, #-headings (as a bold line), **bold**,
// `code`, ``` fenced code blocks (an unclosed fence runs to the end, as while streaming),
// and [n] / [n, m] citations. Text always goes through text nodes; no innerHTML.

const INLINE_SRC = /\*\*([^*\n]+?)\*\*|`([^`\n]+)`|\[(\d{1,2}(?:\s*[,，]\s*\d{1,2})*)\]/g;

/**
 * @param {Document} doc
 * @param {string} text
 * @param {(n:number) => Node | null} makeCite  returns a node for citation n, or null when unknown
 */
export function renderMarkdown(doc, text, makeCite) {
  const frag = doc.createDocumentFragment();
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  let para = null;
  let list = null;
  let item = null;
  let code = null;
  let fence = '';
  let codeLines = 0;

  for (const raw of lines) {
    if (code) {
      if (new RegExp(`^\\s{0,3}${fence}\\s*$`).test(raw)) { code = null; continue; }
      code.append(doc.createTextNode(codeLines++ ? `\n${raw}` : raw));
      continue;
    }
    const open = /^\s{0,3}(`{3,}|~{3,})\s*[\w+.-]*\s*$/.exec(raw);
    if (open) {
      para = null; list = null; item = null;
      fence = open[1];
      const pre = doc.createElement('pre');
      pre.setAttribute('tabindex', '0'); // scrolls sideways: reachable by keyboard
      code = doc.createElement('code');
      codeLines = 0;
      pre.append(code);
      frag.append(pre);
      continue;
    }
    const line = raw.replace(/\s+$/, '');
    if (line.trim() === '') { para = null; list = null; item = null; continue; }
    const heading = /^\s{0,3}#{1,6}\s+(.*)$/.exec(line);
    const bullet = /^\s{0,6}[-*•]\s+(.*)$/.exec(line);
    const ordered = /^\s{0,6}(\d{1,3})[.)]\s+(.*)$/.exec(line);

    if (heading) {
      para = null; list = null; item = null;
      const p = doc.createElement('p');
      p.className = 'md-h';
      const strong = doc.createElement('strong');
      appendInline(doc, strong, heading[1].replace(/\s*#+$/, ''), makeCite);
      p.append(strong);
      frag.append(p);
      continue;
    }
    if (bullet || ordered) {
      para = null;
      const tag = bullet ? 'UL' : 'OL';
      if (!list || list.tagName !== tag) {
        list = doc.createElement(tag.toLowerCase());
        if (ordered && ordered[1] !== '1') list.setAttribute('start', String(Number(ordered[1])));
        frag.append(list);
      }
      item = doc.createElement('li');
      appendInline(doc, item, bullet ? bullet[1] : ordered[2], makeCite);
      list.append(item);
      continue;
    }
    if (item && /^\s{2,}/.test(raw)) {
      item.append(doc.createTextNode(' '));
      appendInline(doc, item, line.trim(), makeCite);
      continue;
    }
    list = null; item = null;
    if (!para) { para = doc.createElement('p'); frag.append(para); } else para.append(doc.createElement('br'));
    appendInline(doc, para, line.trim(), makeCite);
  }
  return frag;
}

function appendInline(doc, parent, text, makeCite) {
  const re = new RegExp(INLINE_SRC.source, 'g');
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parent.append(doc.createTextNode(text.slice(last, m.index)));
    if (m[1] !== undefined) {
      const b = doc.createElement('strong');
      appendInline(doc, b, m[1], makeCite);
      parent.append(b);
    } else if (m[2] !== undefined) {
      const c = doc.createElement('code');
      c.textContent = m[2];
      parent.append(c);
    } else {
      const nodes = m[3].split(/\s*[,，]\s*/).map(Number).map((n) => makeCite(n));
      if (nodes.every(Boolean)) {
        const group = doc.createElement('span');
        group.className = 'cites';
        nodes.forEach((node) => group.append(node));
        parent.append(group);
      } else {
        parent.append(doc.createTextNode(m[0]));
      }
    }
    last = re.lastIndex;
  }
  // Hide a dangling "**" or "[" while the stream is mid-token.
  const tail = text.slice(last).replace(/\*\*(?=[^*]*$)/, '').replace(/\[\d{0,2}(?:\s*[,，]\s*\d{0,2})*$/, '');
  if (tail) parent.append(doc.createTextNode(tail));
}
