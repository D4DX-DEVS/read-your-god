import Link from 'next/link';
import { Fragment } from 'react';
import { BookFrame, PageHead } from '@/components/book-frame';
import { ChapterRow } from '@/components/cards';
import { Icon } from '@/components/icons';
import { getBook } from '@/lib/book';
import { PART_LABEL, chapterHref } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('contents');

const SPINE_COLORS = [
  ['#4A2F47', '#FBF6F4'],
  ['#D9A58F', '#2A1C2A'],
  ['#6B3F5E', '#E8DAD6'],
  ['#E3B7A3', '#2A1C2A'],
  ['#8F4F3C', '#FBF6F4'],
  ['#6B3F5E', '#FBF6F4'],
];
const SPINE_HEIGHTS = [250, 280, 230, 300, 260, 290, 240, 270, 310, 250, 285, 235, 295, 265];

export default async function ContentsPage({ params }: PageProps<'/[lang]/contents'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, mainChapters, viewChapter } = await getBook();
  const others = chapters.filter((c) => c.part !== 'main');

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.contents} icon="book" art="c" />
      <section className="flex flex-col gap-5">
        <h2 className="text-[13px] font-bold tracking-[1.5px] text-rust">{s.partMain}</h2>
        {/* Bookshelf: one spine per main chapter */}
        <div className="flex flex-wrap items-end gap-2 rounded-t-xl border-b-[14px] border-[#8B5E34] bg-[#EFE6D2] px-6 pt-[34px] shadow-[inset_0_-10px_0_#6B4524]">
          {mainChapters.map((ch, k) => {
            const c = viewChapter(ch, lang);
            const h = SPINE_HEIGHTS[k % SPINE_HEIGHTS.length];
            const [bg, fg] = SPINE_COLORS[k % SPINE_COLORS.length];
            return (
              <Link
                key={c.slug}
                href={chapterHref(lang, c.slug)}
                aria-label={c.title}
                title={c.title}
                className="spine flex w-[58px] flex-col items-center justify-between overflow-hidden rounded-t-[3px] py-3 shadow-[inset_-5px_0_0_rgba(0,0,0,0.16),inset_3px_0_0_rgba(255,255,255,0.14)]"
                style={{ height: h, background: bg, color: fg }}
              >
                <span dir="ltr" className="font-en text-[13px] font-bold">
                  {c.num}
                </span>
                <span
                  dir="ltr"
                  className={`overflow-hidden text-sm leading-[1.2] font-bold [writing-mode:vertical-rl] ${c.font}`}
                  style={{ maxHeight: h - 96 }}
                >
                  {c.title}
                </span>
                <Icon name="star" size={18} />
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
        {others.map((ch, i) => {
          const newPart = i === 0 || others[i - 1].part !== ch.part;
          return (
            <Fragment key={ch.slug}>
              {newPart && (
                <h2 className="col-span-full mt-[18px] text-[13px] font-bold tracking-[1.5px] text-rust">{s[PART_LABEL[ch.part]]}</h2>
              )}
              <ChapterRow c={viewChapter(ch, lang)} href={chapterHref(lang, ch.slug)} badge />
            </Fragment>
          );
        })}
      </div>
    </BookFrame>
  );
}
