'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Art, Icon } from './icons';
import type { ChapterView } from '@/lib/content';

export type SearchItem = ChapterView & { href: string; refs: string[]; terms: string[] };

/** Search box plus results: the ?q= query matched against chapter titles (`terms`) or Quran references like 2:256 (`refs`). */
export function SearchResults({ lang, items, hint, label }: { lang: string; items: SearchItem[]; hint: string; label: string }) {
  const router = useRouter();
  const q = (useSearchParams().get('q') ?? '').trim();
  const needle = q.toLowerCase();
  const ref = needle.match(/^\d+:\d+/)?.[0];
  const results = !needle
    ? []
    : items.filter((c) => (ref ? c.refs.includes(ref) : c.terms.some((t) => t.toLowerCase().includes(needle)))).slice(0, 8);

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="flex min-h-14 items-center gap-3 rounded-2xl border border-edge bg-paper px-5 focus-within:border-plum focus-within:ring-4 focus-within:ring-plum/10">
          <Icon name="search" size={20} className="text-muted" />
          <input
            type="search"
            aria-label={label}
            placeholder={label}
            defaultValue={q}
            onChange={(e) => {
              const v = e.target.value.trim();
              router.replace(v ? `/${lang}/search?q=${encodeURIComponent(v)}` : `/${lang}/search`);
            }}
            className="min-w-0 flex-1 bg-transparent text-lg text-ink outline-0 placeholder:text-muted"
          />
        </label>
      </form>

      {results.length > 0 ? (
        <ul className="m-0 list-none border-t border-line p-0">
          {results.map((r) => (
            <li key={r.slug}>
              <Link href={r.href} className={`group flex items-center gap-5 border-b border-line py-4 text-start ${r.font}`}>
                <span className="block h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-mist">
                  <Art id={r.art} />
                </span>
                <span dir={r.dir} className="flex-1 text-lg font-medium text-ink group-hover:text-plum">
                  {r.title}
                </span>
                <Icon name="arrow" size={18} className="text-muted rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 rounded-2xl bg-mist p-8 text-center text-[17px] leading-relaxed text-muted">{hint}</p>
      )}
    </div>
  );
}
