import { BookFrame, PageHead } from '@/components/book-frame';
import { Icon } from '@/components/icons';
import { site } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('sources');

export default async function SourcesPage({ params }: PageProps<'/[lang]/sources'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.sources} icon="link" art="f" />
      <ul className="flex max-w-[860px] flex-col gap-3.5">
        {site.sources.map((domain) => (
          <li key={domain}>
            <a
              dir="ltr"
              href={`https://${domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-16 items-center justify-between rounded-2xl border border-line bg-white px-6 text-[17px]"
            >
              <span className="flex items-center gap-3">
                <Icon name="link" size={22} stroke="#4A2F47" />
                {domain}
              </span>
              <span className="font-bold text-plum">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </BookFrame>
  );
}
