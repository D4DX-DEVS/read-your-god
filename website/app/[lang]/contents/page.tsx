import { CardList, ChapterRow } from '@/components/cards';
import { Artwork, Edge, Page, SectionHead, Strip } from '@/components/page-shell';
import { Shortcuts } from '@/components/shortcuts';
import { getBook } from '@/lib/book';
import type { IconName } from '@/components/icons';
import { PART_LABEL, chapterHref, type Chapter } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

const PART_ICON: Partial<Record<Chapter['part'], IconName>> = { main: 'chapters', quranSunnah: 'book', qa: 'qa', history: 'history', back: 'shelf' };

export const generateMetadata = titleFrom('contents');

export default async function ContentsPage({ params }: PageProps<'/[lang]/contents'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, viewChapter } = await getBook();

  // The parts in book order, each with its chapters.
  const groups: { part: Chapter['part']; items: Chapter[] }[] = [];
  for (const ch of chapters) {
    const last = groups.at(-1);
    if (last?.part === ch.part) last.items.push(ch);
    else groups.push({ part: ch.part, items: [ch] });
  }

  return (
    <>
      {/* The open book sits on the hill; the title is on the paper below it. */}
      <div className="wine-top pin relative z-20">
        <Edge shape="hill" dip={74} />
        <Strip />
        <div className="relative flex h-[62px] items-center justify-center">
          <Artwork name="open-book" className="h-auto w-[118px]" />
        </div>
        <h1 className="display relative m-0 flex h-[52px] items-center justify-center pb-1.5 text-[length:var(--title)] text-wine">{s.contents}</h1>
      </div>
      <Page>
        <div className="mb-3 lg:mb-8">
          <Shortcuts lang={lang} here="contents" />
        </div>
        <div className="gap-10 lg:columns-2">
          {groups.map((g) => (
            <section key={g.part + g.items[0].slug} className="lg:mb-7">
              <div className="break-after-avoid">
                <SectionHead title={s[PART_LABEL[g.part]]} icon={PART_ICON[g.part]} />
              </div>
              <CardList>
                {g.items.map((ch) => (
                  <li key={ch.slug} className="break-inside-avoid">
                    <ChapterRow c={viewChapter(ch, lang)} href={chapterHref(lang, ch.slug)} />
                  </li>
                ))}
              </CardList>
            </section>
          ))}
        </div>
      </Page>
    </>
  );
}
