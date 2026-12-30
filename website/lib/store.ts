import { useMemo, useSyncExternalStore } from 'react';
import { FONT_SIZES, KEYS } from './head-script';

type Key = keyof typeof KEYS;

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

function raw(key: Key): string | null {
  try {
    return localStorage.getItem(KEYS[key]);
  } catch {
    return null;
  }
}

function parse<T>(text: string | null, fallback: T): T {
  try {
    return text === null ? fallback : (JSON.parse(text) as T);
  } catch {
    return fallback;
  }
}

export const load = <T>(key: Key, fallback: T) => parse(raw(key), fallback);

export function store(key: Key, value: unknown) {
  try {
    localStorage.setItem(KEYS[key], JSON.stringify(value));
  } catch {} // private mode or full: the page still works, it just forgets
  listeners.forEach((l) => l());
}

/** A stored value that re-renders on change. The server and the first paint see null. */
function useStored<T>(key: Key): T | null {
  const text = useSyncExternalStore(subscribe, () => raw(key), () => null);
  return useMemo(() => parse<T | null>(text, null), [text]);
}

// ---- bookmarks ----
export function useBookmarks() {
  const saved = useStored<string[]>('bookmarks');
  const list = Array.isArray(saved) ? saved : [];
  return { list, toggle: (slug: string) => store('bookmarks', list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list]) };
}

// ---- highlights and notes ----
/** Characters `start`–`end` of block `block`. `text` is kept so a mark is only drawn where it still fits. */
export type Mark = { id: string; slug: string; lang: string; block: number; start: number; end: number; text: string; color: number; note?: string };

export const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function useMarks() {
  const saved = useStored<Mark[]>('marks');
  const list = useMemo(() => (Array.isArray(saved) ? saved : []), [saved]);
  return {
    list,
    put: (m: Mark) => store('marks', [m, ...load<Mark[]>('marks', []).filter((x) => x.id !== m.id)]),
    remove: (id: string) => store('marks', load<Mark[]>('marks', []).filter((x) => x.id !== id)),
  };
}

// ---- last place read ----
export type Place = { slug: string; block: number; part: number };
export const usePlace = () => useStored<Place>('place');

// ---- reading settings ----
const DEFAULT_SIZE = 2;
export const THEMES = ['light', 'sepia', 'night'] as const;
export type Theme = (typeof THEMES)[number];

export function useReading() {
  const size = useStored<number>('size');
  const theme = useStored<Theme>('theme');
  const step = size !== null && FONT_SIZES[size] ? size : DEFAULT_SIZE;
  return {
    step,
    setStep: (n: number) => {
      const next = Math.min(FONT_SIZES.length - 1, Math.max(0, n));
      document.documentElement.style.setProperty('--fs', `${FONT_SIZES[next]}px`);
      store('size', next);
    },
    theme: theme ?? 'light',
    setTheme: (t: Theme) => {
      document.documentElement.dataset.theme = t;
      store('theme', t);
    },
  };
}

// ---- languages saved for offline reading ----
export const useOffline = () => useStored<string[]>('offline') ?? [];
