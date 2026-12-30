import { LanguageList } from '@/components/language-list';
import { Page, PageHead, SectionHead } from '@/components/page-shell';
import { ReadingSettings } from '@/components/reading-settings';
import { getStrings, langOf, pick, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('settings');

export default async function SettingsPage({ params }: PageProps<'/[lang]/settings'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);

  return (
    <>
      <PageHead title={s.settings} />
      <Page narrow>
        <ReadingSettings t={pick(s, ['textSize', 'theme', 'light', 'sepia', 'night'])} />
        {/* a preview at the chosen size */}
        <p className="sheet mt-6 mb-9 p-5 text-[length:var(--fs)] leading-[var(--lh)]">{s.sub}</p>
        <SectionHead title={s.language} icon="globe" />
        <div className="*:grid-cols-1!">
          <LanguageList lang={lang} />
        </div>
      </Page>
    </>
  );
}
