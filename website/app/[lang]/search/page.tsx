import { Suspense } from 'react';
import { PageHead } from '@/components/page-shell';
import { SearchResults } from '@/components/search-results';
import { getBook } from '@/lib/book';
import { getStrings, langOf, pick, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('search');

export default async function SearchPage({ params }: PageProps<'/[lang]/search'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter } = await getBook();
  const items = chapters.map((ch) => ({ ...viewChapter(ch, lang), refs: ch.quranRefs ?? [], titleEn: ch.title.en }));

  return (
    <Suspense fallback={<PageHead title={s.search} art="books-search" extra={<div className="h-13" />} />}>
      <SearchResults
        key={lang}
        lang={lang}
        items={items}
        chips={['2:256', '112:1–4', s.chipZakat, s.chipJesus, s.chipPrayer]}
        t={pick(s, ['search', 'searchBook', 'searchHint', 'quickSearch', 'noResults', 'tryAnother', 'delete'])}
      />
    </Suspense>
  );
}
