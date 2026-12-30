'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ChapterText, type Words } from './blocks';
import { loadBook, pagesOf, publish, savedCounts, type BookChapterText, type Counts } from '@/lib/book-pages';
import { pageOf } from '@/lib/routes';
import { useReading } from '@/lib/store';

const SHOWS_NUMBERS = ['contents', 'library', 'questions', 'quran'];

/**
 * Numbers the pages of the whole book: sets every chapter once in an invisible reader page of the same size
 * and counts its pages. Page numbers therefore follow the screen and the text size.
 */
export function CountPages({ lang }: { lang: string }) {
  const { seg, isChapter } = pageOf(usePathname());
  const needed = isChapter || SHOWS_NUMBERS.includes(seg);
  const { step } = useReading();
  const leaf = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState('');
  const [item, setItem] = useState<{ c: BookChapterText; words: Words } | null>(null);

  useEffect(() => {
    if (!needed) return;
    const watch = new ResizeObserver(([e]) => setSize(`${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`));
    watch.observe(leaf.current!);
    return () => watch.disconnect();
  }, [needed]);

  useEffect(() => {
    if (!needed || !size) return;
    const key = `${lang}:${size}:${step}`;
    const saved = savedCounts(key);
    publish(key, saved);
    if (saved) return;
    let alive = true;
    const pause = () => new Promise((r) => setTimeout(r));
    const run = async () => {
      const { chapters, words } = await loadBook(lang);
      const count = async (c: BookChapterText) => {
        flushSync(() => setItem({ c, words: words[c.lang] }));
        const n = pagesOf(flow.current!, leaf.current!);
        if (document.fonts.status !== 'loading') return n;
        await document.fonts.ready; // this chapter was the first to need a font
        return alive ? pagesOf(flow.current!, leaf.current!) : n;
      };
      const counts: Counts = [];
      let t = performance.now();
      for (const c of chapters) {
        if (!alive) return;
        counts.push([c.slug, await count(c)]);
        if (performance.now() - t > 12) {
          await pause(); // let taps and turns through
          t = performance.now();
        }
      }
      if (!alive) return;
      publish(key, counts);
      setItem(null);
    };
    const start = setTimeout(() => run().catch(() => alive && publish(key, false)), 60);
    return () => {
      alive = false;
      clearTimeout(start);
    };
  }, [needed, lang, size, step]);

  if (!needed) return null;
  return (
    <div aria-hidden="true" inert className="reader no-print pointer-events-none invisible fixed! inset-x-0 top-0 -z-10 contain-strict">
      <div className="stage" dir={item?.c.dir}>
        <div ref={leaf} className="leaf">
          <div ref={flow} lang={item?.c.lang} className={`flow ${item?.c.font ?? ''}`}>
            {item && <ChapterText key={item.c.slug} c={item.c} words={item.words} uiLang={lang} blocks={item.c.blocks ?? []} hidden />}
          </div>
        </div>
      </div>
    </div>
  );
}
