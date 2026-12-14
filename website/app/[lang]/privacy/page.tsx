import { BookFrame, PageHead } from '@/components/book-frame';
import { Icon, type IconName } from '@/components/icons';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('privacy');

export default async function PrivacyPage({ params }: PageProps<'/[lang]/privacy'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const points: { t: string; icon: IconName }[] = [
    { t: s.priv1, icon: 'shield' },
    { t: s.priv2, icon: 'mail' },
    { t: s.priv3, icon: 'heart' },
  ];

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.privacy} icon="shield" art="c" />
      <ul className="flex max-w-[820px] flex-col gap-3.5 text-lg leading-loose">
        {points.map((p) => (
          <li key={p.icon} className="flex items-center gap-4 rounded-2xl border border-line bg-white px-6 py-5">
            <span className="flex size-11 flex-none items-center justify-center rounded-full bg-sage text-mauve">
              <Icon name={p.icon} size={22} />
            </span>
            {p.t}
          </li>
        ))}
      </ul>
    </BookFrame>
  );
}
