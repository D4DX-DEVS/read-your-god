import { CardList } from '@/components/cards';
import { Icon, type IconName } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';

export const generateMetadata = titleFrom('privacy');

export default async function PrivacyPage({ params }: PageProps<'/[lang]/privacy'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const points: [string, IconName][] = [
    [s.priv1, 'shield'],
    [s.priv2, 'mail'],
    [s.priv3, 'heart'],
  ];

  return (
    <>
      <PageHead title={s.privacy} />
      <Page narrow>
        <CardList>
          {points.map(([text, icon]) => (
            <li key={icon} className="sheet flex items-start gap-4 p-4.5">
              <Icon name={icon} size={23} className="mt-0.5 shrink-0 text-rust" />
              <span className="text-[17px] leading-relaxed">{text}</span>
            </li>
          ))}
        </CardList>
      </Page>
    </>
  );
}
