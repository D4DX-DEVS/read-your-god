import Link from 'next/link';
import { Chevron } from '@/components/cards';
import { ContinueCard } from '@/components/continue-card';
import { HomeHero } from '@/components/home-hero';
import { Icon, TopicIcon, type IconName, type TopicName } from '@/components/icons';
import { Artwork, Edge, Strip } from '@/components/page-shell';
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

  // Malayalam words are long: two cards in a row until the screen has room for four
  const cards = `m-0 grid list-none gap-3 p-0 ${lang === 'ml' ? 'grid-cols-2 2xl:grid-cols-4' : 'grid-cols-4'}`;

  return (
    <>
      <HomeHero lang={lang} line={s.heroLine} end={s.heroEnd} />
      <section className="wine-top relative lg:hidden">
        <Edge shape="wave" dip={96} />
        <Strip />
        <div className="wrap relative grid items-center justify-items-center pt-1.5 pb-3.5 text-center">
          <div>
            {lang === 'en' ? (
              <h1 className="m-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- the book's own lettering, 23 kB */}
                <img src="/art/title.png" alt="READ your GOD" width={1176} height={168} className="h-auto w-[min(76vw,456px)] [filter:brightness(0)_invert(1)_sepia(0.12)]" />
              </h1>
            ) : (
              <h1 className={`m-0 text-[min(8.7vw,52px)] font-black ${lang === 'ur' ? 'leading-[2]' : 'leading-[1.35]'}`}>{s.appName}</h1>
            )}
            {lang === 'en' && <p className="m-0 mt-1 text-[19px] leading-[1.2]">A Must Read for ALL</p>}
          </div>
          <Artwork name="books" className="mt-3.5 h-auto w-[min(46vw,230px)] [@media(height>=761px)]:w-[min(54vw,230px)]" />
        </div>
      </section>

      <div className="home relative flex-1 pt-1 pb-6 lg:-mt-[34px] lg:pt-0 lg:pb-16">
        <div className="flex flex-col gap-9 lg:gap-10">
          <div className="flex flex-col gap-3">
            <div className="lg:hidden">
              <ContinueCard lang={lang} titles={titles} first="who-is-god" start={s.start} cont={s.cont} />
            </div>
            <ul className="m-0 grid list-none grid-cols-3 gap-2.5 p-0 lg:sheet lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-rust/45 lg:rounded-[20px]! lg:py-4 lg:shadow-lg!">
              {tiles.map((x) => (
                <li key={x.icon}>
                  <Link href={`/${lang}/${x.page}`} className={`sheet flex h-full flex-col items-center justify-center gap-1.5 px-1 py-3.5 text-center font-bold text-ink [@media(height>=761px)]:py-[22px] ${lang === 'ur' ? 'leading-[1.8]' : 'leading-[1.3]'} ${lang === 'ml' ? 'text-[9px] min-[360px]:text-[11.5px] lg:text-[15px]' : 'text-[14.5px] lg:text-[17px]'} hover:border-edge lg:border-0! lg:bg-transparent! lg:py-0! lg:shadow-none! lg:hover:text-wine`}>
                    <Icon name={x.icon} size={32} className="text-wine" />
                    {x.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* On phones Home fits one screen, like the app's: these are under Contents and Menu there. */}
          <section className="hidden lg:block">
            <RuledHead title={s.featured} icon="book" href={`/${lang}/contents`} all={s.seeAll} />
            <ul className={cards}>
              {viewSlugs(site.featured, lang).map((c) => (
                <li key={c.slug}>
                  <Link href={chapterHref(lang, c.slug)} className="sheet relative flex h-full min-h-[122px] items-center gap-2.5 overflow-hidden py-3 ps-2.5 pe-2 text-ink hover:border-edge">
                    <svg viewBox="0 0 80 34" aria-hidden="true" className="absolute end-0 bottom-0 w-[74px] text-gold rtl:-scale-x-100">
                      <path d="M0 34C38 31 66 21 80 0V34Z" fill="currentColor" fillOpacity={0.85} />
                    </svg>
                    <span className="flex size-[76px] shrink-0 items-center justify-center rounded-full bg-blush">
                      <TopicIcon name={TOPIC[c.slug]} size={56} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col items-start gap-1 self-start">
                      <span dir="ltr" className="flex h-9 min-w-9 items-center justify-center rounded-full bg-[#fbdca6] px-1.5 font-en text-[21px] font-black text-[#7a0c38] italic tabular-nums">{c.num}</span>
                      <span dir={c.dir} className={`font-bold ${lang === 'ml' ? 'text-[14px]' : 'text-[15.5px]'} ${c.dir === 'rtl' ? 'leading-[1.9]' : 'leading-[1.35]'} ${c.font}`}>{c.title}</span>
                    </span>
                    <Chevron size={26} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="hidden lg:block">
            <RuledHead title={s.questions} icon="help" href={`/${lang}/questions`} all={s.seeAll} />
            <ul className={cards}>
              {viewSlugs(site.homeQuestions, lang).map((c) => (
                <li key={c.slug}>
                  <Link href={chapterHref(lang, c.slug)} className="sheet flex h-full min-h-[70px] items-center gap-4 py-2 ps-4 pe-2 text-ink hover:border-edge">
                    <TopicIcon name={TOPIC[c.slug]} size={46} />
                    <span dir={c.dir} className={`min-w-0 flex-1 font-bold ${lang === 'ml' ? 'text-[14px]' : 'text-[15.5px]'} ${c.dir === 'rtl' ? 'leading-[1.9]' : 'leading-[1.35]'} ${c.font}`}>{c.title}</span>
                    <Chevron size={26} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

const TOPIC: Record<string, TopicName> = {
  'who-is-god': 'mosque',
  'pure-monotheism': 'hands',
  'allah-a-different-god': 'rehal',
  'the-five-pillars': 'pillars',
  'was-islam-spread-by-the-sword': 'swords',
  'women-in-islam': 'woman',
  jihad: 'people',
  'violence-and-terrorism': 'burst',
  'islam-and-christianity': 'faiths',
  polygamy: 'rings',
  'human-rights': 'scales',
  food: 'bowl',
};

/** Section heading with a rule running to a link to the whole list. */
function RuledHead({ title, icon, href, all }: { title: string; icon: IconName; href: string; all: string }) {
  return (
    <div className="mb-3 flex items-center gap-5">
      <h2 className="m-0 flex items-center gap-4 text-[25px] leading-[1.4] font-black text-wine">
        <Icon name={icon} size={44} />
        {title}
      </h2>
      <span aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-wine to-wine/20 rtl:bg-linear-to-l" />
      <Link href={href} className="flex min-h-9 items-center gap-1.5 rounded-full border border-wine px-4 text-[15px] font-bold text-wine hover:bg-wine hover:text-on-wine">
        {all}
        <Icon name="arrow" size={18} className="rtl:-scale-x-100" />
      </Link>
    </div>
  );
}
