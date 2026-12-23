import { LanguageList } from '@/components/cards';
import { Page, PageHead } from '@/components/page-shell';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('languages');

export default async function LanguagesPage({ params }: PageProps<'/[lang]/languages'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.languages} />
      <LanguageList lang={lang} ltr={s.ltr} rtl={s.rtl} action={s.switchTo} />
    </Page>
  );
}
