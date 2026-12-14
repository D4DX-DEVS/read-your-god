import Link from 'next/link';
import { BookFrame } from '@/components/book-frame';
import { ChapterCard, LanguageCards, VerseOfDay } from '@/components/cards';
import { Art, Icon, type IconName } from '@/components/icons';
import { getBook } from '@/lib/book';
import { chapterHref, questionHref, site } from '@/lib/content';
import { getStrings, langOf } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { viewSlugs } = await getBook();
  const features: { t: string; icon: IconName }[] = [
    { t: s.listen, icon: 'headphones' },
    { t: s.offline, icon: 'offline' },
    { t: s.shareWa, icon: 'chat' },
    { t: s.askQ, icon: 'help' },
  ];

  return (
    <>
      <Hero lang={lang} />
      <BookFrame variant="home">
        <div className="flex flex-col gap-14">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-5">
            <LanguageCards lang={lang} ltr={s.ltr} rtl={s.rtl} />
          </div>

          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-head text-[26px] text-plum">{s.featured}</h2>
              <Link href={`/${lang}/contents`} className="flex min-h-11 items-center gap-1.5 text-base font-bold text-plum">
                {s.seeAll}
                <Icon name="arrow" size={18} className="rtl:-scale-x-100" />
              </Link>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-[22px]">
              {viewSlugs(site.featured, lang).map((c) => (
                <ChapterCard key={c.slug} c={c} href={chapterHref(lang, c.slug)} chapterLabel={s.chap} />
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-stretch gap-6">
            <div className="flex flex-[1_1_380px] flex-col items-center justify-center rounded-[20px] border border-line bg-cream p-8">
              <VerseOfDay label={s.votd} arabic={site.verseOfDay.arabic} refText={site.verseOfDay.ref} />
            </div>
            <section className="flex flex-[1_1_380px] flex-col gap-4">
              <h2 className="font-head text-2xl text-plum">{s.questions}</h2>
              <div className="flex flex-wrap gap-2.5">
                {viewSlugs(site.homeQuestions, lang).map((c) => (
                  <Link
                    key={c.slug}
                    href={questionHref(lang, c.slug)}
                    dir={c.dir}
                    className={`flex min-h-[46px] items-center rounded-[23px] bg-mist px-[18px] text-[15px] text-ink ${c.font}`}
                  >
                    {c.title}
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
            {features.map((f) => (
              <div key={f.icon} className="flex flex-col gap-3.5 rounded-[18px] bg-plum p-6 text-blush">
                <span className="flex size-12 items-center justify-center rounded-[14px] bg-rose/18 text-sand">
                  <Icon name={f.icon} size={26} />
                </span>
                <span className="text-lg font-bold">{f.t}</span>
              </div>
            ))}
          </div>
        </div>
      </BookFrame>
    </>
  );
}

function Hero({ lang }: { lang: Lang }) {
  const s = getStrings(lang);
  return (
    <section className="relative overflow-hidden bg-plum text-blush">
      <svg width="900" height="540" viewBox="0 0 400 240" aria-hidden="true" className="absolute -end-[120px] -top-[60px] opacity-10">
        <use href="/sprite.svg#art-c" width="400" height="240" />
      </svg>
      <div className="wrap relative flex flex-wrap items-center gap-12 pt-[72px] pb-[88px]">
        <div className="flex flex-[1_1_480px] flex-col gap-[22px]">
          <div className="flex items-center gap-2 self-start rounded-[20px] bg-rose/16 px-4 py-2 text-[13px] font-bold text-rose">
            <Icon name="heart" size={16} />
            {s.noAds}
          </div>
          <h1 className="font-head text-[length:var(--hero)] leading-[1.35] font-bold">{s.headline}</h1>
          <p className="max-w-[560px] text-[17px] leading-[1.9] text-sand">{s.sub}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/${lang}/who-is-god`} className="flex min-h-[54px] items-center gap-2.5 rounded-[27px] bg-rose px-7 text-[17px] font-bold text-ink">
              {s.readNow}
              <Icon name="arrow" size={20} className="rtl:-scale-x-100" />
            </Link>
            <Link href={`/${lang}/audio`} className="flex min-h-[54px] items-center gap-2.5 rounded-[27px] border-2 border-rose px-6 text-base font-bold text-blush">
              <Icon name="headphones" size={20} />
              {s.listen}
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {[
              ['Google Play', site.links.googlePlay],
              ['App Store', site.links.appStore],
            ].map(([label, url]) => (
              <Link
                key={label}
                href={url || `/${lang}/downloads`}
                dir="ltr"
                className="flex min-h-12 items-center gap-2 rounded-xl border border-blush/40 bg-white/8 px-[18px] text-sm font-bold text-blush"
              >
                <Icon name="phone" size={20} />
                {label}
              </Link>
            ))}
          </div>
        </div>
        <Book3D />
      </div>
    </section>
  );
}

/** Floating 3D book cover. Physical left/right on purpose: it should not mirror in Urdu. */
function Book3D() {
  return (
    <div dir="ltr" aria-hidden="true" className="flex flex-[0_1_420px] justify-center pt-[30px] pb-[50px]">
      <div className="floaty relative h-[420px] w-[300px] [perspective:1400px]">
        <div className="absolute inset-0 [transform:rotateY(-32deg)_rotateX(7deg)] [transform-style:preserve-3d]">
          <div className="absolute inset-0 overflow-hidden rounded-[4px_10px_10px_4px] bg-blush shadow-[inset_10px_0_14px_-8px_rgba(0,0,0,0.35)] [transform:translateZ(24px)]">
            <div className="h-[230px]">
              <Art id="a" />
            </div>
            <div className="flex flex-col gap-1.5 px-6 py-[22px]">
              <div className="font-serif text-[30px] leading-none font-bold text-plum">
                READ
                <br />
                your GOD
              </div>
              <div className="my-2 h-[3px] w-12 bg-rose" />
              <div className="font-en text-xs tracking-[1px] text-muted uppercase">Compiled by {site.book.compiler}</div>
            </div>
          </div>
          <div className="absolute inset-0 rounded-[4px_10px_10px_4px] bg-plum-deep [transform:translateZ(-24px)]" />
          <div className="absolute top-0 left-[276px] h-[420px] w-12 bg-[repeating-linear-gradient(90deg,#FFFBF8_0_2px,#D9CCC6_2px_4px)] [transform:rotateY(90deg)]" />
          <div className="absolute top-0 -left-6 flex h-[420px] w-12 items-center justify-center bg-plum-deep [transform:rotateY(-90deg)]">
            <span className="font-serif text-base font-bold tracking-[2px] text-rose [writing-mode:vertical-rl]">READ your GOD</span>
          </div>
          <div className="absolute -top-6 left-0 h-12 w-[300px] bg-[repeating-linear-gradient(0deg,#FFFBF8_0_2px,#D9CCC6_2px_4px)] [transform:rotateX(90deg)]" />
          <div className="absolute top-[396px] left-0 h-12 w-[300px] bg-[repeating-linear-gradient(0deg,#FFFBF8_0_2px,#D9CCC6_2px_4px)] [transform:rotateX(-90deg)]" />
        </div>
        <div className="absolute -right-2.5 -bottom-11 left-[30px] h-[26px] rounded-[50%] bg-black/35 blur-[14px]" />
      </div>
    </div>
  );
}
