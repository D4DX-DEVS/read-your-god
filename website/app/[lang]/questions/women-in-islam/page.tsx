import type { Metadata } from 'next';
import { Accordion } from '@/components/accordion';
import { BookFrame, PageHead } from '@/components/book-frame';
import { getBook } from '@/lib/book';
import { QA_SLUG, womenTopics } from '@/lib/content';
import { getStrings, langOf } from '@/lib/i18n';
import { hasLang, type Lang } from '@/lib/langs';

export async function generateMetadata({ params }: PageProps<'/[lang]/questions/women-in-islam'>): Promise<Metadata> {
  const { lang } = await params;
  return hasLang(lang) ? { title: await womenTitle(lang) } : {};
}

/** The chapter's title, or nothing if staff removed that chapter from the book. */
async function womenTitle(lang: Lang) {
  const { getChapter, viewChapter } = await getBook();
  const chapter = getChapter(QA_SLUG);
  return chapter ? viewChapter(chapter, lang).title : '';
}

export default async function WomenInIslamPage({ params }: PageProps<'/[lang]/questions/women-in-islam'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const title = await womenTitle(lang);

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={title} icon="users" art="b" />
      <Accordion items={womenTopics.map((t) => t[lang])} answer={s.ans} />
    </BookFrame>
  );
}
