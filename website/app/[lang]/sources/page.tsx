import { CardList, LinkRow } from '@/components/cards';
import { Page, PageHead } from '@/components/page-shell';
import { site } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('sources');

export default async function SourcesPage({ params }: PageProps<'/[lang]/sources'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);

  return (
    <>
      <PageHead title={s.sources} />
      <Page narrow>
        <CardList>
          {site.sources.map((domain) => (
            <li key={domain}>
              <LinkRow external href={`https://${domain}`} icon="link" label={<bdi className="font-en">{domain}</bdi>} />
            </li>
          ))}
        </CardList>
      </Page>
    </>
  );
}
