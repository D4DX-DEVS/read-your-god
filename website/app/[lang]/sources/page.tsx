import { Icon } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { site } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('sources');

export default async function SourcesPage({ params }: PageProps<'/[lang]/sources'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.sources} />
      <ul className="m-0 max-w-3xl list-none border-t border-line p-0">
        {site.sources.map((domain) => (
          <li key={domain}>
            <a
              dir="ltr"
              href={`https://${domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-16 items-center justify-between gap-4 border-b border-line font-en text-lg text-ink hover:text-plum"
            >
              {domain}
              <Icon name="link" size={18} className="text-muted group-hover:text-plum" />
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}
