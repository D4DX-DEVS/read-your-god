import { WORDS } from '@/components/blocks';
import { getBook, getChapterText } from '@/lib/book';
import type { BookText } from '@/lib/book-pages';
import { getStrings, pick } from '@/lib/i18n';
import { LANGS, hasLang } from '@/lib/langs';

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

/** The whole book in one language, for searching it and numbering its pages in the browser (also offline). */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLang(lang)) return new Response(null, { status: 404 });
  const { chapters } = await getBook();
  const book: BookText = {
    chapters: await Promise.all(chapters.map((c) => getChapterText(c, lang))),
    words: { en: pick(getStrings('en'), [...WORDS]), [lang]: pick(getStrings(lang), [...WORDS]) },
  };
  return Response.json(book);
}
