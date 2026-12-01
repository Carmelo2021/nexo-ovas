/**
 * Isolated DOM Sandbox Engine for Vanilla JavaScript Exercises.
 * - In the browser: uses a completely isolated `document.implementation.createHTMLDocument()`
 *   so learner DOM scripts execute natively against the real browser DOM API without ever
 *   mutating NexoOVA Studio's host UI.
 * - In Node.js / headless tests: provides a faithful lightweight Virtual DOM implementation
 *   supporting selectors, classList, dataset, attributes, DocumentFragment, traversal, and
 *   event propagation (Capturing / Target / Bubbling + stopPropagation + preventDefault).
 */

class VirtualEvent {
  type: string;
  bubbles: boolean;
  cancelable: boolean;
  detail: unknown;
  defaultPrevented = false;
  propagationStopped = false;
  target: VirtualElement | null = null;
  currentTarget: VirtualElement | null = null;

  constructor(
    type: string,
    init?: { bubbles?: boolean; cancelable?: boolean; detail?: unknown }
  ) {
    this.type = type;
    this.bubbles = Boolean(init?.bubbles);
    this.cancelable = Boolean(init?.cancelable);
    this.detail = init?.detail;
  }

  preventDefault() {
    this.defaultPrevented = true;
  }

  stopPropagation() {
    this.propagationStopped = true;
  }
}

class VirtualCustomEvent extends VirtualEvent {
  constructor(
    type: string,
    init?: { bubbles?: boolean; cancelable?: boolean; detail?: unknown }
  ) {
    super(type, init);
  }
}

function camelToKebab(str: string): string {
  return str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function kebabToCamel(str: string): string {
  return str.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

class VirtualElement {
  tagName: string;
  nodeType: number;
  parentElement: VirtualElement | null = null;
  children: VirtualElement[] = [];
  style: Record<string, string> = {};
  value = '';
  disabled = false;
  checked = false;
  private attrs: Map<string, string> = new Map();
  private _text = '';
  private listeners: Map<
    string,
    Array<{ fn: (e: VirtualEvent) => void; capture: boolean; once: boolean }>
  > = new Map();

  constructor(tagName: string, nodeType = 1) {
    this.tagName = tagName.toUpperCase();
    this.nodeType = nodeType;
  }

  get id(): string {
    return this.attrs.get('id') ?? '';
  }
  set id(val: string) {
    this.attrs.set('id', String(val));
  }

  get className(): string {
    return this.attrs.get('class') ?? '';
  }
  set className(val: string) {
    this.attrs.set('class', String(val).trim());
  }

  get classList() {
    const getTokens = () =>
      (this.attrs.get('class') ?? '')
        .split(/\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
    const setTokens = (tokens: string[]) => {
      if (tokens.length === 0) {
        this.attrs.delete('class');
      } else {
        this.attrs.set('class', tokens.join(' '));
      }
    };
    return {
      add: (...classes: string[]) => {
        const set = new Set(getTokens());
        classes.forEach((c) => c && set.add(c));
        setTokens([...set]);
      },
      remove: (...classes: string[]) => {
        const rem = new Set(classes);
        setTokens(getTokens().filter((c) => !rem.has(c)));
      },
      toggle: (cls: string, force?: boolean) => {
        const tokens = getTokens();
        const has = tokens.includes(cls);
        const shouldAdd = force !== undefined ? force : !has;
        if (shouldAdd && !has) {
          tokens.push(cls);
          setTokens(tokens);
          return true;
        }
        if (!shouldAdd && has) {
          setTokens(tokens.filter((c) => c !== cls));
          return false;
        }
        return shouldAdd;
      },
      contains: (cls: string) => getTokens().includes(cls),
      replace: (oldCls: string, newCls: string) => {
        const tokens = getTokens();
        const idx = tokens.indexOf(oldCls);
        if (idx === -1) return false;
        tokens[idx] = newCls;
        setTokens(tokens);
        return true;
      },
      toString: () => this.className,
    };
  }

  get dataset(): Record<string, string> {
    const attrs = this.attrs;
    return new Proxy(
      {},
      {
        get(_target, prop: string) {
          return attrs.get(`data-${camelToKebab(String(prop))}`);
        },
        set(_target, prop: string, val: unknown) {
          attrs.set(`data-${camelToKebab(String(prop))}`, String(val));
          return true;
        },
        deleteProperty(_target, prop: string) {
          attrs.delete(`data-${camelToKebab(String(prop))}`);
          return true;
        },
        ownKeys() {
          const keys: string[] = [];
          attrs.forEach((_v, k) => {
            if (k.startsWith('data-')) {
              keys.push(kebabToCamel(k.slice(5)));
            }
          });
          return keys;
        },
        getOwnPropertyDescriptor(_target, prop: string) {
          const attrName = `data-${camelToKebab(String(prop))}`;
          if (!attrs.has(attrName)) return undefined;
          return {
            enumerable: true,
            configurable: true,
            value: attrs.get(attrName),
          };
        },
      }
    );
  }

  setAttribute(name: string, value: string) {
    this.attrs.set(name.toLowerCase(), String(value));
  }

  getAttribute(name: string): string | null {
    return this.attrs.get(name.toLowerCase()) ?? null;
  }

  hasAttribute(name: string): boolean {
    return this.attrs.has(name.toLowerCase());
  }

  removeAttribute(name: string) {
    this.attrs.delete(name.toLowerCase());
  }

  get textContent(): string {
    if (this.children.length === 0) return this._text;
    return (
      this._text + this.children.map((c) => c.textContent).join('')
    );
  }

  set textContent(val: string) {
    this.children = [];
    this._text = String(val ?? '');
  }

  get innerHTML(): string {
    const childHtml = this.children.map((c) => c.outerHTML).join('');
    return escapeHtmlText(this._text) + childHtml;
  }

  set innerHTML(html: string) {
    this.children = [];
    this._text = '';
    const trimmed = String(html ?? '').trim();
    if (!trimmed) return;
    // Parse simple nested HTML snippets when set via innerHTML
    const parsed = parseSimpleHtmlToVirtualElements(trimmed);
    for (const node of parsed) {
      this.appendChild(node);
    }
  }

  get outerHTML(): string {
    if (this.nodeType === 11) {
      return this.children.map((c) => c.outerHTML).join('');
    }
    const tag = this.tagName.toLowerCase();
    const attrPairs: string[] = [];
    this.attrs.forEach((val, key) => {
      attrPairs.push(`${key}="${val.replace(/"/g, '&quot;')}"`);
    });
    const styleEntries = Object.entries(this.style)
      .filter(([, v]) => v !== '' && v !== undefined)
      .map(([k, v]) => `${camelToKebab(k)}: ${v}`);
    if (styleEntries.length > 0 && !this.attrs.has('style')) {
      attrPairs.push(`style="${styleEntries.join('; ')}"`);
    }
    const attrStr = attrPairs.length > 0 ? ' ' + attrPairs.join(' ') : '';
    const voidTags = new Set(['img', 'input', 'br', 'hr', 'meta', 'link']);
    if (voidTags.has(tag)) {
      return `<${tag}${attrStr}>`;
    }
    return `<${tag}${attrStr}>${this.innerHTML}</${tag}>`;
  }

  get firstElementChild(): VirtualElement | null {
    return this.children[0] ?? null;
  }

  get lastElementChild(): VirtualElement | null {
    return this.children[this.children.length - 1] ?? null;
  }

  get nextElementSibling(): VirtualElement | null {
    if (!this.parentElement) return null;
    const idx = this.parentElement.children.indexOf(this);
    return idx >= 0 ? this.parentElement.children[idx + 1] ?? null : null;
  }

  get previousElementSibling(): VirtualElement | null {
    if (!this.parentElement) return null;
    const idx = this.parentElement.children.indexOf(this);
    return idx > 0 ? this.parentElement.children[idx - 1] ?? null : null;
  }

  appendChild(child: VirtualElement): VirtualElement {
    if (child.nodeType === 11) {
      const moving = [...child.children];
      child.children = [];
      for (const c of moving) {
        c.parentElement = this;
        this.children.push(c);
      }
      return child;
    }
    if (child.parentElement) {
      child.remove();
    }
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  append(...nodes: Array<VirtualElement | string>) {
    for (const n of nodes) {
      if (typeof n === 'string') {
        this._text += n;
      } else {
        this.appendChild(n);
      }
    }
  }

  prepend(...nodes: Array<VirtualElement | string>) {
    const elements: VirtualElement[] = [];
    for (const n of nodes) {
      if (typeof n === 'string') {
        this._text = n + this._text;
      } else if (n.nodeType === 11) {
        elements.push(...n.children);
        n.children = [];
      } else {
        if (n.parentElement) n.remove();
        elements.push(n);
      }
    }
    elements.forEach((el) => {
      el.parentElement = this;
    });
    this.children = [...elements, ...this.children];
  }

  remove() {
    if (!this.parentElement) return;
    this.parentElement.children = this.parentElement.children.filter(
      (c) => c !== this
    );
    this.parentElement = null;
  }

  replaceChildren(...nodes: Array<VirtualElement | string>) {
    this.children.forEach((c) => {
      c.parentElement = null;
    });
    this.children = [];
    this._text = '';
    this.append(...nodes);
  }

  matches(selector: string): boolean {
    const selectors = selector.split(',').map((s) => s.trim()).filter(Boolean);
    return selectors.some((sel) => this.matchesSingleSelector(sel));
  }

  private matchesSingleSelector(sel: string): boolean {
    if (sel === '*') return true;
    // Handle descendant combinator (e.g., "ul li.activo")
    const parts = sel.split(/\s+/).filter(Boolean);
    if (parts.length > 1) {
      const last = parts[parts.length - 1];
      if (!this.matchesCompound(last)) return false;
      let ancestor = this.parentElement;
      for (let i = parts.length - 2; i >= 0; i--) {
        while (ancestor && !ancestor.matchesCompound(parts[i])) {
          ancestor = ancestor.parentElement;
        }
        if (!ancestor) return false;
        ancestor = ancestor.parentElement;
      }
      return true;
    }
    return this.matchesCompound(sel);
  }

  private matchesCompound(sel: string): boolean {
    let rest = sel;
    // Attribute selectors [attr="val"] or [attr]
    const attrRegex = /\[([^\]=]+)(?:=["']?([^"'\]]*)["']?)?\]/g;
    let m: RegExpExecArray | null;
    while ((m = attrRegex.exec(sel)) !== null) {
      const attrName = m[1].trim().toLowerCase();
      const attrVal = m[2];
      if (!this.attrs.has(attrName)) return false;
      if (attrVal !== undefined && this.attrs.get(attrName) !== attrVal) {
        return false;
      }
    }
    rest = rest.replace(attrRegex, '');

    // ID selector #foo
    const idMatch = rest.match(/#([a-zA-Z0-9_-]+)/);
    if (idMatch && this.id !== idMatch[1]) return false;
    rest = rest.replace(/#[a-zA-Z0-9_-]+/g, '');

    // Class selectors .foo.bar
    const classMatches = [...rest.matchAll(/\.([a-zA-Z0-9_-]+)/g)];
    for (const cm of classMatches) {
      if (!this.classList.contains(cm[1])) return false;
    }
    rest = rest.replace(/\.[a-zA-Z0-9_-]+/g, '').trim();

    // Tag name
    if (rest && rest !== '*' && this.tagName !== rest.toUpperCase()) {
      return false;
    }
    return true;
  }

  closest(selector: string): VirtualElement | null {
    let curr: VirtualElement | null = this;
    while (curr) {
      if (curr.nodeType === 1 && curr.matches(selector)) return curr;
      curr = curr.parentElement;
    }
    return null;
  }

  querySelectorAll(selector: string): VirtualElement[] {
    const results: VirtualElement[] = [];
    const walk = (node: VirtualElement) => {
      for (const child of node.children) {
        if (child.matches(selector)) {
          results.push(child);
        }
        walk(child);
      }
    };
    walk(this);
    return results;
  }

  querySelector(selector: string): VirtualElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  addEventListener(
    type: string,
    fn: (e: VirtualEvent) => void,
    options?: boolean | { capture?: boolean; once?: boolean }
  ) {
    const capture =
      typeof options === 'boolean' ? options : Boolean(options?.capture);
    const once = typeof options === 'object' ? Boolean(options?.once) : false;
    const list = this.listeners.get(type) ?? [];
    list.push({ fn, capture, once });
    this.listeners.set(type, list);
  }

  removeEventListener(
    type: string,
    fn: (e: VirtualEvent) => void,
    options?: boolean | { capture?: boolean }
  ) {
    const capture =
      typeof options === 'boolean' ? options : Boolean(options?.capture);
    const list = this.listeners.get(type);
    if (!list) return;
    this.listeners.set(
      type,
      list.filter((l) => !(l.fn === fn && l.capture === capture))
    );
  }

  dispatchEvent(event: VirtualEvent): boolean {
    event.target = this;
    const path: VirtualElement[] = [];
    let curr: VirtualElement | null = this;
    while (curr) {
      path.push(curr);
      curr = curr.parentElement;
    }

    const invokeOn = (el: VirtualElement, isCapturePhase: boolean) => {
      const list = [...(el.listeners.get(event.type) ?? [])];
      for (const entry of list) {
        if (entry.capture !== isCapturePhase) continue;
        event.currentTarget = el;
        entry.fn(event);
        if (entry.once) {
          el.removeEventListener(event.type, entry.fn, entry.capture);
        }
      }
    };

    // 1. Capturing phase (root -> target parent)
    for (let i = path.length - 1; i >= 1; i--) {
      if (event.propagationStopped) break;
      invokeOn(path[i], true);
    }

    // 2. Target phase
    if (!event.propagationStopped) {
      const targetListeners = [...(this.listeners.get(event.type) ?? [])];
      for (const entry of targetListeners) {
        event.currentTarget = this;
        entry.fn(event);
        if (entry.once) {
          this.removeEventListener(event.type, entry.fn, entry.capture);
        }
      }
    }

    // 3. Bubbling phase (target parent -> root)
    if (event.bubbles && !event.propagationStopped) {
      for (let i = 1; i < path.length; i++) {
        if (event.propagationStopped) break;
        invokeOn(path[i], false);
      }
    }

    return !event.defaultPrevented;
  }

  click() {
    this.dispatchEvent(new VirtualEvent('click', { bubbles: true, cancelable: true }));
  }
}

function parseSimpleHtmlToVirtualElements(html: string): VirtualElement[] {
  const root = new VirtualElement('div');
  const stack: VirtualElement[] = [root];
  const tokenRegex = /<\/([a-zA-Z0-9-]+)>|<([a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
  const voidTags = new Set(['img', 'input', 'br', 'hr', 'meta', 'link']);
  let m: RegExpExecArray | null;

  while ((m = tokenRegex.exec(html)) !== null) {
    if (m[1]) {
      // Closing tag
      if (stack.length > 1) stack.pop();
    } else if (m[2]) {
      // Opening tag
      const tag = m[2];
      const rawAttrs = m[3] || '';
      const selfClosing = Boolean(m[4]) || voidTags.has(tag.toLowerCase());
      const el = new VirtualElement(tag);
      const attrRe = /([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
      let am: RegExpExecArray | null;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        const k = am[1];
        const v = am[2] ?? am[3] ?? am[4] ?? '';
        el.setAttribute(k, v);
      }
      stack[stack.length - 1].appendChild(el);
      if (!selfClosing) {
        stack.push(el);
      }
    } else if (m[5]) {
      const txt = m[5].trim();
      if (txt) {
        const current = stack[stack.length - 1];
        if (current.children.length === 0) {
          current.textContent = txt;
        }
      }
    }
  }

  return root.children;
}

export function createIsolatedDomSandbox(): {
  document: unknown;
  Event: unknown;
  CustomEvent: unknown;
} {
  // In real browsers, use native isolated HTMLDocument (100% Web Standard DOM API)
  if (
    typeof document !== 'undefined' &&
    document.implementation &&
    typeof document.implementation.createHTMLDocument === 'function'
  ) {
    const sandboxDoc = document.implementation.createHTMLDocument('NexoDOMSandbox');
    sandboxDoc.body.innerHTML = '<main id="app"></main>';
    return {
      document: sandboxDoc,
      Event: typeof Event !== 'undefined' ? Event : VirtualEvent,
      CustomEvent:
        typeof CustomEvent !== 'undefined' ? CustomEvent : VirtualCustomEvent,
    };
  }

  // Headless / Node.js fallback
  const body = new VirtualElement('body');
  const app = new VirtualElement('main');
  app.id = 'app';
  body.appendChild(app);

  const virtualDoc = {
    body,
    documentElement: body,
    createElement: (tag: string) => new VirtualElement(tag, 1),
    createDocumentFragment: () => new VirtualElement('#document-fragment', 11),
    getElementById: (id: string) => body.querySelector(`#${id}`),
    querySelector: (sel: string) => body.querySelector(sel),
    querySelectorAll: (sel: string) => body.querySelectorAll(sel),
    addEventListener: (
      type: string,
      fn: (e: VirtualEvent) => void,
      opts?: boolean | { capture?: boolean; once?: boolean }
    ) => body.addEventListener(type, fn, opts),
    removeEventListener: (
      type: string,
      fn: (e: VirtualEvent) => void,
      opts?: boolean | { capture?: boolean }
    ) => body.removeEventListener(type, fn, opts),
  };

  return {
    document: virtualDoc,
    Event: VirtualEvent,
    CustomEvent: VirtualCustomEvent,
  };
}
