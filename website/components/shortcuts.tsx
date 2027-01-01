import Link from 'next/link';
import { Icon, type IconName } from './icons';
import { getStrings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

/** The panel of six shortcuts on Home and Contents. `here` is the page it stands on. */
export function Shortcuts({ lang, here }: { lang: Lang; here?: string }) {
  const s = getStrings(lang);
  const tiles: { label: string; icon: IconName; page: string }[] = [
    { label: s.contents, icon: 'contents-on', page: 'contents' },
    { label: s.search, icon: 'search-on', page: 'search' },
    { label: s.library, icon: 'bookmark-on', page: 'library' },
    { label: s.bookmarks, icon: 'saved', page: 'library?tab=bookmarks' },
    { label: s.notes, icon: 'note-on', page: 'library?tab=notes' },
    { label: s.settings, icon: 'settings', page: 'settings' },
  ];
  return (
    <ul className="m-0 sheet grid list-none grid-cols-3 rounded-[20px]! px-0 py-1 lg:grid-cols-6 lg:py-4 lg:shadow-lg!">
      {tiles.map((x) => (
        <li key={x.icon} className="border-rust/35 max-lg:not-nth-[3n+1]:border-s max-lg:nth-[n+4]:border-t lg:not-first:border-s">
          <Link href={`/${lang}/${x.page}`} aria-current={x.page === here ? 'page' : undefined} className={`flex h-full flex-col items-center justify-center gap-1.5 px-1 py-3.5 text-center font-bold text-ink hover:text-wine aria-[current]:text-wine lg:py-0 ${lang === 'ur' ? 'leading-[1.8]' : 'leading-[1.3]'} ${lang === 'ml' ? 'text-[9px] min-[360px]:text-[11.5px] lg:text-[15px]' : 'text-[14.5px] lg:text-[17px]'}`}>
            <Icon name={x.icon} size={28} className="text-wine" />
            {x.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
