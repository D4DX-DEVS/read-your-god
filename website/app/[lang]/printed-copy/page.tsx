import { Page, PageHead } from '@/components/page-shell';
import { ContactForm } from '@/components/contact-form';
import { ContactSide } from '@/components/contact-side';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';
import { LANG_INFO } from '@/lib/langs';

export const generateMetadata = titleFrom('printed');

export default async function PrintedCopyPage({ params }: PageProps<'/[lang]/printed-copy'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const fields = [
    { name: 'name', label: s.name, required: true, maxLength: 120 },
    { name: 'address', label: s.address, multi: true, required: true, maxLength: 1000 },
    { name: 'language', label: s.language, defaultValue: LANG_INFO[lang].native },
    { name: 'copies', label: s.copies, type: 'number', required: true, defaultValue: '1' },
  ];

  return (
    <>
      <PageHead title={s.printed} />
      <Page>
        <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <ContactForm kind="printed" lang={lang} fields={fields} send={s.send} sent={s.sent} failed={s.sendFailed} />
          <ContactSide on="printed-copy" lang={lang} s={s} />
        </div>
      </Page>
    </>
  );
}
