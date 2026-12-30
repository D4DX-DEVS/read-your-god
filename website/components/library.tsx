'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon, type IconName } from './icons';
import { PageHead } from './page-shell';
import { PageNumber } from './page-number';
import type { ChapterView } from '@/lib/content';
import { LANG_INFO, hasLang } from '@/lib/langs';
import { load, store, useBookmarks, useMarks, type Mark } from '@/lib/store';

const TABS = ['bookmarks', 'highlights', 'notes'] as const;
type Tab = (typeof TABS)[number];
const TAB_ICON: Record<Tab, IconName> = { bookmarks: 'bookmark-on', highlights: 'marker', notes: 'note' };
const SWATCH = ['#f6d860', '#9ed9a8', '#9cc8f0', '#f0a9c0'];

type Labels = Record<Tab | 'library' | 'emptyLib' | 'emptyBm' | 'emptyHl' | 'emptyNt' | 'page' | 'delete' | 'removed' | 'undo', string>;

/** Bookmarks, highlights and notes kept on this device. */
export function Library({ lang, chapters, t }: { lang: string; chapters: ChapterView[]; t: Labels }) {
  const asked = useSearchParams().get('tab') as Tab | null;
  const tab: Tab = asked && TABS.includes(asked) ? asked : 'bookmarks';
  const bookmarks = useBookmarks();
  const marks = useMarks();
  /** Puts back what was just removed. */
  const [undo, setUndo] = useState<{ run: () => void } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 5000);
    return () => clearTimeout(timer);
  }, [undo]);

  const by = new Map(chapters.map((c) => [c.slug, c]));
  const saved = bookmarks.list.map((s) => by.get(s)).filter((c): c is ChapterView => !!c);
  const lists: Record<Tab, number> = {
    bookmarks: saved.length,
    highlights: marks.list.filter((m) => !m.note).length,
    notes: marks.list.filter((m) => m.note).length,
  };
  const removing = (key: 'bookmarks' | 'marks', act: () => void) => {
    const before = load<unknown>(key, []);
    act();
    setUndo({ run: () => store(key, before) });
  };
  const row = 'sheet flex items-stretch overflow-hidden text-ink';
  const bin = (act: () => void) => (
    <button type="button" aria-label={t.delete} title={t.delete} onClick={act} className="flex w-13 shrink-0 items-center justify-center text-muted hover:text-wine">
      <Icon name="trash" size={19} />
    </button>
  );
  const mark = (m: Mark) => {
    const c = by.get(m.slug);
    const info = LANG_INFO[hasLang(m.lang) ? m.lang : 'en'];
    // the mark is in the text of the language it was made in
    return (
      <li key={m.id} className={row}>
        <Link href={`/${m.lang}/${m.slug}#b${m.block}`} className="flex min-w-0 flex-1 gap-3.5 py-3.5 ps-4">
          <span aria-hidden="true" className="w-1 shrink-0 rounded-full" style={{ background: SWATCH[m.color] }} />
          <span className="min-w-0 flex-1">
            {m.note && <span dir="auto" className="mb-1.5 block text-base font-bold whitespace-pre-wrap">{m.note}</span>}
            <span dir={info.dir} lang={m.lang} className={`line-clamp-3 text-[15px] leading-relaxed ${m.note ? 'text-muted' : ''} ${info.font}`}>
              {m.text}
            </span>
            <span className="mt-1.5 block text-sm text-rust">{c?.title}</span>
          </span>
        </Link>
        {bin(() => removing('marks', () => marks.remove(m.id)))}
      </li>
    );
  };

  const tabs = (
    <nav aria-label={t[tab]} className="sheet flex overflow-hidden rounded-[18px]!">
      {TABS.map((x) => (
        <Link key={x} href={`/${lang}/library?tab=${x}`} replace scroll={false} aria-current={tab === x ? 'page' : undefined} className={`flex min-h-[62px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 leading-tight font-bold ${lang === 'ml' ? 'text-[11px] min-[400px]:text-[12.5px]' : 'text-sm'} ${tab === x ? 'rounded-2xl bg-burgundy text-cream' : 'text-ink'}`}>
          <Icon name={TAB_ICON[x]} size={22} className={tab === x ? '' : 'text-wine'} />
          <span className="max-w-full truncate">
            {t[x]} {lists[x] > 0 && <span className="font-en">{lists[x]}</span>}
          </span>
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      <PageHead title={t.library} art="books" extra={tabs} />
      <div className="wrap flex-1 pb-10">
        <div className="mx-auto max-w-2xl">
          <ul className="m-0 mt-3.5 flex list-none flex-col gap-2.5 p-0">
            {tab === 'bookmarks' &&
              saved.map((c) => (
                <li key={c.slug} className={row}>
                  <Link href={`/${lang}/${c.slug}`} className="flex min-h-16 min-w-0 flex-1 items-center gap-4 ps-4">
                    <Icon name="bookmark-on" size={28} className="shrink-0 text-wine" />
                    <span className="min-w-0">
                      <span dir={c.dir} className={`title-face block text-base leading-snug font-bold ${c.font}`}>{c.title}</span>
                      <span className="block text-[13px] leading-[1.4] text-muted [html[lang=ur]_&]:leading-[2]"><PageNumber slug={c.slug} label={t.page} /></span>
                    </span>
                  </Link>
                  {bin(() => removing('bookmarks', () => bookmarks.toggle(c.slug)))}
                </li>
              ))}
            {tab === 'highlights' && marks.list.filter((m) => !m.note).map(mark)}
            {tab === 'notes' && marks.list.filter((m) => m.note).map(mark)}
          </ul>

          {lists[tab] === 0 && (
            <div className="flex min-h-[45svh] flex-col items-center justify-center gap-2.5 px-8 text-center">
              <Icon name={{ bookmarks: 'saved' as const, highlights: 'marker' as const, notes: 'note-on' as const }[tab]} size={32} className="text-muted" />
              <p className="m-0 text-xl font-bold">{t.emptyLib}</p>
              <p className="m-0 text-[15px] leading-relaxed text-muted">{{ bookmarks: t.emptyBm, highlights: t.emptyHl, notes: t.emptyNt }[tab]}</p>
            </div>
          )}
        </div>
        {undo && (
          <div role="status" className="fixed inset-x-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-sm items-center justify-between rounded-xl bg-ink ps-4 text-paper shadow-xl lg:bottom-6">
            {t.removed}
            <button type="button" className="min-h-12 px-4 font-bold" onClick={() => { undo.run(); setUndo(null); }}>
              {t.undo}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
