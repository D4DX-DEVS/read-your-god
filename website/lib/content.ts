import chaptersJson from '@/content/chapters.json';
import siteJson from '@/content/site.json';
import topicsJson from '@/content/women-topics.json';
import type { Strings } from './i18n';
import { LANG_INFO, type Lang } from './langs';

export type Part = 'front' | 'main' | 'quranSunnah' | 'qa' | 'history' | 'back';

export type Block =
  | { type: 'p'; text: string; note?: number }
  | { type: 'verse'; arabic: string; translation: string; ref: string }
  | { type: 'hadith'; source: string; text: string }
  | { type: 'quote'; text: string; cite: string };

export type Chapter = {
  slug: string;
  part: Part;
  title: Record<Lang, string>;
  /** Languages whose text is not ready yet: the English version is shown instead. */
  notTranslated?: Lang[];
  quranRefs?: string[];
  /** Chapter text per language. When missing, placeholder blocks are shown. */
  body?: Partial<Record<Lang, Block[]>>;
  /** Recording URL per language, for the audio page. */
  audio?: Partial<Record<Lang, string>>;
};

export const chapters = chaptersJson as Chapter[];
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

export const chapterIndex = (slug: string) => chapters.findIndex((c) => c.slug === slug);
export const getChapter = (slug: string) => chapters.find((c) => c.slug === slug);
export const mainChapters = chapters.filter((c) => c.part === 'main');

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

export function viewChapter(ch: Chapter, lang: Lang): ChapterView {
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

export const viewSlugs = (slugs: string[], lang: Lang) =>
  slugs.map((s) => getChapter(s)).filter((c): c is Chapter => !!c).map((c) => viewChapter(c, lang));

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

export function chapterBody(ch: Chapter, lang: Lang, s: Strings) {
  const blocks = ch.body?.[lang] ?? (ch.notTranslated?.includes(lang) ? ch.body?.en : undefined);
  if (!blocks?.length) return placeholderBody(s);
  const half = Math.ceil(blocks.length / 2);
  return { left: blocks.slice(0, half), right: blocks.slice(half) };
}
