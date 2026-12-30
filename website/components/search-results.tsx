'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Chevron } from './cards';
import { Icon } from './icons';
import { Artwork, PageHead, SectionHead } from './page-shell';
import { loadBook } from '@/lib/book-pages';
import type { Block, ChapterView } from '@/lib/content';

type Item = ChapterView & { refs: string[]; titleEn: string };
type Hit = { c: Item; block?: number; before?: string; match?: string; after?: string };
type Labels = Record<'search' | 'searchBook' | 'searchHint' | 'quickSearch' | 'noResults' | 'tryAnother' | 'delete', string>;

const MAX = 40;
/** A block as one searchable string. The reference is not part of the passage's own text. */
const flat = (b: Block) => ('ref' in b ? `${b.translation} (${b.ref})` : b.text);

/** Chapters whose title matches first, then the first matching passage of every other chapter. */
function find(q: string, items: Item[], text: Record<string, string[]> | null): Hit[] {
  const needle = q.toLowerCase();
  // 2:25 must not find 2:256, and 2:256 should find "2:255-257" only through the chapter's own references
  const ref = /^\d+:\d+([-–]\d+)?$/.test(needle) ? new RegExp(`(?<![\\d:])${needle.replace(/[-–]/, '[-–]')}(?!\\d)`) : null;
  const titles: Hit[] = [];
  const passages: Hit[] = [];
  for (const c of items) {
    if (!ref && (c.title.toLowerCase().includes(needle) || c.titleEn.toLowerCase().includes(needle))) titles.push({ c });
    if (titles.at(-1)?.c === c) continue;
    const blocks = text?.[c.slug] ?? [];
    for (let i = 0; i < blocks.length; i++) {
      const at = ref ? blocks[i].search(ref) : blocks[i].toLowerCase().indexOf(needle);
      if (at < 0) continue;
      const from = Math.max(0, at - 50);
      passages.push({
        c,
        block: i,
        before: (from ? '…' : '') + blocks[i].slice(from, at),
        match: blocks[i].slice(at, at + needle.length),
        after: blocks[i].slice(at + needle.length, at + needle.length + 90) + '…',
      });
      break;
    }
    if (ref && passages.at(-1)?.c !== c && c.refs.includes(needle.split(/[-–]/)[0])) titles.push({ c });
  }
  return [...titles, ...passages].slice(0, MAX);
}

/** Search box over the page's wave, quick searches, and results from the whole book as you type. */
export function SearchResults({ lang, items, chips, t }: { lang: string; items: Item[]; chips: string[]; t: Labels }) {
  const q = (useSearchParams().get('q') ?? '').trim();
  const [typed, setTyped] = useState(q);
  const [text, setText] = useState<Record<string, string[]> | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    loadBook(lang).then(
      (book) => alive && setText(Object.fromEntries(book.chapters.map((c) => [c.slug, (c.blocks ?? []).map(flat)]))),
      () => alive && setText({}), // titles are still searched
    );
    return () => {
      alive = false;
    };
  }, [lang]);

  const needle = typed.trim();
  const hits = useMemo(() => (needle ? find(needle, items, text) : []), [needle, items, text]);
  const search = (v: string) => {
    setTyped(v);
    const url = v.trim() ? `/${lang}/search?q=${encodeURIComponent(v.trim())}` : `/${lang}/search`;
    window.history.replaceState(null, '', url); // the address can be shared; nothing to fetch
  };

  const field = (
    <form role="search" onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }}>
      <label className="sheet flex h-13 items-center gap-3 rounded-full! ps-5 pe-2 focus-within:border-wine">
        <Icon name="search" size={26} className="text-wine" />
        <input
          ref={input}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label={t.searchBook}
          placeholder={t.searchBook}
          value={typed}
          onChange={(e) => search(e.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink focus-visible:outline-none! placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {typed && (
          <button type="button" aria-label={t.delete} onClick={() => { search(''); input.current?.focus(); }} className="flex size-11 items-center justify-center rounded-full text-muted">
            <Icon name="close" size={18} />
          </button>
        )}
      </label>
    </form>
  );

  return (
    <>
      <PageHead title={t.search} art="books-search" extra={field} />
      <div className="wrap flex-1 pb-10">
        <div className="mx-auto max-w-2xl">
          {!needle ? (
            <>
              <p className="m-0 mt-2.5 text-center text-sm leading-relaxed text-ink">{t.searchHint}</p>
              <section className="mt-3.5">
                <SectionHead title={t.quickSearch} icon="bolt" iconClass="text-[#f0a02e]" />
                <div className="flex flex-wrap gap-2.5">
                  {chips.map((c) => (
                    <button key={c} type="button" dir={/^\d/.test(c) ? 'ltr' : undefined} onClick={() => search(c)} className="min-h-11 rounded-full bg-blush px-4.5 text-[15px] font-bold text-ink hover:bg-wine hover:text-on-wine">
                      {c}
                    </button>
                  ))}
                </div>
              </section>
              <Artwork name="books" className="mx-auto mt-[max(40px,14svh)] h-auto w-[210px]" />
            </>
          ) : hits.length ? (
            <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0" aria-busy={!text}>
              {hits.map((h) => (
                <li key={h.c.slug + (h.block ?? '')}>
                  <Link href={`/${lang}/${h.c.slug}${h.block === undefined ? '' : `#b${h.block}`}`} dir={h.c.dir} className={`sheet flex min-h-14 items-center gap-3 px-4 py-3 text-ink hover:border-edge ${h.c.font}`}>
                    <span className="min-w-0 flex-1">
                      <span className="title-face block text-base font-bold">{h.c.title}</span>
                      {h.match && (
                        <span className="mt-1 line-clamp-3 text-[15px] leading-relaxed text-muted">
                          {h.before}
                          <mark className="rounded bg-gold/60 text-ink">{h.match}</mark>
                          {h.after}
                        </span>
                      )}
                    </span>
                    <Chevron />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            text && (
              <div role="status" className="mt-12 text-center">
                <p className="m-0 text-lg font-bold">{t.noResults}</p>
                <p className="m-0 mt-1 text-muted">{t.tryAnother}</p>
              </div>
            )
          )}
        </div>
      </div>
    </>
  );
}
