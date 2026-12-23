import { ChapterRow } from '@/components/cards';
import { Page, PageHead } from '@/components/page-shell';
import { getBook } from '@/lib/book';
import { PART_LABEL, chapterHref, type Chapter } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('contents');

export default async function ContentsPage({ params }: PageProps<'/[lang]/contents'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { chapters, mainChapters, viewChapter } = await getBook();

  // The other parts, in book order, each with its chapters.
  const groups: { part: Chapter['part']; items: Chapter[] }[] = [];
  for (const ch of chapters) {
    if (ch.part === 'main') continue;
    const last = groups.at(-1);
    if (last?.part === ch.part) last.items.push(ch);
    else groups.push({ part: ch.part, items: [ch] });
  }

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.contents} />
      <div className="grid gap-16 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <section>
          <h2 className="mb-2 text-[15px] font-semibold text-muted">{s.partMain}</h2>
          <ol className="m-0 list-none border-t border-line p-0">
            {mainChapters.map((ch) => {
              const c = viewChapter(ch, lang);
              return (
                <li key={c.slug}>
                  <ChapterRow c={c} num={c.num} href={chapterHref(lang, c.slug)} badge />
                </li>
              );
            })}
          </ol>
        </section>
        <div className="flex flex-col gap-12">
          {groups.map((g) => (
            <section key={g.part + g.items[0].slug}>
              <h2 className="mb-2 text-[15px] font-semibold text-muted">{s[PART_LABEL[g.part]]}</h2>
              <ul className="m-0 list-none border-t border-line p-0">
                {g.items.map((ch) => (
                  <li key={ch.slug}>
                    <ChapterRow c={viewChapter(ch, lang)} href={chapterHref(lang, ch.slug)} badge />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Page>
  );
}
