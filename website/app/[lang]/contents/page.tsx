import { CardList, ChapterRow } from '@/components/cards';
import { HomeHero } from '@/components/home-hero';
import { SectionHead } from '@/components/page-shell';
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
      <HomeHero lang={lang} title={s.contents} />
      <div className="home relative -mt-[34px] flex-1 pb-6 lg:pb-10">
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
      </div>
    </>
  );
}
