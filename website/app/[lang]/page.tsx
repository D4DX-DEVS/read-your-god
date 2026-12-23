import Link from 'next/link';
import { ChapterTile, LanguageList } from '@/components/cards';
import { Icon, type IconName } from '@/components/icons';
import { SectionHead } from '@/components/page-shell';
import { btnPrimary, btnSecondary } from '@/components/ui';
import { getBook } from '@/lib/book';
import { chapterHref, questionHref, site } from '@/lib/content';
import { getStrings, langOf } from '@/lib/i18n';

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
    <div className="flex flex-col gap-20 sm:gap-28">
      <section className="wrap grid items-end gap-7 pt-10 sm:pt-16 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div className="flex flex-col items-start gap-7">
          <p className="m-0 flex items-center gap-2 text-sm font-medium text-rust">
            <Icon name="heart" size={16} />
            {s.noAds}
          </p>
          <h1 className="display m-0 max-w-[16ch] text-[length:var(--hero)] leading-[1.06] text-ink">{s.headline}</h1>
        </div>
        <div className="flex flex-col items-start gap-7">
          <p className="m-0 max-w-xl text-xl leading-relaxed text-muted">{s.sub}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/${lang}/who-is-god`} className={btnPrimary}>
              {s.readNow}
            </Link>
            <Link href={`/${lang}/audio`} className={btnSecondary}>
              <Icon name="headphones" size={19} />
              {s.listen}
            </Link>
          </div>
          <div dir="ltr" className="flex flex-wrap gap-x-6 text-sm text-muted">
            {[
              ['Google Play', site.links.googlePlay],
              ['App Store', site.links.appStore],
            ].map(([label, url]) => (
              <Link key={label} href={url || `/${lang}/downloads`} className="flex min-h-11 items-center gap-2 font-en hover:text-ink">
                <Icon name="phone" size={17} />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap" aria-label={s.languages}>
        <LanguageList lang={lang} ltr={s.ltr} rtl={s.rtl} />
      </section>

      <section className="wrap">
        <SectionHead
          title={s.featured}
          action={
            <Link href={`/${lang}/contents`} className="flex min-h-11 items-center gap-2 text-[15px] font-semibold text-plum hover:text-night">
              {s.seeAll}
              <Icon name="arrow" size={17} className="rtl:-scale-x-100" />
            </Link>
          }
        />
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {viewSlugs(site.featured, lang).map((c) => (
            <ChapterTile key={c.slug} c={c} href={chapterHref(lang, c.slug)} chapterLabel={s.chap} />
          ))}
        </div>
      </section>

      <section className="wrap grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <h2 className="display m-0 text-[28px] leading-tight text-ink">{s.questions}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
          {viewSlugs(site.homeQuestions, lang).map((c) => (
            <li key={c.slug}>
              <Link
                href={questionHref(lang, c.slug)}
                dir={c.dir}
                className={`flex min-h-11 items-center rounded-[10px] bg-mist px-4 text-[15px] text-ink transition-colors hover:bg-plum hover:text-paper ${c.font}`}
              >
                {c.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap">
        <ul className="m-0 grid list-none gap-px overflow-hidden rounded-2xl border border-line bg-line p-0 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <li key={f.icon} className="flex items-center gap-4 bg-paper p-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blush text-rust">
                <Icon name={f.icon} size={22} />
              </span>
              <span className="text-[17px] font-medium text-ink">{f.t}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
