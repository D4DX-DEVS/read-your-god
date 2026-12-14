'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Art } from './icons';
import type { ChapterView } from '@/lib/content';

export type SearchItem = ChapterView & { href: string; refs: string[]; terms: string[] };

/** Matches the ?q= query against chapter titles (`terms`) or Quran references like 2:256 (`refs`). */
export function SearchResults({ items, hint }: { items: SearchItem[]; hint: string }) {
  const q = (useSearchParams().get('q') ?? '').trim();
  const needle = q.toLowerCase();
  const ref = needle.match(/^\d+:\d+/)?.[0];
  const results = !needle
    ? []
    : items
        .filter((c) => (ref ? c.refs.includes(ref) : c.terms.some((t) => t.toLowerCase().includes(needle))))
        .slice(0, 8);

  return (
    <div className="flex max-w-[860px] flex-col gap-3.5">
      {q && (
        <div dir="ltr" className="text-[15px] text-muted">
          “{q}”
        </div>
      )}
      {results.map((r) => (
        <Link key={r.slug} href={r.href} className={`lift flex items-center gap-4 rounded-2xl border border-line bg-white px-5 py-4 text-start text-ink ${r.font}`}>
          <span className="h-12 w-16 flex-none overflow-hidden rounded-[10px]">
            <Art id={r.art} />
          </span>
          <span className="flex flex-col gap-1">
            <span dir={r.dir} className="text-lg font-bold">
              {r.title}
            </span>
            <span dir="ltr" className="text-sm text-muted">
              … <mark className="bg-peach px-[3px] text-brown">{q}</mark> …
            </span>
          </span>
        </Link>
      ))}
      {results.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line p-10 text-center text-base leading-[1.8] text-muted">{hint}</div>
      )}
    </div>
  );
}
