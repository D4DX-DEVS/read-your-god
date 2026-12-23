import Link from 'next/link';
import { Art, Icon, type IconName } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { chapterHref, site } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('about');

export default async function AboutPage({ params }: PageProps<'/[lang]/about'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const rows: { label: string; icon: IconName; href: string }[] = [
    { label: s.dedication, icon: 'heart', href: chapterHref(lang, 'dedication') },
    { label: s.foreword, icon: 'pen', href: chapterHref(lang, 'foreword') },
    { label: s.bibliography, icon: 'book', href: chapterHref(lang, 'bibliography') },
    { label: s.sources, icon: 'link', href: `/${lang}/sources` },
  ];

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.about} lead={s.sub} />
      <div className="grid items-start gap-12 md:grid-cols-[280px_1fr] md:gap-16">
        {/* The printed cover, flat */}
        <div dir="ltr" className="overflow-hidden rounded-2xl bg-mist">
          <div className="aspect-[4/3]">
            <Art id="a" />
          </div>
          <div className="flex flex-col gap-3 p-6">
            <p className="m-0 font-serif text-[28px] leading-none font-semibold text-ink [font-variation-settings:'SOFT'_100]">READ your GOD</p>
            <p className="m-0 font-en text-sm text-muted">
              Compiled by {site.book.compiler}, {site.book.year}
            </p>
          </div>
        </div>
        <ul className="m-0 list-none border-t border-line p-0">
          {rows.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="group flex min-h-16 items-center gap-4 border-b border-line text-lg font-medium text-ink hover:text-plum">
                <Icon name={r.icon} size={20} className="text-rust" />
                <span className="flex-1">{r.label}</span>
                <Icon name="arrow" size={18} className="text-muted rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}
