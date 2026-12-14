import chaptersJson from '@/content/chapters.json';
import siteJson from '@/content/site.json';
import topicsJson from '@/content/women-topics.json';
import type { Strings } from './i18n';
import { LANG_INFO, type Lang } from './langs';

export type Part = 'front' | 'main' | 'quranSunnah' | 'qa' | 'history' | 'back';

export type Block =
  | { type: 'p'; text: string; note?: number }
  | { type: 'h'; text: string }
  | { type: 'li'; text: string; href?: string }
  | { type: 'credit'; text: string }
  | { type: 'verse'; arabic?: string; translation: string; ref: string }
  | { type: 'hadith'; source: string; text: string }
  | { type: 'quote'; text: string; cite: string };

export type Chapter = {
  slug: string;
  part: Part;
  title: Record<Lang, string>;
  /** Languages whose text is not ready yet: the English version is shown instead. */
  notTranslated?: Lang[];
  quranRefs?: string[];
  /** Recording URL per language, for the audio page. */
  audio?: Partial<Record<Lang, string>>;
};

/** The bundled chapter list: used when the backend has no book (see lib/book.ts), and for per-chapter extras. */
export const bundledChapters = chaptersJson as Chapter[];
export const site = siteJson;
export const womenTopics = topicsJson as Record<Lang, string>[];

/** The Q&A chapter that has its own accordion page under /questions. */
export const QA_SLUG = 'women-in-islam';

export const PART_LABEL: Record<Part, keyof Strings> = {
  front: 'partFront',
  main: 'partMain',
  quranSunnah: 'partQuranSunnah',
  qa: 'partQa',
  history: 'partHistory',
  back: 'partBack',
};

const ARTS = ['a', 'b', 'c', 'd', 'e', 'f'] as const;
export type ArtId = (typeof ARTS)[number];


/** Everything a list item needs to show a chapter title in the reader's language. */
export type ChapterView = {
  slug: string;
  title: string;
  translated: boolean;
  dir: 'ltr' | 'rtl';
  font: string;
  art: ArtId;
  num: number | null;
};

/** The chapter list plus the lookups pages need. Get one with getBook() from lib/book.ts. */
export function bookOf(chapters: Chapter[]) {
  const mainChapters = chapters.filter((c) => c.part === 'main');
  const chapterIndex = (slug: string) => chapters.findIndex((c) => c.slug === slug);
  const getChapter = (slug: string) => chapters.find((c) => c.slug === slug);

  function viewChapter(ch: Chapter, lang: Lang): ChapterView {
    const translated = !ch.notTranslated?.includes(lang);
    const shown: Lang = translated ? lang : 'en';
    const mainNum = mainChapters.indexOf(ch);
    return {
      slug: ch.slug,
      title: ch.title[shown],
      translated,
      dir: LANG_INFO[shown].dir,
      font: LANG_INFO[shown].font,
      art: ARTS[chapterIndex(ch.slug) % ARTS.length],
      num: mainNum >= 0 ? mainNum + 1 : null,
    };
  }

  const viewSlugs = (slugs: string[], lang: Lang) =>
    slugs.map((s) => getChapter(s)).filter((c): c is Chapter => !!c).map((c) => viewChapter(c, lang));

  return { chapters, mainChapters, chapterIndex, getChapter, viewChapter, viewSlugs };
}

export const chapterHref = (lang: Lang, slug: string) => `/${lang}/${slug}`;
export const questionHref = (lang: Lang, slug: string) =>
  slug === QA_SLUG ? `/${lang}/questions/${QA_SLUG}` : chapterHref(lang, slug);

/** Placeholder layout from the design, used until a chapter has real text. */
export function placeholderBody(s: Strings): { left: Block[]; right: Block[] } {
  return {
    left: [
      { type: 'p', text: s.p1 },
      { type: 'p', text: s.p1 },
    ],
    right: [
      { type: 'verse', arabic: site.verseOfDay.arabic, translation: s.verseNote, ref: site.verseOfDay.refRange },
      { type: 'p', text: s.p1, note: 1 },
      { type: 'hadith', source: 'Sahih al-Bukhari', text: s.p1 },
      { type: 'quote', text: s.p1, cite: '[Author] · [Book] · [Year]' },
    ],
  };
}

/** Splits a chapter's text over the two pages of the spread. `null` (no backend text) shows the placeholder. */
export function chapterBody(blocks: Block[] | null, s: Strings) {
  if (!blocks) return placeholderBody(s);
  const half = Math.ceil(blocks.length / 2);
  return { left: blocks.slice(0, half), right: blocks.slice(half) };
}
