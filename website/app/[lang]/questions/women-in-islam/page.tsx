import type { Metadata } from 'next';
import { Accordion } from '@/components/accordion';
import { BookFrame, PageHead } from '@/components/book-frame';
import { QA_SLUG, getChapter, viewChapter, womenTopics } from '@/lib/content';
import { getStrings, langOf } from '@/lib/i18n';
import { hasLang } from '@/lib/langs';

export async function generateMetadata({ params }: PageProps<'/[lang]/questions/women-in-islam'>): Promise<Metadata> {
  const { lang } = await params;
  return hasLang(lang) ? { title: viewChapter(getChapter(QA_SLUG)!, lang).title } : {};
}

export default async function WomenInIslamPage({ params }: PageProps<'/[lang]/questions/women-in-islam'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const title = viewChapter(getChapter(QA_SLUG)!, lang).title;

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={title} icon="users" art="b" />
      <Accordion items={womenTopics.map((t) => t[lang])} answer={s.ans} />
    </BookFrame>
  );
}
