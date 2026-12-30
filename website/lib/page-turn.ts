/**
 * Turning a page: the leaf is clipped along a slanted fold line, and the part past the fold is drawn
 * mirrored across it as the blank back of the paper. `p` runs from 0 (flat) to 1 (turned over).
 */
export type Stage = { box: HTMLElement; flap: HTMLElement; rtl: boolean; spread: boolean };

type Pt = [number, number];

export function paintFold({ box, flap, rtl, spread }: Stage, leaf: HTMLElement, p: number) {
  const w = box.clientWidth;
  const h = box.clientHeight;
  const fold = w - p * (spread ? w / 2 : w);
  const slant = Math.sin(Math.PI * p) * Math.min(70, w * 0.13);
  const a: Pt = [fold + slant, 0];
  const b: Pt = [fold - slant, h];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const mirror = ([x, y]: Pt): Pt => {
    const t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy);
    return [2 * (a[0] + t * dx) - x, 2 * (a[1] + t * dy) - y];
  };
  const poly = (pts: Pt[]) => `polygon(${pts.map(([x, y]) => `${(rtl ? w - x : x).toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  leaf.style.clipPath = poly([[0, 0], a, b, [0, h]]);

  const back = flap.firstElementChild as HTMLElement;
  const width = w - fold;
  flap.hidden = p <= 0;
  back.style.clipPath = poly([a, mirror([w, 0]), mirror([w, h]), b]);
  back.style.backgroundImage = `linear-gradient(${rtl ? 270 : 90}deg, transparent ${fold - width}px, rgb(74 12 39 / 0.05) ${fold - width * 0.6}px, rgb(74 12 39 / 0.2) ${fold - width * 0.12}px, rgb(255 255 255 / 0.25) ${fold - width * 0.05}px, rgb(74 12 39 / 0.16) ${fold}px)`;
  // two-page spread: the back of the leaf lands on the left page, then gives way to its text
  const fade = spread ? String(Math.min(1, (1 - p) / 0.2)) : '';
  flap.style.opacity = fade;
  leaf.style.opacity = fade;
}

export function clearFold(flap: HTMLElement, leaf: HTMLElement) {
  flap.hidden = true;
  leaf.style.clipPath = '';
  leaf.style.opacity = '';
}

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Moves a turn from `from` to `to`, starting and landing softly. Returns what stops it. */
export function runTurn(paint: (p: number) => void, from: number, to: 0 | 1, done: () => void) {
  const t0 = performance.now();
  const ms = 140 + 420 * Math.abs(to - from);
  const step = (now: number) => {
    const k = Math.min(1, Math.max(0, (now - t0) / ms));
    paint(from + (to - from) * (from > 0 ? 1 - (1 - k) ** 2 : k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
    if (k < 1) frame = requestAnimationFrame(step);
    else done();
  };
  let frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/** A copy of the open page, to turn away from while the real one already shows the next text. */
export function copyLeaf(leaf: HTMLElement) {
  const copy = leaf.cloneNode(true) as HTMLElement;
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  copy.style.clipPath = '';
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  return copy;
}

/**
 * A drag that goes on while the page it started on is replaced. It is followed on the document, which outlives both;
 * the new page joins in once it is there.
 */
export type Held = {
  /** `paint` gets how far the page is turned; `finish` whether it was let go far enough, from where it was. */
  join: (paint: (p: number) => void, finish: (over: boolean, from: number) => void) => void;
};
export function follow(e: PointerEvent, from: { x: number; t: number; d: 1 | -1; rtl: boolean }): Held {
  const root = document.documentElement;
  const width = root.clientWidth * 0.85;
  let p = 0;
  let over: boolean | null = null;
  let joined: Parameters<Held['join']> | null = null;
  const at = (ev: PointerEvent) => Math.min(1, Math.max(0, ((from.x - ev.clientX) * from.d * (from.rtl ? -1 : 1)) / width));
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    p = at(ev);
    joined?.[0](p);
  };
  const up = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    over = letGo(ev, from.t, p);
    joined?.[1](over, p);
  };
  p = at(e);
  root.setPointerCapture(e.pointerId);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  return {
    join: (paint, finish) => {
      joined = [paint, finish];
      paint(p);
      if (over !== null) finish(over, p);
    },
  };
}

/** Whether a page let go at `p` turns over: past a third, or with a flick. */
export const letGo = (e: { type: string; timeStamp: number }, since: number, p: number) =>
  e.type !== 'pointercancel' && (p > 0.3 || (e.timeStamp - since < 300 && p > 0.05));

/** The last page of a chapter, carried over to the chapter opened next so the turn runs across both. `undo` goes back if a drag is let go too early. */
type Carried = { copy: HTMLElement; dir: 1 | -1; held?: Held; undo?: () => void };
let carried: (Carried & { at: number }) | null = null;
export const carry = (c: Carried) => {
  carried = { ...c, at: performance.now() };
};
export function takeCarried() {
  const c = carried;
  carried = null;
  return c && performance.now() - c.at < 4000 ? c : null;
}
