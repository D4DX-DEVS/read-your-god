import type { Mark } from './store';

/** Text position (container offset) -> characters from the start of `el`. */
function charsBefore(el: Element, node: Node, offset: number) {
  const r = document.createRange();
  r.setStart(el, 0);
  r.setEnd(node, offset);
  return r.toString().length;
}

function rangeOf(el: Element, start: number, end: number): Range | null {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const r = document.createRange();
  let pos = 0;
  let begun = false;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const len = n.textContent?.length ?? 0;
    if (!begun && start < pos + len) {
      r.setStart(n, start - pos);
      begun = true;
    }
    if (begun && end <= pos + len) {
      r.setEnd(n, end - pos);
      return r;
    }
    pos += len;
  }
  return null;
}

const blockEl = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest('[data-b]') ?? null;

/** The selected text as a position in one block. A selection across blocks is cut at the end of the first. */
export function selectionIn(flow: HTMLElement): Pick<Mark, 'block' | 'start' | 'end' | 'text'> | null {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const r = sel.getRangeAt(0);
  const el = blockEl(r.startContainer);
  if (!el || !flow.contains(el)) return null;
  const start = charsBefore(el, r.startContainer, r.startOffset);
  const end = el.contains(r.endContainer) ? charsBefore(el, r.endContainer, r.endOffset) : (el.textContent?.length ?? 0);
  const text = el.textContent?.slice(start, end) ?? '';
  return text.trim() ? { block: Number((el as HTMLElement).dataset.b), start, end, text } : null;
}

/** Draws marks over the text without touching the DOM. Browsers without the Highlight API still list them in the library. */
export function paintMarks(roots: Element[], marks: Mark[]) {
  if (typeof Highlight === 'undefined' || !CSS.highlights) return;
  const groups: Record<string, Range[]> = { hl0: [], hl1: [], hl2: [], hl3: [], note: [] };
  for (const root of roots)
    for (const m of marks) {
      const el = root.querySelector(`[data-b="${m.block}"]`);
      if (!el || el.textContent?.slice(m.start, m.end) !== m.text) continue;
      const r = rangeOf(el, m.start, m.end);
      if (r) groups[m.note ? 'note' : `hl${m.color}`]?.push(r);
    }
  for (const [name, ranges] of Object.entries(groups)) CSS.highlights.set(name, new Highlight(...ranges));
}

/** The mark under a tap, if any. */
export function markAt(flow: HTMLElement, marks: Mark[], x: number, y: number) {
  for (const m of marks) {
    const el = flow.querySelector(`[data-b="${m.block}"]`);
    if (!el || el.textContent?.slice(m.start, m.end) !== m.text) continue;
    const rects = rangeOf(el, m.start, m.end)?.getClientRects() ?? [];
    for (const r of rects) if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return m;
  }
  return null;
}

/** Colours of the marks. Kept out of globals.css because its compiler does not know ::highlight() yet. */
export const MARK_CSS = `
::highlight(hl0) { background-color: rgb(246 216 96 / 0.55); }
::highlight(hl1) { background-color: rgb(158 217 168 / 0.6); }
::highlight(hl2) { background-color: rgb(156 200 240 / 0.6); }
::highlight(hl3) { background-color: rgb(240 169 192 / 0.6); }
::highlight(note) { background-color: rgb(156 200 240 / 0.3); text-decoration: underline dotted; }
html[data-theme="night"]::highlight(hl0) { background-color: rgb(246 216 96 / 0.3); }
`;
