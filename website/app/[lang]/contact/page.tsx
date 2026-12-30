import { Page, PageHead } from '@/components/page-shell';
import { ContactForm } from '@/components/contact-form';
import { ContactSide } from '@/components/contact-side';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';
import { LANG_INFO } from '@/lib/langs';

export const generateMetadata = titleFrom('contact');

export default async function ContactPage({ params }: PageProps<'/[lang]/contact'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const fields = [
    { name: 'name', label: s.name, required: true, maxLength: 120 },
    { name: 'language', label: s.language, defaultValue: LANG_INFO[lang].native },
    { name: 'question', label: s.question, multi: true, required: true, maxLength: 4000 },
    { name: 'reply', label: s.phoneEmail, maxLength: 200 },
  ];

  return (
    <>
      <PageHead title={s.contact} />
      <Page>
        <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <ContactForm kind="contact" lang={lang} fields={fields} send={s.send} sent={s.sent} failed={s.sendFailed} />
          <ContactSide on="contact" lang={lang} s={s} />
        </div>
      </Page>
    </>
  );
}
