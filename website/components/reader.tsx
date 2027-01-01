'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { LinkRow, row } from './cards';
import { Icon, type IconName } from './icons';
import { LangMenu, useDropdown } from './lang-switch';
import { Edge } from './page-shell';
import { Panel } from './panel';
import { MainLinks } from './site-header';
import { ReadingSettings, type ReadingLabels } from './reading-settings';
import { btnPrimary, btnSecondary } from './ui';
import { LANGS, LANG_INFO, type Lang } from '@/lib/langs';
import { MARK_CSS, markAt, paintMarks, selectionIn } from '@/lib/marks';
import { correct, locate, pagesOf, takeWanted, useBookPages, useCountFailed, wantPage } from '@/lib/book-pages';
import { calm, carry, clearFold, copyLeaf, follow, letGo, paintFold, runTurn, takeCarried } from '@/lib/page-turn';
import { load, newId, store, useBookmarks, useMarks, type Mark, type Place } from '@/lib/store';

type Labels = ReadingLabels &
  Record<
    | 'home' | 'contents' | 'search' | 'library' | 'menu' | 'settings' | 'prev' | 'next' | 'bookmarks' | 'more' | 'listen' | 'share' | 'copyLink' | 'email' | 'copied' | 'print' | 'report' | 'language'
    | 'copy' | 'highlight' | 'addNote' | 'noteHint' | 'save' | 'cancel' | 'edit' | 'delete' | 'page',
    string
  >;

type Props = {
  lang: Lang;
  bookTitle: string;
  slug: string;
  title: string;
  /** Direction pages turn in: that of the text, not of the interface. */
  dir: 'ltr' | 'rtl';
  textLang: string;
  font: string;
  prev?: string;
  next?: string;
  /** Every chapter in book order, for the list beside the page. */
  list: { slug: string; title: string; dir: 'ltr' | 'rtl'; font: string }[];
  credit: string;
  t: Labels;
  children: ReactNode;
};

type Sheet = { kind: 'text' } | { kind: 'more' } | { kind: 'note'; mark: Mark } | { kind: 'mark'; mark: Mark };

const SWATCH = ['#f6d860', '#9ed9a8', '#9cc8f0', '#f0a9c0'];

/** One chapter as a book: text set in pages, turned by finger, arrow, key or wheel, running on into the next chapter. */
export function Reader({ lang, bookTitle, slug, title, dir, textLang, font, prev, next, list, credit, t, children }: Props) {
  const router = useRouter();
  const stage = useRef<HTMLDivElement>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  /** Ends the turn that is running, at once. */
  const settle = useRef<(() => void) | null>(null);
  /** What the reader is looking at, to come back to after a new layout. */
  const kept = useRef<Place>({ slug, block: 0, part: 0 });
  const pos = useRef({ page: 0, pages: 1 });
  const [view, setView] = useState<{ page: number; pages: number } | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [picked, setPicked] = useState<ReturnType<typeof selectionIn>>(null);
  const [copied, setCopied] = useState(false);
  const bookmarks = useBookmarks();
  const marks = useMarks();
  const mine = marks.list.filter((m) => m.slug === slug && m.lang === textLang);
  const rtl = dir === 'rtl';
  const marked = bookmarks.list.includes(slug);

  // ---- where we are ----

  /** Shows a page of the chapter, without animation. */
  const show = useCallback(
    (page: number) => {
      const p = Math.min(Math.max(page, 0), pos.current.pages - 1);
      pos.current.page = p;
      if (flow.current && leaf.current) {
        flow.current.style.transform = `translateX(${(rtl ? 1 : -1) * p * leaf.current.getBoundingClientRect().width}px)`;
      }
      setView({ ...pos.current });
    },
    [rtl],
  );

  /** Page number of a spot on screen, whichever page is showing. */
  const pageAt = useCallback(
    (r: DOMRect) => {
      const box = leaf.current!.getBoundingClientRect();
      const x = r.left + r.width / 2;
      return pos.current.page + Math.floor((rtl ? box.right - x : x - box.left) / box.width);
    },
    [rtl],
  );

  /** The first block on the open page, and which of its pieces, so a new layout can find the same text again. */
  const place = useCallback((): Place => {
    for (const el of flow.current?.querySelectorAll<HTMLElement>('[data-b]') ?? []) {
      const rects = [...el.getClientRects()];
      const i = rects.findIndex((r) => pageAt(r) >= pos.current.page);
      if (i >= 0) return { slug, block: Number(el.dataset.b), part: i / rects.length };
    }
    return { slug, block: 0, part: 0 };
  }, [pageAt, slug]);

  const pageOfPlace = useCallback(
    ({ block, part }: { block: number; part: number }) => {
      const rects = flow.current?.querySelector(`[data-b="${block}"]`)?.getClientRects();
      // the chapter's opening page also holds its title, above block 0
      return rects?.length ? pageAt(rects[Math.floor(part * rects.length)]) : 0;
    },
    [pageAt],
  );

  const measure = useCallback(() => {
    const box = leaf.current?.getBoundingClientRect();
    if (!box?.width || !flow.current) return false; // hidden: kept in memory behind another page
    pos.current.pages = pagesOf(flow.current, leaf.current!);
    correct(slug, pos.current.pages);
    return true;
  }, [slug]);

  /** Sets the pages again after the size of the screen or text changed, staying at the same text. */
  const relayout = useCallback(() => {
    settle.current?.();
    if (measure()) show(pageOfPlace(kept.current));
  }, [measure, show, pageOfPlace]);
  const keep = useCallback(() => {
    kept.current = place();
    store('place', kept.current);
  }, [place]);

  // ---- turning ----

  const stageOf = useCallback(
    () => ({ box: stage.current!, flap: flap.current!, rtl }),
    [rtl],
  );

  /**
   * Starts a turn away from `copy` (the page left behind); the real leaf already shows its new text.
   * Forwards the copy is the leaf that turns; backwards the real leaf comes back over the copy.
   */
  const startTurn = useCallback(
    (copy: HTMLElement, d: 1 | -1) => {
      const box = stage.current!;
      const real = leaf.current!;
      const st = stageOf();
      copy.style.zIndex = d > 0 ? '20' : '0';
      real.style.zIndex = '10';
      box.appendChild(copy);
      const turning = d > 0 ? copy : real;
      let halt = () => {};
      let over = false;
      const paint = (p: number) => {
        if (!over) paintFold(st, turning, d > 0 ? p : 1 - p);
      };
      const end = () => {
        over = true;
        halt();
        clearFold(st.flap, turning);
        copy.remove();
        settle.current = null;
      };
      settle.current = end;
      paint(0);
      const run = (from: number, to: 0 | 1, done: () => void) => {
        halt = runTurn(paint, from, to, () => {
          end();
          done();
        });
      };
      return { paint, run };
    },
    [stageOf],
  );

  const turn = useCallback(
    (d: 1 | -1) => {
      settle.current?.();
      const to = pos.current.page + d;
      if (to < 0 || to >= pos.current.pages) {
        const href = d > 0 ? next : prev;
        if (!href) return;
        carry({ copy: copyLeaf(leaf.current!), dir: d });
        router.push(href);
        return;
      }
      if (calm()) {
        show(to);
        keep();
        return;
      }
      const copy = copyLeaf(leaf.current!);
      show(to);
      keep();
      startTurn(copy, d).run(0, 1, () => {});
    },
    [keep, next, prev, router, show, startTurn],
  );

  // Opening a chapter: carry on the turn that led here, or go to #b12, or to where this chapter was left.
  const opened = useRef(false);
  useLayoutEffect(() => {
    if (!measure()) return;
    const from = takeCarried();
    const picked = takeWanted(slug);
    const hash = /^#b(\d+)$/.exec(window.location.hash);
    const last = load<Place | null>('place', null);
    if (picked !== null) show(picked);
    else if (from) show(from.dir > 0 ? 0 : pos.current.pages - 1);
    else if (opened.current) show(pos.current.page);
    else if (hash) show(pageOfPlace({ block: Number(hash[1]), part: 0 }));
    else if (last?.slug === slug) show(pageOfPlace(last));
    else show(0);
    opened.current = true;
    keep();
    if (from && !calm()) {
      const go = startTurn(from.copy, from.dir);
      if (!from.held) go.run(0, 1, () => {});
      // the copy of the page that was left stays up until it is back itself
      else from.held.join(go.paint, (over, p) => (over ? go.run(p, 1, () => {}) : runTurn(go.paint, p, 0, from.undo!)));
    }

    let width = leaf.current!.clientWidth;
    let height = leaf.current!.clientHeight;
    const watch = new ResizeObserver(([{ target }]) => {
      if (target.clientWidth === width && target.clientHeight === height) return;
      width = target.clientWidth;
      height = target.clientHeight;
      relayout();
    });
    watch.observe(leaf.current!);
    let alive = true;
    // only if a font is still on its way: a new layout ends the turn that is running
    if (document.fonts.status === 'loading') document.fonts.ready.then(() => alive && relayout());
    return () => {
      alive = false;
      watch.disconnect();
      settle.current?.();
      setSheet(null);
      setPicked(null);
    };
    // runs once per visit; everything it uses is stable for a given chapter
  }, [keep, measure, pageOfPlace, relayout, show, slug, startTurn]);

  // The list beside the page opens at this chapter.
  const chapters = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const box = chapters.current!;
    const here = box.querySelector<HTMLElement>('[aria-current]')!;
    box.scrollTop = here.offsetTop - box.clientHeight / 2;
  }, []);
  const openChapter = (e: React.MouseEvent, to: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    settle.current?.();
    if (to === slug) {
      show(0);
      keep();
      return;
    }
    const at = (x: string) => list.findIndex((c) => c.slug === x);
    wantPage({ slug: to, page: 0 });
    carry({ copy: copyLeaf(leaf.current!), dir: at(to) > at(slug) ? 1 : -1 });
    router.push(`/${lang}/${to}`);
  };

  // Find-in-page and keyboard focus scroll the leaf sideways: turn that into a page.
  useEffect(() => {
    const el = leaf.current!;
    const onScroll = () => {
      const by = Math.round(Math.abs(el.scrollLeft) / el.clientWidth) * (rtl === el.scrollLeft < 0 ? 1 : -1);
      if (!el.scrollLeft && !el.scrollTop) return;
      el.scrollLeft = 0;
      el.scrollTop = 0;
      if (by) {
        show(pos.current.page + by);
        keep();
      }
    };
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, [keep, rtl, show]);

  // Keys and mouse wheel.
  const busy = sheet !== null;
  useEffect(() => {
    if (busy) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input, textarea')) return;
      const onButton = (e.target as HTMLElement).closest('button, a');
      const d = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, PageDown: 1, PageUp: -1, ' ': onButton ? 0 : e.shiftKey ? -1 : 1 }[e.key];
      if (!d || (e.shiftKey && e.key !== ' ')) return; // shift + arrow extends a selection
      e.preventDefault();
      turn(d as 1 | -1);
    };
    let last = 0;
    const onWheel = (e: WheelEvent) => {
      const by = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : rtl ? -e.deltaX : e.deltaX;
      if (e.ctrlKey || Math.abs(by) < 12) return;
      const quiet = e.timeStamp - last > 180; // one turn per flick, however long it coasts
      last = e.timeStamp;
      if (quiet) turn(by > 0 ? 1 : -1);
    };
    const box = stage.current!;
    window.addEventListener('keydown', onKey);
    box.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      box.removeEventListener('wheel', onWheel);
    };
  }, [busy, rtl, turn]);

  // The page follows the finger.
  const drag = useRef<{ x: number; y: number; t: number; d: 0 | 1 | -1; p: number; home: number; go?: ReturnType<typeof startTurn> } | null>(null);
  const moved = useRef(false);
  const onDown = (e: React.PointerEvent) => {
    moved.current = false;
    // a mouse turns pages by their outer margins; on the text it selects
    if (e.pointerType === 'mouse' && (e.button !== 0 || e.currentTarget === stage.current)) return;
    if (!e.isPrimary || !window.getSelection()?.isCollapsed) return;
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, d: 0, p: 0, home: pos.current.page };
  };
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g || !e.isPrimary) return;
    const dx = (e.clientX - g.x) * (rtl ? -1 : 1);
    if (!g.d) {
      if (Math.abs(e.clientY - g.y) > 24 && Math.abs(dx) < 12) drag.current = null;
      if (Math.abs(dx) < 10) return;
      if ((e.pointerType !== 'mouse' && e.timeStamp - g.t > 450) || !window.getSelection()?.isCollapsed) {
        drag.current = null; // a long press is selecting text
        return;
      }
      settle.current?.();
      g.home = pos.current.page;
      g.d = dx < 0 ? 1 : -1;
      moved.current = true;
      const to = g.home + g.d;
      const href = to < 0 ? prev : to >= pos.current.pages ? next : null;
      if (href && !calm()) {
        // into another chapter: that one's reader takes over the drag
        drag.current = null;
        const held = follow(e.nativeEvent, { x: g.x, t: g.t, d: g.d, rtl });
        const undo = () => {
          wantPage({ slug, page: g.home });
          router.back();
        };
        carry({ copy: copyLeaf(leaf.current!), dir: g.d, held, undo });
        router.push(href);
        return;
      }
      stage.current!.setPointerCapture(e.pointerId);
      if (to >= 0 && to < pos.current.pages && !calm()) {
        const copy = copyLeaf(leaf.current!);
        show(to);
        g.go = startTurn(copy, g.d);
      }
    }
    g.p = Math.min(1, Math.max(0, (-dx * g.d) / (stage.current!.clientWidth * 0.85)));
    g.go?.paint(g.p);
  };
  const onUp = (e: React.PointerEvent) => {
    const g = drag.current;
    drag.current = null;
    if (!g?.d) return;
    const over = letGo(e, g.t, g.p);
    if (!g.go) {
      if (over) turn(g.d);
      return;
    }
    if (over) {
      keep();
      g.go.run(g.p, 1, () => {});
    } else g.go.run(g.p, 0, () => show(g.home));
  };

  const dragging = { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp };

  // ---- highlights and notes ----

  useEffect(() => {
    paintMarks([flow.current!], mine);
    return () => paintMarks([], []);
  });
  useEffect(() => {
    const onSelect = () => setPicked(flow.current && selectionIn(flow.current));
    document.addEventListener('selectionchange', onSelect);
    return () => document.removeEventListener('selectionchange', onSelect);
  }, []);

  const addMark = (color: number, note?: boolean) => {
    if (!picked) return;
    const mark: Mark = { id: newId(), slug, lang: textLang, color, ...picked };
    window.getSelection()?.removeAllRanges();
    if (note) setSheet({ kind: 'note', mark });
    else marks.put(mark);
  };
  const onTap = (e: React.MouseEvent) => {
    if (moved.current || !window.getSelection()?.isCollapsed) return;
    const m = markAt(flow.current!, mine, e.clientX, e.clientY);
    if (m) setSheet({ kind: 'mark', mark: m });
  };

  // ---- sharing ----

  const copy = async (text: string) => {
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const here = () => window.location.href.split('#')[0];
  const share = async (text: string) => {
    if (navigator.share) await navigator.share({ title, text, url: here() }).catch(() => {}); // the reader may dismiss it
    else await copy(`${text}\n${here()}`);
  };
  const whatsapp = () => window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${here()}`)}`, '_blank', 'noopener');

  const { page, pages } = view ?? { page: 0, pages: 1 };
  const atStart = page === 0 && !prev;
  const atEnd = page === pages - 1 && !next;

  // Pages are numbered through the whole book; within the chapter if the book could not be counted.
  const book = useBookPages();
  const alone = useCountFailed();
  const total = alone ? pages : book?.total;
  const number = !view ? null : alone ? page + 1 : book ? book.starts[slug] + page : null;
  /** Page under the thumb while the slider is dragged. */
  const [slide, setSlide] = useState<number | null>(null);
  const shown = slide ?? number;
  const jump = (n: number) => {
    setSlide(null);
    settle.current?.();
    const to = book && !alone ? locate(book, n) : { slug, page: n - 1 };
    if (to.slug === slug) {
      show(to.page);
      keep();
    } else {
      wantPage(to);
      router.push(`/${lang}/${to.slug}`);
    }
  };

  return (
    <div className="reader">
      <style>{MARK_CSS}</style>
      <header className="on-wine no-print wine-top relative pt-[env(safe-area-inset-top)] lg:z-40 lg:h-[76px] lg:bg-burgundy! lg:bg-none!">
        <div className="lg:hidden">
          <Edge shape="hill" dip={30} />
        </div>
        <svg viewBox="0 0 1600 76" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 hidden size-full fill-cream opacity-8 lg:block rtl:-scale-x-100">
          <path d="M380 76C500 62 580 40 640 0H780C700 44 600 70 470 76Z" />
          <path d="M470 76C560 60 600 30 620 0H560C540 34 480 62 380 76Z" />
        </svg>
        <div className="relative flex h-[46px] items-center px-[calc(var(--margin)-14px)] lg:h-full lg:gap-4 lg:px-(--pad)">
          <div className="lg:hidden">
            <Bar href={`/${lang}/contents`} label={t.contents} icon="arrow" flip />
          </div>
          <Link href={`/${lang}`} dir="ltr" className="hidden min-h-11 shrink-0 items-center gap-2.5 font-en text-[21px] font-bold whitespace-nowrap lg:flex xl:gap-3.5 xl:text-[30px]">
            <Icon name="chapters" size={48} className="size-9 text-gold xl:size-12" />
            <span>READ your <span className="text-gold">GOD</span></span>
          </Link>
          <MainLinks lang={lang} t={t} active="contents" onWine />
          <div className="hidden border-s border-cream/40 ps-4 lg:block xl:ps-8">
            <LangMenu lang={lang} />
          </div>
          <div className="ms-auto flex lg:hidden">
            <Bar label={t.bookmarks} icon={marked ? 'bookmark-on' : 'bookmark'} pressed={marked} onClick={() => bookmarks.toggle(slug)} />
            <Bar label={t.textSize} icon="text" onClick={() => setSheet({ kind: 'text' })} />
            <Bar label={t.more} icon="more" onClick={() => setSheet({ kind: 'more' })} />
          </div>
        </div>
        <div className="h-11 lg:hidden" />
        {slug !== 'title-page' && <p dir={dir} className={`absolute inset-x-0 bottom-1.5 m-0 flex justify-center px-6 lg:hidden ${font}`}>
          <span className="flex h-9 max-w-[80vw] min-w-[42vw] items-center justify-center rounded-full border-[1.3px] border-wine bg-card px-5 text-[15px] font-bold text-ink">
            {/* the first page has the chapter's name below, so it carries the book's */}
            <span className={`truncate leading-[2.2] ${lang === 'ml' ? 'text-[13px]' : ''}`}>{page === 0 ? bookTitle : title}</span>
          </span>
        </p>}
      </header>

      {/* wide screens: the way here, the list of chapters, and the card the page lies on */}
      <nav aria-label="Breadcrumb" className="no-print absolute inset-x-(--pad) top-[76px] hidden h-[60px] items-center gap-2 text-[15px] font-bold lg:flex">
        <Link href={`/${lang}`} aria-label={t.home} title={t.home} className="flex min-h-11 items-center text-wine">
          <Icon name="home" size={22} />
        </Link>
        <Icon name="chevron" size={16} className="text-muted rtl:-scale-x-100" />
        <Link href={`/${lang}/contents`} className="flex min-h-11 items-center text-ink hover:text-wine">{t.contents}</Link>
        <Icon name="chevron" size={16} className="text-muted rtl:-scale-x-100" />
        <span aria-current="page" dir={dir} className={`min-w-0 flex-1 truncate text-wine ${font}`}>{title}</span>
        <span dir="ltr" className="shrink-0 font-en text-[13px] font-normal text-muted">{credit}</span>
      </nav>
      <aside className="no-print absolute start-(--pad) end-[calc(100%-var(--card-x)+clamp(16px,1.6vw,28px))] top-(--card-top) bottom-7 hidden flex-col overflow-hidden rounded-[20px] border border-line bg-card shadow-card lg:flex">
        <p className="m-0 flex h-16 shrink-0 items-center gap-3 bg-burgundy px-6 text-[18px] font-black text-cream">
          <Icon name="contents" size={26} />
          {t.contents}
        </p>
        <svg viewBox="0 0 330 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 w-full fill-wine">
          <path d="M0 40C60 20 90 60 150 45C220 28 250 0 330 12V100H0Z" fillOpacity={0.06} />
          <path d="M0 72C70 50 120 84 190 62C250 42 290 40 330 52V100H0Z" fillOpacity={0.1} />
        </svg>
        <ol ref={chapters} className="relative m-0 flex min-h-0 flex-1 list-none flex-col gap-0.5 overflow-y-auto overscroll-contain p-3 [scrollbar-color:var(--color-edge)_transparent] [scrollbar-width:thin]">
          {list.map((c) => {
            const on = c.slug === slug;
            return (
              <li key={c.slug}>
                {/* no prefetch: that would load the whole book */}
                <Link href={`/${lang}/${c.slug}`} prefetch={false} aria-current={on ? 'page' : undefined} onClick={(e) => openChapter(e, c.slug)} className={`flex min-h-11 items-center gap-3.5 rounded-xl px-3 py-1.5 text-[15px] ${on ? 'bg-wine/12 font-bold text-wine' : 'text-ink hover:bg-mist'}`}>
                  <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full border-[1.5px] ${on ? 'border-wine bg-wine' : 'border-muted'}`} />
                  <span dir={c.dir} className={`min-w-0 flex-1 ${c.dir === 'rtl' ? 'leading-[1.9]' : 'leading-[1.35]'} ${c.font}`}>{c.title}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </aside>
      <div aria-hidden="true" className="book-card no-print hidden lg:block" />

      <div
        ref={stage}
        dir={dir}
        className="stage"
        {...dragging}
        onClick={onTap}
      >
        <div ref={leaf} className="leaf">
          <h1 lang={textLang} className={`leaf-title ${title.length > (textLang === 'ml' ? 20 : 26) ? 'long' : ''} ${font}`}>{title}</h1>
          <div ref={flow} lang={textLang} className={`flow ${font}`}>
            {children}
          </div>
        </div>
        <div ref={flap} hidden aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 drop-shadow-[0_0_14px_rgb(43_8_20/0.4)]">
          <div className="absolute inset-0 bg-mist" />
        </div>
      </div>

      {/* wide screens: where a mouse can take hold of the page */}
      <div className="page-edge" {...dragging} />
      <div className="page-edge at-end" {...dragging} />

      {/* wide screens: everything the phone keeps in its bar and behind the three dots */}
      <div dir={dir} className="book-tools no-print">
        <div dir={LANG_INFO[lang].dir} className="flex gap-1.5 rounded-2xl bg-mist/60 p-1.5 text-ink xl:gap-2.5">
          <Bar tile label={t.textSize} icon="text" onClick={() => setSheet({ kind: 'text' })} />
          <Bar tile href={`/${lang}/audio`} label={t.listen} icon="headphones" />
          <Bar tile label={t.bookmarks} icon={marked ? 'bookmark-on' : 'bookmark'} pressed={marked} onClick={() => bookmarks.toggle(slug)} />
          <ShareMenu
            label={t.share}
            items={[
              ['WhatsApp', 'chat', whatsapp],
              [t.email, 'mail', () => { window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(here())}`; }],
              [copied ? t.copied : t.copyLink, copied ? 'check' : 'link', () => copy(here())],
              // the system's own list, where the browser has one
              ...(typeof navigator !== 'undefined' && 'share' in navigator ? [[t.more, 'more', () => share(title)] as ShareItem] : []),
            ]}
          />
          <Bar tile label={t.print} icon="print" onClick={() => window.print()} />
          <Bar tile href={`/${lang}/contact`} label={t.report} icon="flag" />
        </div>
      </div>

      <footer className="reader-foot no-print absolute inset-x-0 bottom-0 px-(--margin) pb-[calc(8px+env(safe-area-inset-bottom))]" dir={dir}>
        <div className="mx-auto flex max-w-xl flex-col lg:h-full lg:max-w-none lg:flex-row lg:items-center lg:gap-6">
          <div className="flex h-[46px] items-center justify-center gap-1.5 lg:contents">
            <Arrow d={-1} label={t.prev} href={page === 0 ? prev : undefined} off={atStart} onTurn={turn} />
            <span className="flex h-7 min-w-12 items-center justify-center rounded-full bg-burgundy px-3 font-en text-[14.5px] font-bold text-cream tabular-nums lg:hidden">{shown}</span>
            <Arrow d={1} label={t.next} href={page === pages - 1 ? next : undefined} off={atEnd} onTurn={turn} />
          </div>
          <div className="flex h-[38px] items-center gap-2 lg:mx-auto lg:max-w-xl lg:flex-1 lg:gap-4">
            {shown !== null && total && (
              <>
                <Slider label={t.page} value={shown} max={total} onSlide={setSlide} onJump={jump} />
                <span dir="ltr" className="min-w-14 text-end font-en text-sm font-bold text-wine tabular-nums">
                  {shown} / {total}
                </span>
              </>
            )}
          </div>
        </div>
        {picked && !sheet && (
          <div role="toolbar" aria-label={t.highlight} dir={LANG_INFO[lang].dir} className="absolute inset-x-3 bottom-[calc(8px+env(safe-area-inset-bottom))] z-40 mx-auto flex h-16 max-w-md items-center justify-between rounded-2xl bg-burgundy px-2.5 text-cream shadow-xl">
            {SWATCH.map((c, i) => (
              <button key={c} type="button" aria-label={`${t.highlight} ${i + 1}`} onPointerDown={(e) => e.preventDefault()} onClick={() => addMark(i)} className="flex size-11 items-center justify-center">
                <span className="size-7 rounded-full" style={{ background: c }} />
              </button>
            ))}
            <span aria-hidden="true" className="h-7 w-px bg-cream/25" />
            {(
              [
                [t.addNote, 'note', () => addMark(2, true)],
                [t.copy, copied ? 'check' : 'copy', () => copy(picked.text)],
                [t.share, 'share', () => share(`“${picked.text}”`)],
              ] as [string, IconName, () => void][]
            ).map(([label, icon, act]) => (
              <button key={label} type="button" aria-label={label} title={label} onPointerDown={(e) => e.preventDefault()} onClick={act} className="flex size-11 items-center justify-center rounded-full hover:bg-cream/10">
                <Icon name={icon} size={21} />
              </button>
            ))}
          </div>
        )}
      </footer>

      {sheet?.kind === 'text' && (
        <Panel title={t.settings} onClose={() => setSheet(null)}>
          <ReadingSettings t={t} onSize={relayout} />
        </Panel>
      )}
      {sheet?.kind === 'more' && (
        <Panel title={title} onClose={() => setSheet(null)}>
          <div className="flex flex-col gap-2.5">
            <LinkRow href={`/${lang}/audio`} icon="headphones" label={t.listen} />
            <ActionRow icon="share" label={t.share} onClick={() => share(title)} />
            <ActionRow icon="chat" label="WhatsApp" onClick={whatsapp} />
            <ActionRow icon={copied ? 'check' : 'link'} label={copied ? t.copied : t.copyLink} onClick={() => copy(here())} />
            <ActionRow icon="print" label={t.print} onClick={() => { setSheet(null); setTimeout(() => window.print(), 50); }} />
            <LinkRow href={`/${lang}/contact`} icon="flag" label={t.report} />
          </div>
          <p className="m-0 mt-5 mb-2 text-[15px] font-bold text-wine">{t.language}</p>
          <div dir="ltr" className="flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <Link key={l} href={`/${l}/${slug}`} lang={l} aria-current={l === lang ? 'true' : undefined} className={`flex min-h-11 items-center rounded-full border px-4 text-[15px] ${LANG_INFO[l].font} ${l === lang ? 'border-wine bg-wine text-on-wine' : 'border-line bg-card text-ink'}`}>
                {LANG_INFO[l].native}
              </Link>
            ))}
          </div>
          <p dir="ltr" className="m-0 mt-5 font-en text-[13px] text-muted">{credit}</p>
        </Panel>
      )}
      {sheet?.kind === 'mark' && (
        <Panel title={sheet.mark.note ? t.addNote : t.highlight} onClose={() => setSheet(null)}>
          <Quote mark={sheet.mark} dir={dir} font={font} />
          {sheet.mark.note && <p dir="auto" className="m-0 mt-4 whitespace-pre-wrap">{sheet.mark.note}</p>}
          <div className="mt-5 flex gap-3">
            <button type="button" className={`${btnSecondary} flex-1`} onClick={() => setSheet({ kind: 'note', mark: sheet.mark })}>
              <Icon name="pen" />
              {sheet.mark.note ? t.edit : t.addNote}
            </button>
            <button type="button" className={`${btnSecondary} flex-1`} onClick={() => { marks.remove(sheet.mark.id); setSheet(null); }}>
              <Icon name="trash" />
              {t.delete}
            </button>
          </div>
        </Panel>
      )}
      {sheet?.kind === 'note' && (
        <Panel title={t.addNote} onClose={() => setSheet(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const note = String(new FormData(e.currentTarget).get('note')).trim();
              if (note) marks.put({ ...sheet.mark, note });
              setSheet(null);
            }}
          >
            <Quote mark={sheet.mark} dir={dir} font={font} />
            <textarea name="note" autoFocus rows={4} dir="auto" aria-label={t.addNote} placeholder={t.noteHint} defaultValue={sheet.mark.note} className="mt-4 w-full rounded-xl border border-edge bg-card p-3.5 text-base text-ink" />
            <div className="mt-3 flex gap-3">
              <button type="button" className={`${btnSecondary} flex-1`} onClick={() => setSheet(null)}>{t.cancel}</button>
              <button type="submit" className={`${btnPrimary} flex-1`}>{t.save}</button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}

/** A white tile on the card of wide screens. */
const TILE = 'flex size-10 items-center justify-center rounded-xl bg-card shadow-card hover:text-wine xl:size-11';

function Bar({ icon, label, pressed, onClick, href, flip, tile }: { icon: IconName; label: string; pressed?: boolean; onClick?: () => void; href?: string; flip?: boolean; tile?: boolean }) {
  const look = tile ? `${TILE} ${pressed ? 'text-wine' : ''}` : `flex size-11 items-center justify-center rounded-full hover:bg-cream/10 ${pressed ? 'text-gold' : ''}`;
  const pic = <Icon name={icon} size={24} className={flip ? '-scale-x-100 rtl:scale-x-100' : ''} />;
  return href ? (
    <Link href={href} aria-label={label} title={label} className={look}>
      {pic}
    </Link>
  ) : (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={onClick} className={look}>
      {pic}
    </button>
  );
}

type ShareItem = [label: string, icon: IconName, act: () => void];

/** Our own list under the button: Safari opens the system's one wherever the mouse happens to be. */
function ShareMenu({ label, items }: { label: string; items: ShareItem[] }) {
  const { box, open, setOpen } = useDropdown();
  return (
    <div ref={box} className="relative">
      <button type="button" aria-label={label} title={label} aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} className={`${TILE} ${open ? 'text-wine' : ''}`}>
        <Icon name="share" size={24} />
      </button>
      {open && (
        <ul className="sheet absolute end-0 top-full mt-3 min-w-52 p-1.5">
          {items.map(([name, icon, act]) => (
            <li key={icon}>
              <button type="button" onClick={() => { act(); if (icon !== 'link') setOpen(false); }} className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-start text-base text-ink hover:bg-mist">
                <Icon name={icon} size={21} className="shrink-0 text-rust" />
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Slider through the book. The page opens when the thumb is let go, as it may lie in another chapter. */
function Slider({ label, value, max, onSlide, onJump }: { label: string; value: number; max: number; onSlide: (n: number) => void; onJump: (n: number) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // React's onChange is the browser's `input`; its `change` comes once, at the end
    const el = ref.current!;
    const done = () => onJump(Number(el.value));
    el.addEventListener('change', done);
    return () => el.removeEventListener('change', done);
  }, [onJump]);
  return (
    <input
      ref={ref}
      type="range"
      className="slider min-w-0 flex-1"
      aria-label={label}
      min={1}
      max={Math.max(2, max)}
      value={value}
      style={{ '--at': `${((value - 1) / Math.max(1, max - 1)) * 100}%` } as React.CSSProperties}
      onChange={(e) => onSlide(Number(e.target.value))}
    />
  );
}

/** Turns a page. At either end of the chapter it is a real link, so the next chapter is fetched ahead. */
function Arrow({ d, label, href, off, onTurn }: { d: 1 | -1; label: string; href?: string; off: boolean; onTurn: (d: 1 | -1) => void }) {
  const wide = d > 0 ? 'lg:order-1 lg:flex-row-reverse lg:bg-wine lg:text-on-wine lg:hover:bg-wine/90' : 'lg:border lg:border-wine/50 lg:text-wine';
  const look = `flex size-11 items-center justify-center gap-2 rounded-full text-rust lg:h-12 lg:w-auto lg:min-w-36 lg:px-5 lg:text-[15px] lg:font-bold lg:whitespace-nowrap xl:min-w-52 ${wide} ${off ? 'opacity-30' : 'hover:bg-mist'}`;
  const pic = (
    <>
      <Icon name="chevron" size={28} className={`lg:size-[18px] ${d > 0 ? 'rtl:-scale-x-100' : '-scale-x-100 rtl:scale-x-100'}`} />
      <span className="hidden lg:inline">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} prefetch aria-label={label} className={look} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onTurn(d); }}>
      {pic}
    </Link>
  ) : (
    <button type="button" aria-label={label} disabled={off} onClick={() => onTurn(d)} className={look}>
      {pic}
    </button>
  );
}

function ActionRow({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={row}>
      <Icon name={icon} size={24} className="shrink-0 text-rust" />
      {label}
    </button>
  );
}

function Quote({ mark, dir, font }: { mark: Mark; dir: 'ltr' | 'rtl'; font: string }) {
  return (
    <blockquote dir={dir} className={`m-0 line-clamp-4 border-s-4 ps-3 text-[15px] leading-relaxed text-muted ${font}`} style={{ borderColor: SWATCH[mark.color] }}>
      {mark.text}
    </blockquote>
  );
}
