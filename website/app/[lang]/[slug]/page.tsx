import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ChapterText, WORDS } from '@/components/blocks';
import { Edge } from '@/components/page-shell';
import { Reader } from '@/components/reader';
import { getBook, getChapterText } from '@/lib/book';
import { chapterBody, chapterHref, site } from '@/lib/content';
import { getStrings, langOf, pick } from '@/lib/i18n';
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
    <Suspense fallback={<div aria-busy="true" className="reader"><div className="wine-top relative h-[90px] lg:h-[76px]"><div className="lg:hidden"><Edge shape="hill" dip={30} /></div></div></div>}>
      <Chapter params={params} />
    </Suspense>
  );
}

async function Chapter({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const lang = await langOf(params);
  const { slug } = await params;
  const { chapters, chapterIndex, getChapter, viewChapter } = await getBook();
  const ch = getChapter(slug);
  if (!ch) notFound();

  const s = getStrings(lang);
  const c = await getChapterText(ch, lang);
  const i = chapterIndex(slug);
  const href = (n: number) => (chapters[n] ? chapterHref(lang, chapters[n].slug) : undefined);

  return (
    <Reader
      key={`${lang}/${slug}`}
      lang={lang}
      slug={slug}
      title={c.title}
      dir={c.dir}
      textLang={c.lang}
      bookTitle={s.appName}
      font={c.font}
      prev={href(i - 1)}
      next={href(i + 1)}
      list={chapters.map((x) => { const { slug, title, dir, font } = viewChapter(x, lang); return { slug, title, dir, font }; })}
      credit={site.credit}
      t={pick(s, ['textSize', 'theme', 'light', 'sepia', 'night', 'home', 'contents', 'search', 'library', 'menu', 'settings', 'prev', 'next', 'bookmarks', 'more', 'listen', 'share', 'copyLink', 'email', 'copied', 'print', 'report', 'language', 'copy', 'highlight', 'addNote', 'noteHint', 'save', 'cancel', 'edit', 'delete', 'page'])}
    >
      <ChapterText c={c} words={pick(getStrings(c.lang === 'en' ? 'en' : lang), [...WORDS])} uiLang={lang} blocks={chapterBody(c.blocks, s)} />
    </Reader>
  );
}
