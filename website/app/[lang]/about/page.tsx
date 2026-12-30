import { CardList, LinkRow } from '@/components/cards';
import type { IconName } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { chapterHref } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('about');

export default async function AboutPage({ params }: PageProps<'/[lang]/about'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const rows: [string, IconName, string][] = [
    [s.dedication, 'heart', chapterHref(lang, 'dedication')],
    [s.foreword, 'pen', chapterHref(lang, 'foreword')],
    [s.bibliography, 'book', chapterHref(lang, 'bibliography')],
    [s.sources, 'link', `/${lang}/sources`],
  ];

  return (
    <>
      <PageHead title={s.about} art="books" />
      <Page narrow>
        <div className="mt-3 mb-8 text-center">
          <p dir="ltr" className="m-0 font-serif text-[32px] leading-tight font-bold text-wine">
            READ your GOD
          </p>
          <p className="m-0 mt-2 leading-relaxed">{s.sub}</p>
          <p className="m-0 mt-1 text-[15px] text-muted">{s.compiledBy}</p>
          <p className="m-0 mt-1 text-[15px] text-rust">{s.noAds}</p>
        </div>
        <CardList>
          {rows.map(([label, icon, href]) => (
            <li key={href}>
              <LinkRow href={href} icon={icon} label={label} />
            </li>
          ))}
        </CardList>
      </Page>
    </>
  );
}
