import { BookFrame, PageHead } from '@/components/book-frame';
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
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.printed} icon="print" art="a" />
      <div className="flex max-w-[1000px] flex-wrap items-start gap-8">
        <ContactForm kind="printed" lang={lang} fields={fields} send={s.send} sent={s.sent} failed={s.sendFailed} />
        <ContactSide lang={lang} s={s} />
      </div>
    </BookFrame>
  );
}
