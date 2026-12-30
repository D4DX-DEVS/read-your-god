import { LanguageList } from '@/components/language-list';
import { Page, PageHead } from '@/components/page-shell';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('languages');

export default async function LanguagesPage({ params }: PageProps<'/[lang]/languages'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);

  return (
    <>
      <PageHead title={s.languages} />
      <Page narrow>
        <div className="*:grid-cols-1!">
          <LanguageList lang={lang} />
        </div>
      </Page>
    </>
  );
}
