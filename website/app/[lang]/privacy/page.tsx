import { Icon, type IconName } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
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
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.privacy} />
      <ul className="m-0 max-w-3xl list-none border-t border-line p-0">
        {points.map((p) => (
          <li key={p.icon} className="flex items-start gap-5 border-b border-line py-6">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sage text-moss">
              <Icon name={p.icon} size={21} />
            </span>
            <span className="pt-2 text-lg leading-relaxed text-ink">{p.t}</span>
          </li>
        ))}
      </ul>
    </Page>
  );
}
