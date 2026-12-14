import { BookFrame, PageHead } from '@/components/book-frame';
import { LanguageCards } from '@/components/cards';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('languages');

export default async function LanguagesPage({ params }: PageProps<'/[lang]/languages'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.languages} icon="globe" art="b" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-[22px]">
        <LanguageCards lang={lang} ltr={s.ltr} rtl={s.rtl} action={s.switchTo} big />
      </div>
    </BookFrame>
  );
}
