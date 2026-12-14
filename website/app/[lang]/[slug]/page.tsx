import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Blocks } from '@/components/blocks';
import { BookFrame } from '@/components/book-frame';
import { ChapterTools, Feedback, ShareCard } from '@/components/chapter-tools';
import { Art, Icon } from '@/components/icons';
import { getBook, getChapterBody } from '@/lib/book';
import { PART_LABEL, chapterBody, chapterHref, site } from '@/lib/content';
import { getStrings, langOf } from '@/lib/i18n';
import { hasLang } from '@/lib/langs';

export async function generateStaticParams() {
  return (await getBook()).chapters.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const { getChapter, viewChapter } = await getBook();
  const ch = getChapter(slug);
  return ch && hasLang(lang) ? { title: viewChapter(ch, lang).title } : {};
}

// The frame is shared by every chapter, so client navigation can show it instantly;
// the chapter itself depends on the URL and streams in behind the Suspense boundary.
export default function ChapterPage({ params }: PageProps<'/[lang]/[slug]'>) {
  return (
    <BookFrame variant="spread">
      <Suspense fallback={<ChapterSkeleton />}>
        <Chapter params={params} />
      </Suspense>
    </BookFrame>
  );
}

function ChapterSkeleton() {
  const bar = 'animate-pulse rounded-lg bg-mist';
  return (
    <div aria-busy="true" className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-x-20 gap-y-[22px] pt-[72px]">
      <div className="flex flex-col gap-[22px]">
        <div className={`h-10 w-3/4 ${bar}`} />
        <div className={`h-[200px] ${bar}`} />
        <div className={`h-24 ${bar}`} />
      </div>
      <div className="flex flex-col gap-[22px]">
        <div className={`h-40 ${bar}`} />
        <div className={`h-24 ${bar}`} />
      </div>
    </div>
  );
}

async function Chapter({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const lang = await langOf(params);
  const { slug } = await params;
  const { chapters, chapterIndex, getChapter, viewChapter } = await getBook();
  const ch = getChapter(slug);
  if (!ch) notFound();

  const s = getStrings(lang);
  const c = viewChapter(ch, lang);
  const body = chapterBody(await getChapterBody(slug, lang), s);
  const i = chapterIndex(slug);
  const prev = chapters[i - 1];
  const next = chapters[i + 1];
  const textLang = c.translated ? lang : 'en';
  const pageNum = (n: number) => (
    <div dir="ltr" className="mt-auto text-center text-[13px] text-faint">
      · {n} ·
    </div>
  );

  return (
    <article className="flex flex-col gap-7">
      <div className="relative z-[2] flex flex-wrap items-center justify-between gap-2.5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link href={`/${lang}`} className="flex min-h-11 items-center font-bold text-plum">
            {s.home}
          </Link>
          <span>/</span>
          <Link href={`/${lang}/contents`} className="flex min-h-11 items-center font-bold text-plum">
            {s.contents}
          </Link>
          <span>/</span>
          <span dir="ltr">
            /{lang}/{slug}
          </span>
        </nav>
        <ChapterTools slug={slug} title={c.title} listenHref={`/${lang}/audio`} listen={s.listen} print={s.print} />
      </div>

      <div className="relative grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-x-20">
        <div className="flex flex-col gap-[22px] pb-7">
          <div className="flex items-center gap-2 text-[13px] font-bold tracking-[1.5px] text-rust">
            <Icon name="book" />
            {s[PART_LABEL[ch.part]]} · {s.readMin}
          </div>
          <h1 dir={c.dir} className={`font-head text-[length:var(--h1)] leading-[1.4] font-bold text-plum ${c.translated ? '' : c.font}`}>
            {c.title}
          </h1>
          {!c.translated && <div className="rounded-[14px] bg-peach px-4 py-3 text-sm leading-[1.7] text-brown">{s.notice}</div>}
          <div className="h-[200px] overflow-hidden rounded-[14px]">
            <Art id={c.art} />
          </div>
          <div lang={textLang} dir={c.dir} className={`flex flex-col gap-[22px] ${c.translated ? '' : c.font}`}>
            <Blocks blocks={body.left} />
          </div>
          {pageNum(i * 2 + 1)}
        </div>

        <div className="flex flex-col gap-[22px] pb-7">
          <div lang={textLang} dir={c.dir} className={`flex flex-col gap-[22px] ${c.translated ? '' : c.font}`}>
            <Blocks blocks={body.right} />
          </div>
          <ShareCard title={c.title} heading={s.shareChapter} copyLink={s.copyLink} pdfHref={`/${lang}/downloads`} />
          <div dir="ltr" className="text-center text-xs text-muted">
            {site.credit}
          </div>
          {pageNum(i * 2 + 2)}
        </div>
      </div>

      <div className="no-print relative z-[2] flex flex-wrap items-center justify-between gap-3">
        {prev ? (
          <Link href={chapterHref(lang, prev.slug)} className="flex min-h-[52px] items-center gap-2 rounded-[26px] border border-line bg-white px-6 text-[15px] text-muted">
            <Icon name="arrow" className="-scale-x-100 rtl:scale-x-100" />
            {s.prev}
          </Link>
        ) : (
          <span />
        )}
        <Feedback question={s.helpful} yes={s.yes} no={s.no} report={s.report} reportHref={`/${lang}/contact`} />
        {next ? (
          <Link href={chapterHref(lang, next.slug)} className="flex min-h-[52px] items-center gap-2 rounded-[26px] bg-plum px-6 text-[15px] font-bold text-white">
            {s.next}
            <Icon name="arrow" className="rtl:-scale-x-100" />
          </Link>
        ) : (
          <span />
        )}
      </div>
    </article>
  );
}
