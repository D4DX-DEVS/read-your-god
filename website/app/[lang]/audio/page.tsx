import { AudioPlayer } from '@/components/audio-player';
import { Page, PageHead } from '@/components/page-shell';
import { getBook } from '@/lib/book';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';
import { LANG_INFO } from '@/lib/langs';

export const generateMetadata = titleFrom('audio');

export default async function AudioPage({ params }: PageProps<'/[lang]/audio'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const { mainChapters, viewChapter } = await getBook();
  const tracks = mainChapters.map((ch) => {
    const c = viewChapter(ch, lang);
    return { slug: c.slug, title: c.title, dir: c.dir, font: c.font, src: ch.audio?.[lang] };
  });

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.audio} />
      <AudioPlayer tracks={tracks} heading={LANG_INFO[lang].native} />
    </Page>
  );
}
