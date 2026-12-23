// Just enough DOM to run the chat and the visit statistics in Node: elements, simple selectors, bubbling events.
const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const listeners = (node) => (node.listeners ??= new Map());

class Target {
  addEventListener(type, run, options = {}) {
    const list = listeners(this).get(type) ?? [];
    list.push({ run, once: options.once, capture: options === true || options.capture === true });
    listeners(this).set(type, list);
  }
  dispatchEvent(event) {
    event.target ??= this;
    const path = [];
    for (let node = this; node; node = node.parentNode) path.push(node);
    if (path.at(-1) !== globalThis.document && this.isConnected) path.push(globalThis.document);
    const call = (node, capture) => {
      for (const entry of [...(listeners(node).get(event.type) ?? [])]) {
        if (entry.capture !== capture) continue;
        if (entry.once) listeners(node).set(event.type, listeners(node).get(event.type).filter((x) => x !== entry));
        entry.run(event);
      }
    };
    for (const node of path.toReversed()) call(node, true);
    for (const node of path) { call(node, false); if (event.bubbles === false) break; }
    return !event.defaultPrevented;
  }
}

export const event = (type, extra = {}) => ({ type, bubbles: true, button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...extra });

class Text { constructor(text) { this.text = text; } get textContent() { return this.text; } remove() { detach(this); } }
function detach(node) {
  const from = node.parentNode;
  if (from) from.childNodes.splice(from.childNodes.indexOf(node), 1);
  node.parentNode = null;
}

const PART = /([a-z][a-z0-9]*|\*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/gi;
const matchesOne = (node, compound) => [...compound.matchAll(PART)].every(([, tag, id, name, attr, value]) => (
  tag ? tag === '*' || node.localName === tag
    : id ? node.getAttribute('id') === id
      : name ? node.className.split(' ').includes(name)
        : value === undefined ? node.hasAttribute(attr) : node.getAttribute(attr) === value));
const matches = (node, selector, scope) => selector.split(',').some((one) => {
  const parts = one.trim().split(/\s+/);
  let at = node;
  if (!matchesOne(node, parts.pop())) return false;
  while (parts.length) {
    const direct = parts.at(-1) === '>' && parts.pop();
    const part = parts.pop();
    const fits = (n) => (part === ':scope' ? n === scope : matchesOne(n, part));
    at = at.parentNode;
    while (!direct && at instanceof Element && !fits(at)) at = at.parentNode;
    if (!(at instanceof Element) || !fits(at)) return false;
  }
  return true;
});

export class Element extends Target {
  constructor(tag) { super(); this.localName = tag; this.childNodes = []; this.attrs = {}; this.style = { setProperty() {} }; this.parentNode = null; this.value = ''; }
  get tagName() { return this.localName.toUpperCase(); }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  getAttribute(name) { return this.attrs[name] ?? null; }
  hasAttribute(name) { return name in this.attrs; }
  removeAttribute(name) { delete this.attrs[name]; }
  toggleAttribute(name, on = !this.hasAttribute(name)) { if (on) this.attrs[name] = ''; else delete this.attrs[name]; return on; }
  get className() { return this.attrs.class ?? ''; }
  set className(value) { this.attrs.class = value; }
  get classList() {
    return { toggle: (name, on) => { const rest = this.className.split(' ').filter((x) => x && x !== name); this.className = (on ? [...rest, name] : rest).join(' '); } };
  }
  get dataset() {
    return new Proxy({}, {
      get: (_, name) => this.attrs[`data-${kebab(String(name))}`],
      set: (_, name, value) => { this.setAttribute(`data-${kebab(name)}`, value); return true; },
    });
  }
  get id() { return this.attrs.id ?? ''; }
  get href() { return this.attrs.href === undefined ? '' : new URL(this.attrs.href, globalThis.location.href).href; }
  set href(value) { this.setAttribute('href', value); }
  get children() { return this.childNodes.filter((node) => node instanceof Element); }
  get childElementCount() { return this.children.length; }
  get isConnected() { let node = this; while (node.parentNode) node = node.parentNode; return node === globalThis.document?.body; }
  get previousSibling() { const list = this.parentNode.childNodes; return list[list.indexOf(this) - 1] ?? null; }
  get nextSibling() { const list = this.parentNode.childNodes; return list[list.indexOf(this) + 1] ?? null; }
  get textContent() { return this.childNodes.map((node) => node.textContent).join(''); }
  set textContent(text) { this.replaceChildren(String(text)); }
  insert(index, nodes) {
    for (const given of nodes) {
      for (const one of given instanceof Element && given.localName === '#fragment' ? [...given.childNodes] : [given]) {
        const node = typeof one === 'object' ? one : new Text(String(one));
        detach(node);
        node.parentNode = this;
        this.childNodes.splice(index, 0, node);
        index += 1;
      }
    }
  }
  append(...nodes) { this.insert(this.childNodes.length, nodes); }
  prepend(...nodes) { this.insert(0, nodes); }
  before(...nodes) { this.parentNode.insert(this.parentNode.childNodes.indexOf(this), nodes); }
  after(...nodes) { this.parentNode.insert(this.parentNode.childNodes.indexOf(this) + 1, nodes); }
  replaceChildren(...nodes) { for (const node of [...this.childNodes]) detach(node); this.append(...nodes); }
  replaceWith(...nodes) { this.before(...nodes); detach(this); }
  remove() { detach(this); }
  matches(selector) { return matches(this, selector, this); }
  closest(selector) { let node = this; while (node && !node.matches(selector)) node = node.parentNode; return node; }
  querySelectorAll(selector) {
    const all = this.children.flatMap((child) => [child, ...child.querySelectorAll('*')]);
    return all.filter((node) => matches(node, selector, this));
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  focus() {} scrollIntoView() {} scrollBy() {} setSelectionRange() {}
  click() { this.dispatchEvent(event('click')); }
}

/** <tag attr="…"> with children, for building a page in a test. */
export function h(tag, attrs = {}, ...children) {
  const node = new Element(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

export const storage = () => {
  const data = new Map();
  return { data, getItem: (key) => data.get(key) ?? null, setItem: (key, value) => { data.set(key, String(value)); }, removeItem: (key) => { data.delete(key); } };
};

/** Puts a page at `url` into the globals. Every collector request ends up in the returned list. */
export function page(url, { referrer = '', nav = {} } = {}) {
  const requests = [];
  const document = Object.assign(new Target(), {
    body: new Element('body'), title: 'Test page', referrer, visibilityState: 'visible',
    documentElement: { scrollHeight: 1000 },
    createElement: (tag) => new Element(tag), createElementNS: (_, tag) => new Element(tag),
    createDocumentFragment: () => new Element('#fragment'), createTextNode: (text) => new Text(text),
    querySelector: (selector) => document.body.querySelector(selector), querySelectorAll: (selector) => document.body.querySelectorAll(selector),
    getElementById: (id) => document.body.querySelector(`#${id}`),
  });
  const globals = {
    document, Element, location: new URL(url), screen: { width: 1440, height: 900 }, scrollY: 0, innerHeight: 500,
    navigator: { language: 'ko-KR', clipboard: { writeText: async () => {} }, ...nav },
    localStorage: storage(), sessionStorage: storage(),
    requestAnimationFrame: (run) => setTimeout(run, 0), cancelAnimationFrame: clearTimeout,
    getComputedStyle: () => ({ lineHeight: '24px' }), matchMedia: () => ({ matches: false }),
    addEventListener: (...args) => document.addEventListener(...args),
    fetch: async (to, init) => { requests.push({ to, init, body: JSON.parse(init.body) }); return new Response(null, { status: 204 }); },
  };
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  return { document, requests, events: (name) => requests.filter(({ body }) => (name ? body.name === name : body.name)).map(({ body }) => (name ? body.data : [body.name, body.data])) };
}
