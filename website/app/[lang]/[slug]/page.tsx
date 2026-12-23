import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Blocks } from '@/components/blocks';
import { ChapterTools, Feedback, ShareRow } from '@/components/chapter-tools';
import { Art, Icon } from '@/components/icons';
import { Page } from '@/components/page-shell';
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

// The page shell is shared by every chapter, so client navigation can show it instantly;
// the chapter itself depends on the URL and streams in behind the Suspense boundary.
export default function ChapterPage({ params }: PageProps<'/[lang]/[slug]'>) {
  return (
    <Page>
      <Suspense fallback={<ChapterSkeleton />}>
        <Chapter params={params} />
      </Suspense>
    </Page>
  );
}

function ChapterSkeleton() {
  const bar = 'animate-pulse rounded-lg bg-mist';
  return (
    <div aria-busy="true" className="mx-auto flex max-w-[720px] flex-col gap-6 pt-14">
      <div className={`h-5 w-28 ${bar}`} />
      <div className={`h-12 w-3/4 ${bar}`} />
      <div className={`h-14 ${bar}`} />
      <div className={`aspect-[16/7] ${bar}`} />
      <div className={`h-32 ${bar}`} />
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
  const blocks = chapterBody(await getChapterBody(slug, lang), s);
  const i = chapterIndex(slug);
  const prev = chapters[i - 1] && viewChapter(chapters[i - 1], lang);
  const next = chapters[i + 1] && viewChapter(chapters[i + 1], lang);
  const textLang = c.translated ? lang : 'en';
  const kicker = c.num ? `${s.chap} ${c.num}` : s[PART_LABEL[ch.part]];

  return (
    <article className="mx-auto flex max-w-[720px] flex-col">
      <Link href={`/${lang}/contents`} className="flex min-h-11 items-center gap-2 self-start text-sm text-muted hover:text-ink">
        <Icon name="arrow" size={16} className="-scale-x-100 rtl:scale-x-100" />
        {s.contents}
      </Link>

      <header className="mt-6 flex flex-col gap-4">
        <p className="m-0 text-[15px] font-medium text-rust">{kicker}</p>
        <h1 dir={c.dir} className={`display m-0 text-[length:var(--h1)] leading-[1.12] text-ink ${c.translated ? '' : c.font}`}>
          {c.title}
        </h1>
      </header>

      <div className="mt-8">
        <ChapterTools slug={slug} title={c.title} listenHref={`/${lang}/audio`} listen={s.listen} print={s.print} />
      </div>

      {!c.translated && <p className="mt-6 mb-0 rounded-xl bg-blush px-4 py-3 text-[15px] leading-relaxed text-rust">{s.notice}</p>}

      <div className="mt-8 aspect-[16/7] overflow-hidden rounded-2xl bg-mist">
        <Art id={c.art} />
      </div>

      <div lang={textLang} dir={c.dir} className={`mt-10 flex flex-col gap-6 ${c.translated ? '' : c.font}`}>
        <Blocks blocks={blocks} />
      </div>

      <div className="mt-14 flex flex-col gap-4">
        <ShareRow title={c.title} heading={s.shareChapter} copyLink={s.copyLink} pdfHref={`/${lang}/downloads`} />
        <p dir="ltr" className="m-0 text-sm text-muted">
          {site.credit}
        </p>
      </div>

      <nav aria-label={`${s.prev} / ${s.next}`} className="no-print mt-12 grid gap-4 sm:grid-cols-2">
        {prev ? <Neighbour href={chapterHref(lang, prev.slug)} label={s.prev} title={prev.title} dir={prev.dir} font={prev.font} back /> : <span />}
        {next && <Neighbour href={chapterHref(lang, next.slug)} label={s.next} title={next.title} dir={next.dir} font={next.font} />}
      </nav>

      <div className="mt-10 border-t border-line pt-6">
        <Feedback question={s.helpful} yes={s.yes} no={s.no} report={s.report} reportHref={`/${lang}/contact`} />
      </div>
    </article>
  );
}

function Neighbour({ href, label, title, dir, font, back }: { href: string; label: string; title: string; dir: 'ltr' | 'rtl'; font: string; back?: boolean }) {
  return (
    <Link
      href={href}
      className={`group flex flex-col gap-2 rounded-2xl border border-line p-5 transition-colors hover:border-plum ${back ? '' : 'sm:items-end sm:text-end'}`}
    >
      <span className="flex items-center gap-2 text-sm text-muted">
        {back && <Icon name="arrow" size={15} className="-scale-x-100 rtl:scale-x-100" />}
        {label}
        {!back && <Icon name="arrow" size={15} className="rtl:-scale-x-100" />}
      </span>
      <span dir={dir} className={`display text-xl leading-snug text-ink group-hover:text-plum ${font}`}>
        {title}
      </span>
    </Link>
  );
}
