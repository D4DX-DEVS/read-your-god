import Link from 'next/link';
import { Chevron } from '@/components/cards';
import { ContinueCard } from '@/components/continue-card';
import { HomeHero } from '@/components/home-hero';
import { Icon, TopicIcon, type IconName, type TopicName } from '@/components/icons';
import { FootLine } from '@/components/site-footer';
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
  const cards = `m-0 grid list-none gap-2.5 p-0 lg:gap-3 ${lang === 'ml' ? '2xl:grid-cols-4' : 'lg:grid-cols-4'}`;

  return (
    <>
      <HomeHero lang={lang} line={s.heroLine} end={s.heroEnd} />
      <div className="home relative -mt-[34px] flex-1 pb-6 lg:pb-16">
        <div className="flex flex-col gap-7 lg:gap-10">
          <div className="flex flex-col gap-3">
            <div className="lg:hidden">
              <ContinueCard lang={lang} titles={titles} first="who-is-god" start={s.start} cont={s.cont} />
            </div>
            <ul className="m-0 sheet grid list-none grid-cols-3 rounded-[20px]! px-0 py-1 lg:grid-cols-6 lg:py-4 lg:shadow-lg!">
              {tiles.map((x) => (
                <li key={x.icon} className="border-rust/35 max-lg:not-nth-[3n+1]:border-s max-lg:nth-[n+4]:border-t lg:not-first:border-s">
                  <Link href={`/${lang}/${x.page}`} className={`flex h-full flex-col items-center justify-center gap-1.5 px-1 py-3.5 text-center font-bold text-ink hover:text-wine lg:py-0 ${lang === 'ur' ? 'leading-[1.8]' : 'leading-[1.3]'} ${lang === 'ml' ? 'text-[9px] min-[360px]:text-[11.5px] lg:text-[15px]' : 'text-[14.5px] lg:text-[17px]'}`}>
                    <Icon name={x.icon} size={32} className="text-wine" />
                    {x.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <section>
            <RuledHead title={s.featured} icon="book" href={`/${lang}/contents`} all={s.seeAll} />
            <ul className={`${cards} sm:grid-cols-2`}>
              {viewSlugs(site.featured, lang).map((c) => (
                <li key={c.slug}>
                  <Link href={chapterHref(lang, c.slug)} className="sheet relative flex h-full min-h-[96px] lg:min-h-[122px] items-center gap-2.5 overflow-hidden py-3 ps-2.5 pe-2 text-ink hover:border-edge">
                    <svg viewBox="0 0 80 34" aria-hidden="true" className="absolute end-0 bottom-0 w-[74px] text-gold rtl:-scale-x-100">
                      <path d="M0 34C38 31 66 21 80 0V34Z" fill="currentColor" fillOpacity={0.85} />
                    </svg>
                    <span className="flex size-[76px] shrink-0 items-center justify-center rounded-full bg-blush">
                      <TopicIcon name={TOPIC[c.slug]} className="size-14" />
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

          <section>
            <RuledHead title={s.questions} icon="help" href={`/${lang}/questions`} all={s.seeAll} />
            <ul className={`${cards} ${lang === 'ml' ? 'sm:grid-cols-2' : 'grid-cols-2'}`}>
              {viewSlugs(site.homeQuestions, lang).map((c) => (
                <li key={c.slug}>
                  <Link href={chapterHref(lang, c.slug)} className="sheet flex h-full min-h-[64px] items-center gap-2 py-2 ps-2.5 pe-1.5 sm:gap-2.5 sm:ps-3 sm:pe-2 lg:min-h-[70px] lg:gap-4 lg:ps-4 text-ink hover:border-edge">
                    <TopicIcon name={TOPIC[c.slug]} className="size-9 lg:size-[46px]" />
                    <span dir={c.dir} className={`min-w-0 flex-1 font-bold ${lang === 'ml' ? 'text-[14px]' : 'text-[14px] lg:text-[15.5px]'} ${c.dir === 'rtl' ? 'leading-[1.9]' : 'leading-[1.35]'} ${c.font}`}>{c.title}</span>
                    <span className={lang === 'ml' ? '' : 'hidden sm:block'}><Chevron size={26} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <div className="text-center text-sm text-muted lg:hidden">
            <FootLine lang={lang} />
          </div>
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
    <div className="mb-2.5 flex items-center gap-3 lg:mb-3 lg:gap-5">
      <h2 className="m-0 flex items-center gap-2.5 text-[clamp(14px,4.3vw,21px)] leading-[1.4] font-black lg:gap-4 lg:text-[25px] text-wine">
        <Icon name={icon} size={44} className="size-8 shrink-0 lg:size-11" />
        {title}
      </h2>
      <span aria-hidden="true" className="h-px flex-1 max-sm:in-lang-ml:hidden bg-linear-to-r from-wine to-wine/20 rtl:bg-linear-to-l" />
      <Link href={href} className="flex ms-auto min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-wine px-3 sm:px-4 text-[15px] font-bold text-wine hover:bg-wine hover:text-on-wine">
        {/* the Malayalam words do not fit beside the title on a phone */}
        <span className="max-sm:in-lang-ml:sr-only">{all}</span>
        <Icon name="arrow" size={18} className="rtl:-scale-x-100" />
      </Link>
    </div>
  );
}
