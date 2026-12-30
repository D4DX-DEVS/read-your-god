'use client';

import { useBookPages } from '@/lib/book-pages';

/** The page a chapter starts on, on this screen. Empty until the book has been counted. */
export function PageNumber({ slug, label }: { slug: string; label?: string }) {
  const n = useBookPages()?.starts[slug];
  return n ? <>{label} {n}</> : null;
}
