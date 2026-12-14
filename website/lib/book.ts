import { cacheLife, cacheTag } from 'next/cache';
import { bookOf, bundledChapters, type Block, type Chapter, type Part } from './content';
import { LANGS, type Lang } from './langs';

/**
 * The book as the backend stores it (../server/book.mjs): one document per language.
 * English owns the chapter list; translations are matched to it by chapter id.
 * The site only reads it. Staff edit it in /admin/book, which expires BOOK_TAG.
 */
export const BOOK_TAG = 'book';

export type BookBlock = { t: string; x: string; r?: string; u?: string };
export type BookChapter = { id: number; title: string; blocks: BookBlock[]; slug?: string; part?: string; page?: number };

export const BLOCK_TYPES = ['p', 'h', 'li', 'verse', 'hadith', 'credit'] as const;

const PARTS: Record<string, Part> = { pFront: 'front', pMain: 'main', pQS: 'quranSunnah', pQA: 'qa', pHist: 'history', pBack: 'back' };

/** One language straight from the backend. `null`: no backend configured, unreachable, or no book in it. */
export async function fetchBookDoc(lang: Lang, init?: RequestInit): Promise<BookChapter[] | null> {
  try {
    const base = (process.env.API_BASE ?? '').replace(/\/+$/, '');
    const res = await fetch(`${base}/v1/book/${lang}`, init);
    return res.ok ? ((await res.json()) as { chapters: BookChapter[] }).chapters : null;
  } catch {
    return null;
  }
}

async function cachedDoc(lang: Lang): Promise<BookChapter[] | null> {
  'use cache';
  cacheTag(BOOK_TAG);
  cacheLife('minutes');
  return fetchBookDoc(lang);
}

/** Chapter list without the text. Falls back to the bundled list while the backend has no book. */
async function getChapters(): Promise<Chapter[]> {
  'use cache';
  cacheTag(BOOK_TAG);
  cacheLife('minutes');

  const [en, ...translations] = await Promise.all(LANGS.map(cachedDoc));
  if (!en?.length) return bundledChapters;

  const extras = new Map(bundledChapters.map((c) => [c.slug, c]));
  const byId = translations.map((doc) => new Map((doc ?? []).map((c) => [c.id, c])));
  return en.map((c) => {
    const slug = c.slug ?? String(c.id);
    const title = { en: c.title } as Record<Lang, string>;
    const notTranslated: Lang[] = [];
    LANGS.slice(1).forEach((lang, k) => {
      const own = byId[k].get(c.id);
      title[lang] = own?.title ?? c.title;
      if (!own) notTranslated.push(lang);
    });
    return { slug, part: PARTS[c.part ?? ''] ?? 'back', title, notTranslated, quranRefs: extras.get(slug)?.quranRefs, audio: extras.get(slug)?.audio };
  });
}

export const getBook = async () => bookOf(await getChapters());

const toBlock = (b: BookBlock): Block => {
  switch (b.t) {
    case 'h':
      return { type: 'h', text: b.x };
    case 'li':
      return { type: 'li', text: b.x, href: b.u };
    case 'credit':
      return { type: 'credit', text: b.x };
    case 'verse':
      return { type: 'verse', translation: b.x, ref: b.r ?? '' };
    case 'hadith':
      return { type: 'hadith', text: b.x, source: b.r ?? '' };
    default:
      return { type: 'p', text: b.x };
  }
};

/** Text of one chapter in `lang`, or in English when it has no translation. `null` when the backend has no text for it. */
export async function getChapterBody(slug: string, lang: Lang): Promise<Block[] | null> {
  'use cache';
  cacheTag(BOOK_TAG);
  cacheLife('minutes');

  const chapter = (await cachedDoc('en'))?.find((c) => c.slug === slug);
  if (!chapter) return null;
  const own = lang === 'en' ? chapter : (await cachedDoc(lang))?.find((c) => c.id === chapter.id);
  return (own ?? chapter).blocks.map(toBlock);
}
