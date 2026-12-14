import Link from 'next/link';
import { BookFrame, PageHead } from '@/components/book-frame';
import { Art, Icon, type IconName } from '@/components/icons';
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
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.about} icon="info" art="d" />
      <div className="flex max-w-[1000px] flex-wrap items-start gap-7">
        <div className="flex-[0_1_280px] [perspective:900px]">
          <div className="overflow-hidden rounded-[4px_10px_10px_4px] bg-blush shadow-[8px_8px_0_#D9A58F,14px_16px_30px_rgba(36,23,36,0.3)] [transform:rotateY(-18deg)]">
            <div className="h-[170px]">
              <Art id="a" />
            </div>
            <div dir="ltr" className="p-[18px]">
              <div className="font-serif text-2xl leading-none font-bold text-plum">
                READ
                <br />
                your GOD
              </div>
              <div className="mt-2.5 font-en text-[11px] tracking-[1px] text-muted uppercase">
                Compiled by {site.book.compiler} · {site.book.year}
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-[2_1_360px] flex-col gap-3.5">
          {rows.map((r) => (
            <Link key={r.href} href={r.href} className="lift flex min-h-[68px] items-center gap-3.5 rounded-2xl border border-line bg-white px-6 text-lg font-bold text-ink">
              <Icon name={r.icon} size={22} stroke="#8F4F3C" />
              {r.label}
            </Link>
          ))}
        </div>
      </div>
    </BookFrame>
  );
}
