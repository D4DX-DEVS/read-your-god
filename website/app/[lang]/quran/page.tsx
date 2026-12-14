import Link from 'next/link';
import { BookFrame, PageHead } from '@/components/book-frame';
import { ChapterCard, VerseOfDay } from '@/components/cards';
import { Icon } from '@/components/icons';
import { getBook } from '@/lib/book';
import { chapterHref, site } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('quran');

export default async function QuranPage({ params }: PageProps<'/[lang]/quran'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter } = await getBook();

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.quran} icon="quran" art="d" />
      <div className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[22px] bg-night p-9 text-blush">
          <div className="flex-[1_1_320px]">
            <VerseOfDay dark label={s.votd} arabic={site.verseOfDay.arabic} refText={`${site.verseOfDay.ref} · ${s.verseNote}`} />
          </div>
          <Link
            href={`/${lang}/search?q=2:256`}
            className="flex min-h-[52px] items-center gap-2.5 rounded-[26px] border-2 border-rose px-[22px] font-bold text-blush"
          >
            <Icon name="search" size={20} />
            2:256
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-[22px]">
          {chapters
            .filter((c) => c.part === 'quranSunnah')
            .map((ch) => (
              <ChapterCard key={ch.slug} c={viewChapter(ch, lang)} href={chapterHref(lang, ch.slug)} artHeight="h-[130px]" />
            ))}
        </div>
      </div>
    </BookFrame>
  );
}
