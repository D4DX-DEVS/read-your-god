import { CardList, ChapterRow } from '@/components/cards';
import { Page, PageHead } from '@/components/page-shell';
import { getBook } from '@/lib/book';
import { chapterHref } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('quran');

export default async function QuranPage({ params }: PageProps<'/[lang]/quran'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter } = await getBook();

  return (
    <>
      <PageHead title={s.quran} />
      <Page>
        <CardList className="lg:grid lg:grid-cols-2 lg:gap-3">
          {chapters
            .filter((c) => c.part === 'quranSunnah')
            .map((ch) => (
              <li key={ch.slug}>
                <ChapterRow c={viewChapter(ch, lang)} href={chapterHref(lang, ch.slug)} />
              </li>
            ))}
        </CardList>
      </Page>
    </>
  );
}
