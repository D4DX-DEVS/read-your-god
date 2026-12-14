import { BookFrame, PageHead } from '@/components/book-frame';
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
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.contact} icon="chat" art="e" />
      <div className="flex max-w-[1000px] flex-wrap items-start gap-8">
        <ContactForm kind="contact" lang={lang} fields={fields} send={s.send} sent={s.sent} failed={s.sendFailed} />
        <ContactSide lang={lang} s={s} />
      </div>
    </BookFrame>
  );
}
