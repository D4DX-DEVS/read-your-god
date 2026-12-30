'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Component, createRef } from 'react';
import { calm, copyLeaf, follow, paintFold, runTurn, type Held } from '@/lib/page-turn';
import { pageOf } from '@/lib/routes';

/** The main screens in the order of the bars that lead to them. */
const MAIN = ['', 'contents', 'questions', 'quran', 'search', 'library', 'menu'];
const TABS = MAIN.filter((x) => x !== 'questions' && x !== 'quran');

/** Where a drag leads: the main screen before or after this one; from any other page back to the Menu. */
function beside(path: string, d: 1 | -1, wide: boolean) {
  const { seg, isChapter } = pageOf(path);
  if (isChapter) return null; // the reader turns its own pages
  const order = wide ? MAIN : TABS;
  const i = order.indexOf(seg);
  const to = i >= 0 ? order[i + d] : d < 0 ? 'menu' : undefined;
  return to === undefined ? null : `/${path.split('/')[1]}${to && `/${to}`}`;
}

/** Whether `to` lies before `from` in the book: by the order of the main screens, else by depth, else by the browser's back button. */
function isBack(from: string, to: string, popped: boolean) {
  const [i, j] = [from, to].map((p) => MAIN.indexOf(pageOf(p).seg));
  if (i >= 0 && j >= 0) return j < i;
  return i < 0 && j < 0 ? popped : j >= 0;
}

/** A still picture of the whole screen as it is now, scrolled to the same place. */
function copyScreen(host: HTMLElement) {
  const sheet = document.createElement('div');
  sheet.className = 'flip-sheet';
  sheet.inert = true;
  const page = document.createElement('div');
  page.className = 'relative flex min-h-screen flex-col';
  for (const el of document.body.children) {
    if (el === host || el.matches('script, .cover, .screen-edge, [inert]')) continue;
    const copy = copyLeaf(el as HTMLElement);
    // what was typed is not part of the markup
    const typed = el.querySelectorAll('input, textarea');
    copy.querySelectorAll<HTMLInputElement>('input, textarea').forEach((c, i) => (c.value = (typed[i] as HTMLInputElement).value));
    page.append(copy);
  }
  const scroller = document.createElement('div');
  scroller.className = 'h-full overflow-hidden';
  scroller.append(page);
  sheet.append(scroller);
  return { sheet, scroller, top: window.scrollY };
}
type Screen = ReturnType<typeof copyScreen>;

/**
 * Turns the whole screen like a page of the book when another one opens, or when it is dragged. Chapter to chapter is left to the reader.
 * A class, because only getSnapshotBeforeUpdate still sees the old screen when the new one is ready.
 */
type Props = { path: string; router: ReturnType<typeof useRouter> };

class Flip extends Component<Props> {
  host = createRef<HTMLDivElement>();
  flap = createRef<HTMLDivElement>();
  stop: (() => void) | null = null;
  popped = false;
  /** The browser has already shown its own way back (edge swipe). */
  shown = false;
  start: { x: number; y: number; t: number; id: number } | null = null;
  /** A drag whose new screen is on its way. */
  held: { held: Held; d: 1 | -1 } | null = null;
  /** A drag was let go too early: the old screen is on its way back. */
  returning = false;

  onPop = (e: PopStateEvent) => {
    this.popped = true;
    this.shown = e.hasUAVisualTransition;
  };
  onDown = (e: PointerEvent) => {
    this.start = null;
    const el = e.target as HTMLElement;
    // a mouse takes hold of the page outside its text; a finger anywhere
    if (e.pointerType === 'mouse' ? e.button !== 0 || !el.closest('.screen-edge') : !e.isPrimary || el.closest('input, textarea, dialog')) return;
    if (this.held || this.returning) return;
    this.start = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
  };
  onMove = (e: PointerEvent) => {
    const s = this.start;
    if (!s || e.pointerId !== s.id) return;
    const [dx, dy] = [e.clientX - s.x, e.clientY - s.y].map(Math.abs);
    if (dx < 12 && dy < 12) return;
    this.start = null;
    if (dy > dx || (e.pointerType !== 'mouse' && e.timeStamp - s.t > 450) || !window.getSelection()?.isCollapsed) return;
    const rtl = document.documentElement.dir === 'rtl';
    const d = e.clientX < s.x === rtl ? -1 : 1;
    const { path, router } = this.props;
    const href = beside(path, d, window.matchMedia('(width >= 64rem)').matches);
    if (!href) return;
    const held = follow(e, { x: s.x, t: s.t, d, rtl });
    if (calm()) {
      held.join(() => {}, (over) => over && router.push(href));
      return;
    }
    this.stop?.();
    this.lay(copyScreen(this.host.current!));
    this.held = { held, d };
    router.push(href);
  };
  onUp = () => {
    this.start = null;
  };

  componentDidMount() {
    window.addEventListener('popstate', this.onPop);
    window.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onUp);
  }
  componentWillUnmount() {
    window.removeEventListener('popstate', this.onPop);
    window.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
    this.stop?.();
  }
  shouldComponentUpdate(next: Props) {
    return next.path !== this.props.path;
  }
  getSnapshotBeforeUpdate(prev: Props): Screen | null {
    if (this.held || this.returning) return null; // its picture is already up
    this.stop?.();
    const reading = pageOf(prev.path).isChapter && pageOf(this.props.path).isChapter;
    return reading || this.shown || calm() || document.hidden ? null : copyScreen(this.host.current!);
  }

  /** Puts a picture of a screen on top of the real one. */
  lay({ sheet, scroller, top }: Screen) {
    const host = this.host.current!;
    host.hidden = false;
    host.append(sheet);
    scroller.scrollTop = top;
    this.stop = () => {
      host.querySelectorAll('.flip-sheet').forEach((el) => el.remove());
      this.flap.current!.hidden = true;
      host.hidden = true;
      this.stop = null;
    };
    return sheet;
  }

  componentDidUpdate(prev: Props, _: unknown, old: Screen | null) {
    const { held, returning } = this;
    const back = held ? held.d < 0 : isBack(prev.path, this.props.path, this.popped);
    this.held = null;
    this.returning = this.popped = this.shown = false;
    if (returning) {
      requestAnimationFrame(() => this.stop?.()); // laid out and scrolled again by then
      return;
    }
    if (!old && !held) return;
    const host = this.host.current!;
    const flap = this.flap.current!;
    let turning = old ? this.lay(old) : host.querySelector<HTMLElement>('.flip-sheet')!;
    const clear = this.stop!;
    let halt = () => {};
    const end = () => {
      cancelAnimationFrame(wait);
      halt();
      clear();
    };
    this.stop = end;
    // one frame later the new screen is laid out and scrolled to its place
    const wait = requestAnimationFrame(() => {
      if (back) turning = this.lay(copyScreen(host)); // the new screen comes back over the old one
      this.stop = end;
      const stage = { box: host, flap, rtl: document.documentElement.dir === 'rtl', spread: false };
      const paint = (p: number) => paintFold(stage, turning, back ? 1 - p : p);
      const undo = () => {
        this.returning = true;
        this.props.router.back();
      };
      if (held) held.held.join(paint, (over, p) => (halt = over ? runTurn(paint, p, 1, end) : runTurn(paint, p, 0, undo)));
      else {
        paint(0);
        halt = runTurn(paint, 0, 1, end);
      }
    });
  }

  render() {
    const { path } = this.props;
    return (
      <>
        <div ref={this.host} hidden aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-[45] overflow-hidden">
          <div ref={this.flap} hidden className="absolute inset-0 z-10 drop-shadow-[0_0_14px_rgb(43_8_20/0.4)]">
            <div className="absolute inset-0 bg-mist" />
          </div>
        </div>
        {/* wide screens: where a mouse can take hold of the page */}
        {beside(path, -1, true) && <div className="screen-edge start-0" />}
        {beside(path, 1, true) && <div className="screen-edge end-0" />}
      </>
    );
  }
}

export function ScreenFlip() {
  return <Flip path={usePathname()} router={useRouter()} />;
}
