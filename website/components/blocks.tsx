import type { Block } from '@/lib/content';
import type { Strings } from '@/lib/i18n';

/** "www.example.org" -> "example.org"; the address itself if it cannot be parsed. */
function hostOf(href: string) {
  try {
    return new URL(href).host.replace(/^www\./, '');
  } catch {
    return href;
  }
}

/** Words set into the text itself, in the language of the text. */
export const WORDS = ['appName', 'quranWord', 'hsBukhari', 'hsBukhariMuslim', 'hsMajah', 'hsMuslim', 'hsTirmidhi'] as const;
export type Words = Pick<Strings, (typeof WORDS)[number]>;
const HADITH: Record<string, keyof Words> = {
  'Al-Bukhari': 'hsBukhari',
  'Al-Bukhari and Muslim': 'hsBukhariMuslim',
  'Ibn Majah': 'hsMajah',
  'Sahih Muslim': 'hsMuslim',
  Tirmidhi: 'hsTirmidhi',
};

/** Typeset quotes, as printed. Same length, so places in the text do not shift. */
const curly = (s: string) =>
  s.replace(/["']/g, (q, i: number) => {
    const opens = i === 0 || ' \n(["\'‘“—-'.includes(s[i - 1]);
    return q === '"' ? (opens ? '“' : '”') : opens ? '‘' : '’';
  });
const NUMBER = /^[0-9०-९۰-۹٠-٩]{1,2}[.)]\s+/;

/** Chapters the printed book gives a page of their own. */
const PLATES: Record<string, 'title' | 'dedication' | 'verse'> = { 'title-page': 'title', dedication: 'dedication', 'righteousness-defined-quran': 'verse' };

type Head = { slug: string; title: string; dir: 'ltr' | 'rtl'; lang: string; note: string };

/**
 * A chapter set like the printed book: title, notice, then its blocks. Each block is one element with
 * `data-b` = its position: the reader finds places, highlights and notes by it, so its own text must come
 * first inside it. `hidden` is the copy that is only measured: it must not take the real one's ids.
 */
export function ChapterText({ c, words, uiLang, blocks, hidden }: { c: Head; words: Words; uiLang: string; blocks: Block[]; hidden?: boolean }) {
  const set = c.lang === 'en' ? curly : (x: string) => x;
  const note = c.note && (
    <p lang={uiLang} dir="auto" className="chapter-note">
      {c.note}
    </p>
  );
  const plate = PLATES[c.slug];
  if (plate) {
    const Title = hidden ? 'div' : 'h1';
    const text = blocks.map((b, i) => (
      <p key={i} data-b={i} id={hidden ? undefined : `b${i}`} className={`m-0 ${b.type === 'h' ? 'font-black' : ''}`}>
        {'text' in b ? set(b.text) : 'translation' in b ? set(b.translation) : ''}
      </p>
    ));
    return (
      <>
        {/* on two-page spreads these two sit on the right, as printed */}
        {plate !== 'verse' && <div className="facing" />}
        <div className={`plate plate-${plate}`}>
          <div className="plate-in">
            {plate === 'title' ? (
              <Title className="m-0">
                {c.lang === 'en' ? <span role="img" aria-label={words.appName} className="plate-name" /> : <span className="chapter-title block">{words.appName}</span>}
                {c.lang === 'en' && <span className="block text-[0.95em] font-black text-muted">A Must Read for ALL</span>}
              </Title>
            ) : (
              // the reference is printed under the verse, not in the heading
              <Title className="chapter-title">{c.title.replace(/\s*\(.*\)$/, '')}</Title>
            )}
            {text}
            {note}
          </div>
        </div>
      </>
    );
  }
  const indent = c.dir === 'ltr' ? 'indent-[1.4em]' : '';
  return (
    <>
      <header className="chapter-head">
        {/* the measured copy must not add a second h1 to the page */}
        {hidden ? <div className="chapter-title">{c.title}</div> : <h1 className="chapter-title">{c.title}</h1>}
        {note}
      </header>
      {blocks.map((b, i) => {
        const at = { 'data-b': i, id: hidden ? undefined : `b${i}` };
        switch (b.type) {
          case 'p':
            return (
              <p key={i} {...at} className={`para ${indent}`}>
                {set(b.text)}
                {b.note && <sup dir="ltr" className="ms-1 font-en text-[0.6em] font-bold text-rust">{b.note}</sup>}
              </p>
            );
          case 'h':
            return (
              <h2 key={i} {...at} className="head break-inside-avoid break-after-avoid font-black">
                {set(b.text)}
              </h2>
            );
          case 'li': {
            const n = NUMBER.exec(b.text)?.[0];
            return (
              <p key={i} {...at} data-n={n?.trim() ?? '•'} className={`item ${n ? 'ps-[1.5em]' : 'ps-[1em]'}`}>
                {set(b.text.slice(n?.length ?? 0))}
                {b.href && (
                  <a href={b.href} dir="ltr" rel="noopener noreferrer" target="_blank" className="ms-2 font-en text-[0.85em] font-bold text-wine underline underline-offset-4">
                    {hostOf(b.href)}
                  </a>
                )}
              </p>
            );
          }
          case 'credit':
            return (
              <p key={i} {...at} className="credit">
                {set(b.text)}
              </p>
            );
          case 'verse': {
            const centred = b.translation.includes('\n');
            const listed = blocks[i - 1]?.type === 'verse' || (i === 0 && blocks[1]?.type === 'verse');
            return (
              <figure key={i} {...at} className={`${listed ? 'apart' : 'para'} ${centred ? 'text-center! whitespace-pre-line' : listed ? '' : indent}`}>
                {set(b.translation)}
                {b.ref && (
                  <span>
                    {centred ? '\n' : ' '}[{words.quranWord}, <bdi dir="ltr">{b.ref}</bdi>]
                  </span>
                )}
                {b.arabic && <span dir="rtl" lang="ar" className="block text-center font-arabic text-[1.6em] leading-[1.8]">{b.arabic}</span>}
              </figure>
            );
          }
          case 'hadith':
            return (
              <figure key={i} {...at} className="apart">
                {set(b.text)}
                {b.source && ` (${HADITH[b.source] ? words[HADITH[b.source]] : b.source})`}
              </figure>
            );
          case 'quote':
            return (
              <figure key={i} {...at} className="apart italic">
                {set(b.text)}
                <span className="block text-[0.8em] text-muted">{b.cite}</span>
              </figure>
            );
        }
      })}
    </>
  );
}
