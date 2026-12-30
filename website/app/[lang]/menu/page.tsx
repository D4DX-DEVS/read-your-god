import { CardList, LinkRow } from '@/components/cards';
import type { IconName } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { ShareBook } from '@/components/share-book';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';
import { LANG_INFO } from '@/lib/langs';

export const generateMetadata = titleFrom('menu');

export default async function MenuPage({ params }: PageProps<'/[lang]/menu'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const rows: [string, IconName, string, string?][] = [
    [s.language, 'globe', 'languages', LANG_INFO[lang].native],
    [s.downloads, 'download', 'downloads'],
    [s.settings, 'tune', 'settings'],
    [s.about, 'info', 'about'],
    [s.sources, 'link', 'sources'],
    [s.contact, 'mail', 'contact'],
    [s.printed, 'truck', 'printed-copy'],
    [s.privacy, 'shield', 'privacy'],
  ];
  // pages the app did not have
  const more: typeof rows = [
    [s.questions, 'help', 'questions'],
    [s.quran, 'quran', 'quran'],
    [s.audio, 'headphones', 'audio'],
  ];
  const links = (list: typeof rows) =>
    list.map(([label, icon, page, value]) => (
      <li key={page}>
        <LinkRow href={`/${lang}/${page}`} icon={icon} label={label} value={value} />
      </li>
    ));

  return (
    <>
      <PageHead title={s.menu} />
      <Page narrow>
        <CardList>
          {links(rows)}
          <li>
            <ShareBook lang={lang} label={s.shareApp} copied={s.copied} />
          </li>
          {links(more)}
        </CardList>
        <p className="m-0 mt-4 text-center text-[13px] leading-relaxed text-muted">{s.noAds}</p>
      </Page>
    </>
  );
}
