import { useSyncExternalStore } from 'react';

// Bookmarked chapter slugs, kept in localStorage.
const KEY = 'ryg-bookmarks';
const listeners = new Set<() => void>();

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

function parse(raw: string): string[] {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useBookmark(slug: string) {
  const list = parse(useSyncExternalStore(subscribe, read, () => '[]'));
  const marked = list.includes(slug);
  const toggle = () => {
    const next = marked ? list.filter((s) => s !== slug) : [...list, slug];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  };
  return [marked, toggle] as const;
}
