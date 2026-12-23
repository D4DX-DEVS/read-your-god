import Link from 'next/link';
import { ChapterTile } from '@/components/cards';
import { Icon } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { btnSecondary } from '@/components/ui';
import { getBook } from '@/lib/book';
import { chapterHref } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('quran');

export default async function QuranPage({ params }: PageProps<'/[lang]/quran'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter } = await getBook();

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.quran} />
      <div className="flex flex-col gap-16">
        <div className="flex flex-col items-start gap-4">
          <p className="m-0 text-[17px] leading-relaxed text-muted">{s.searchHint}</p>
          <Link href={`/${lang}/search?q=2:256`} className={btnSecondary}>
            <Icon name="search" size={18} />
            <span dir="ltr" className="font-en">
              2:256
            </span>
          </Link>
        </div>
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {chapters
            .filter((c) => c.part === 'quranSunnah')
            .map((ch) => (
              <ChapterTile key={ch.slug} c={viewChapter(ch, lang)} href={chapterHref(lang, ch.slug)} />
            ))}
        </div>
      </div>
    </Page>
  );
}
