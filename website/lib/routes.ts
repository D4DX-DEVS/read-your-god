/** First path segments under /[lang] that are pages, not chapter slugs. */
export const PAGES = [
  'contents', 'questions', 'quran', 'audio', 'downloads', 'search', 'library', 'menu', 'settings',
  'languages', 'about', 'sources', 'contact', 'printed-copy', 'privacy',
] as const;

/** The page part of a path, and whether it is a chapter (which has the reader's own bars). */
export function pageOf(pathname: string) {
  const seg = pathname.split('/')[2] ?? '';
  return { seg, isChapter: seg !== '' && !(PAGES as readonly string[]).includes(seg) };
}
