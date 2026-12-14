import { Suspense } from 'react';
import { BookFrame, PageHead } from '@/components/book-frame';
import { SearchResults } from '@/components/search-results';
import { getBook } from '@/lib/book';
import { questionHref } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('searchRes');

export default async function SearchPage({ params }: PageProps<'/[lang]/search'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter } = await getBook();
  const items = chapters.map((ch) => ({
    ...viewChapter(ch, lang),
    href: questionHref(lang, ch.slug),
    refs: ch.quranRefs ?? [],
    terms: [ch.title[lang], ch.title.en],
  }));

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.searchRes} icon="search" art="c" />
      <Suspense>
        <SearchResults items={items} hint={s.searchHint} />
      </Suspense>
    </BookFrame>
  );
}
