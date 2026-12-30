import Link from 'next/link';
import { CardList, ChapterRow, Chevron } from '@/components/cards';
import { ContinueCard } from '@/components/continue-card';
import { Icon, type IconName } from '@/components/icons';
import { LanguageList } from '@/components/language-list';
import { Artwork, Edge, Page, SectionHead, Strip } from '@/components/page-shell';
import { getBook } from '@/lib/book';
import { chapterHref, site } from '@/lib/content';
import { getStrings, langOf } from '@/lib/i18n';

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter, viewSlugs } = await getBook();
  const titles = Object.fromEntries(chapters.map((c) => [c.slug, viewChapter(c, lang).title]));
  const tiles: { label: string; icon: IconName; page: string }[] = [
    { label: s.contents, icon: 'contents-on', page: 'contents' },
    { label: s.search, icon: 'search', page: 'search' },
    { label: s.library, icon: 'bookmark-on', page: 'library' },
    { label: s.bookmarks, icon: 'saved', page: 'library?tab=bookmarks' },
    { label: s.notes, icon: 'note-on', page: 'library?tab=notes' },
    { label: s.settings, icon: 'settings', page: 'settings' },
  ];

  return (
    <>
      <section className="wine-top relative">
        <Edge shape="wave" dip={96} />
        <Strip />
        <div className="wrap relative grid items-center justify-items-center pt-1.5 pb-3.5 text-center lg:grid-cols-[1.2fr_1fr] lg:gap-10 lg:pb-8 lg:text-start">
          <div className="lg:justify-self-start">
            {lang === 'en' ? (
              <h1 className="m-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- the book's own lettering, 23 kB */}
                <img src="/art/title.png" alt="READ your GOD" width={1176} height={168} className="h-auto w-[min(76vw,456px)] lg:-ms-2.5 [filter:brightness(0)_invert(1)_sepia(0.12)]" />
              </h1>
            ) : (
              <h1 className={`m-0 text-[min(8.7vw,52px)] font-black ${lang === 'ur' ? 'leading-[2]' : 'leading-[1.35]'}`}>{s.appName}</h1>
            )}
            {lang === 'en' && <p className="m-0 mt-1 text-[19px] leading-[1.2] lg:mt-3 lg:text-2xl">A Must Read for ALL</p>}
          </div>
          <Artwork name="books" className="mt-3.5 h-auto w-[min(46vw,230px)] [@media(height>=761px)]:w-[min(54vw,230px)] lg:w-[340px]!" />
        </div>
      </section>

      <Page>
        <div className="flex flex-col gap-9 lg:gap-14">
          <div className="flex flex-col gap-3">
            <ContinueCard lang={lang} titles={titles} first="who-is-god" start={s.start} cont={s.cont} />
            <ul className="m-0 grid list-none grid-cols-3 gap-2.5 p-0 lg:grid-cols-6">
              {tiles.map((x) => (
                <li key={x.icon}>
                  <Link href={`/${lang}/${x.page}`} className={`sheet flex h-full flex-col items-center justify-center gap-1.5 px-1 py-3.5 text-center font-bold text-ink [@media(height>=761px)]:py-[22px] ${lang === 'ur' ? 'leading-[1.8]' : 'leading-[1.3]'} ${lang === 'ml' ? 'text-[9px] min-[360px]:text-[11.5px] lg:text-[14.5px]' : 'text-[14.5px]'} hover:border-edge`}>
                    <Icon name={x.icon} size={32} className="text-wine" />
                    {x.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* On phones Home fits one screen, like the app's: these are under Contents and Menu there. */}
          <section className="hidden lg:block">
            <SectionHead title={s.featured} icon="book" />
            <CardList className="lg:grid lg:grid-cols-2 lg:gap-3">
              {viewSlugs(site.featured, lang).map((c) => (
                <li key={c.slug}>
                  <ChapterRow c={c} href={chapterHref(lang, c.slug)} />
                </li>
              ))}
            </CardList>
          </section>

          <section className="hidden lg:block">
            <SectionHead title={s.questions} icon="help" />
            <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
              {viewSlugs(site.homeQuestions, lang).map((c) => (
                <li key={c.slug}>
                  <Link href={chapterHref(lang, c.slug)} dir={c.dir} className={`flex min-h-11 items-center rounded-full bg-blush px-4 text-[15px] font-bold text-ink hover:bg-wine hover:text-on-wine ${c.font}`}>
                    {c.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={`/${lang}/questions`} className="flex min-h-11 items-center gap-1.5 px-2 text-[15px] font-bold text-wine">
                  {s.seeAll}
                  <Chevron />
                </Link>
              </li>
            </ul>
          </section>

          <section className="hidden lg:block">
            <SectionHead title={s.languages} icon="globe" />
            <LanguageList lang={lang} />
          </section>

        </div>
      </Page>
    </>
  );
}
