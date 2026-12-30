import { InstallCard, OfflineList } from '@/components/offline';
import { Page, PageHead, SectionHead } from '@/components/page-shell';
import { getBook } from '@/lib/book';
import { site } from '@/lib/content';
import { getStrings, langOf, pick, titleFrom } from '@/lib/i18n';
import { PAGES } from '@/lib/routes';

export const generateMetadata = titleFrom('downloads');

export default async function DownloadsPage({ params }: PageProps<'/[lang]/downloads'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters } = await getBook();
  const paths = ['', 'book.json', ...PAGES, ...chapters.map((c) => c.slug)];

  return (
    <>
      <PageHead title={s.downloads} />
      <Page narrow>
        <SectionHead title={s.offline} icon="download" />
        <OfflineList paths={paths} pdf={site.pdf} t={pick(s, ['download', 'downloading', 'downloaded', 'sendFailed'])} />
        <div className="mt-9">
          <SectionHead title={s.installWeb} icon="phone" />
          <InstallCard steps={[s.stepMenu, s.stepAdd]} install={s.install} />
        </div>
      </Page>
    </>
  );
}
