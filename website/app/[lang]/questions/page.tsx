import Link from 'next/link';
import { BookFrame, PageHead } from '@/components/book-frame';
import { ChapterRow } from '@/components/cards';
import { Art } from '@/components/icons';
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
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.questions} icon="help" art="f" />
      <div className="flex flex-col gap-6">
        <Link href={questionHref(lang, QA_SLUG)} className="lift flex flex-wrap overflow-hidden rounded-[20px] bg-plum text-start text-blush">
          <span className="h-[180px] flex-[1_1_260px]">
            <Art id="f" />
          </span>
          <span className="flex flex-[2_1_360px] flex-col justify-center gap-2.5 px-8 py-7">
            <span className="text-[13px] font-bold tracking-[1.5px] text-rose">{s.featured}</span>
            <span className="font-head text-2xl leading-normal font-bold">{women?.title}</span>
            <span className="text-[15px] text-sand">{s.topicsNote}</span>
          </span>
        </Link>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-[18px]">
          {chapters
            .filter((c) => c.part === 'qa')
            .map((ch) => (
              <ChapterRow key={ch.slug} c={viewChapter(ch, lang)} href={questionHref(lang, ch.slug)} arrow />
            ))}
        </div>
      </div>
    </BookFrame>
  );
}
