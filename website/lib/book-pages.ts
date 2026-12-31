import { useSyncExternalStore } from 'react';
import type { Block } from './content';
import type { Words } from '@/components/blocks';

/** One chapter as /[lang]/book.json gives it. `lang` is the language of the text; `blocks` is null when there is none. */
export type BookChapterText = { slug: string; title: string; dir: 'ltr' | 'rtl'; font: string; lang: string; note: string; blocks: Block[] | null };
export type BookText = { chapters: BookChapterText[]; words: Record<string, Words> };

/** The server is sometimes too busy to answer: tries again after these pauses. */
const PAUSES = [1000, 3000, 8000];
async function fetchBook(lang: string): Promise<BookText> {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(`/${lang}/book.json`);
      if (!r.ok) throw new Error(String(r.status));
      return await r.json();
    } catch (error) {
      if (i === PAUSES.length || !navigator.onLine) throw error;
      await new Promise((done) => setTimeout(done, PAUSES[i]));
    }
  }
}

const texts = new Map<string, Promise<BookText>>();
/** The whole book in one language, fetched once per visit. */
export function loadBook(lang: string): Promise<BookText> {
  let p = texts.get(lang);
  if (!p) {
    p = fetchBook(lang);
    p.catch(() => texts.delete(lang)); // try again next time
    texts.set(lang, p);
  }
  return p;
}

// ---- how many pages each chapter takes on this screen, at this text size ----

export type Counts = [slug: string, pages: number][];
export type BookPages = { counts: Counts; starts: Record<string, number>; total: number };

/** null: not counted yet; false: could not be counted (offline and not saved). */
let now: BookPages | null | false = null;
let nowKey = '';
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l));
const slot = (key: string) => `ryg-pages:${key}`;

export function publish(key: string, counts: Counts | null | false) {
  nowKey = key;
  if (counts) {
    const starts: Record<string, number> = {};
    let n = 1;
    for (const [slug, pages] of counts) {
      starts[slug] = n;
      n += pages;
    }
    now = { counts, starts, total: n - 1 };
    try {
      sessionStorage.setItem(slot(key), JSON.stringify(counts));
    } catch {} // only saves counting again
  } else now = counts;
  listeners.forEach((l) => l());
}

export function savedCounts(key: string): Counts | null {
  try {
    return JSON.parse(sessionStorage.getItem(slot(key)) ?? 'null');
  } catch {
    return null;
  }
}

/** The open chapter knows its own length for certain. */
export function correct(slug: string, pages: number) {
  if (!now || now.counts.find(([s]) => s === slug)?.[1] === pages) return;
  publish(nowKey, now.counts.map(([s, n]) => [s, s === slug ? pages : n]));
}

/** Chapter and page within it for a page of the whole book. */
export function locate({ counts }: BookPages, n: number): { slug: string; page: number } {
  let left = n - 1;
  for (const [slug, pages] of counts) {
    if (left < pages) return { slug, page: left };
    left -= pages;
  }
  const [slug, pages] = counts[counts.length - 1];
  return { slug, page: pages - 1 };
}

const useRaw = () => useSyncExternalStore(subscribe, () => now, () => null);
export const useBookPages = () => useRaw() || null;
export const useCountFailed = () => useRaw() === false;

/**
 * Title page, Dedication and closing verse are one page each: their type shrinks until the text fits.
 * Where that would make it too small to read, they run on over plain pages instead. True if it is one page.
 */
function fitPlate(flow: HTMLElement) {
  const el = flow.querySelector<HTMLElement>('.plate-in');
  if (!el) return false;
  const plate = el.parentElement!;
  plate.classList.remove('runs-on');
  // measured against the inside of the frame, which is the padding
  const fits = () => el.lastElementChild!.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(el).paddingBottom) + 1;
  const least = 13 / parseFloat(getComputedStyle(flow).fontSize);
  let k = 1;
  do {
    el.style.setProperty('--k', String(k));
    if (fits()) return true;
    k -= 0.03;
  } while (k >= least);
  el.style.setProperty('--k', '1');
  plate.classList.add('runs-on');
  return false;
}

/** Pages the text in `flow` fills. */
export function pagesOf(flow: HTMLElement, leaf: HTMLElement) {
  if (fitPlate(flow)) return 1; // its frame may reach past the page, which is no second one
  const gap = parseFloat(getComputedStyle(flow).columnGap);
  return Math.max(1, Math.ceil((flow.scrollWidth + gap) / leaf.getBoundingClientRect().width - 0.02));
}

/** A page picked on the slider in a chapter that still has to open. */
let wanted: { slug: string; page: number } | null = null;
export const wantPage = (w: { slug: string; page: number }) => {
  wanted = w;
};
export function takeWanted(slug: string) {
  const w = wanted;
  if (w?.slug !== slug) return null;
  wanted = null;
  return w.page;
}
