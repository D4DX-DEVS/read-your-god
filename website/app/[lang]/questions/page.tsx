import Link from 'next/link';
import { ChapterRow } from '@/components/cards';
import { Art, Icon } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { getBook } from '@/lib/book';
import { QA_SLUG, questionHref } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('questions');

export default async function QuestionsPage({ params }: PageProps<'/[lang]/questions'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, getChapter, viewChapter } = await getBook();
  const womenChapter = getChapter(QA_SLUG);
  const women = womenChapter && viewChapter(womenChapter, lang);

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.questions} />
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        {women && (
          <Link href={questionHref(lang, QA_SLUG)} className="group flex flex-col overflow-hidden rounded-[28px] bg-night text-paper lg:sticky lg:top-24">
            <span className="block aspect-[16/9]">
              <Art id="f" />
            </span>
            <span className="flex flex-col gap-3 p-8">
              <span className="text-sm text-rose">{s.featured}</span>
              <span dir={women.dir} className={`display text-[30px] leading-tight ${women.font}`}>
                {women.title}
              </span>
              <span className="text-[15px] leading-relaxed text-paper/75">{s.topicsNote}</span>
              <Icon name="arrow" size={22} className="mt-2 text-rose transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
            </span>
          </Link>
        )}
        <ul className="m-0 list-none border-t border-line p-0">
          {chapters
            .filter((c) => c.part === 'qa' && c.slug !== QA_SLUG)
            .map((ch) => (
              <li key={ch.slug}>
                <ChapterRow c={viewChapter(ch, lang)} href={questionHref(lang, ch.slug)} badge />
              </li>
            ))}
        </ul>
      </div>
    </Page>
  );
}
