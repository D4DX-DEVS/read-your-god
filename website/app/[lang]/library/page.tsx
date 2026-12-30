import { Suspense } from 'react';
import { Library } from '@/components/library';
import { PageHead } from '@/components/page-shell';
import { getBook } from '@/lib/book';
import { getStrings, langOf, pick, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('library');

export default async function LibraryPage({ params }: PageProps<'/[lang]/library'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter } = await getBook();

  return (
    <Suspense fallback={<PageHead title={s.library} art="books" extra={<div className="h-16" />} />}>
      <Library
        lang={lang}
        chapters={chapters.map((c) => viewChapter(c, lang))}
        t={pick(s, ['library', 'emptyLib', 'bookmarks', 'highlights', 'notes', 'emptyBm', 'emptyHl', 'emptyNt', 'page', 'delete', 'removed', 'undo'])}
      />
    </Suspense>
  );
}
