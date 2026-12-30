import Link from 'next/link';
import { Logo } from './site-header';
import { Year } from './year';
import { getStrings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

/** Wide screens only: on phones the tab bar and the Menu page hold these links. */
export function SiteFooter({ lang }: { lang: Lang }) {
  const s = getStrings(lang);
  const cols = [
    { title: s.gRead, links: [[s.contents, 'contents'], [s.qShort, 'questions'], [s.quran, 'quran'], [s.audio, 'audio']] },
    { title: s.library, links: [[s.library, 'library'], [s.downloads, 'downloads'], [s.settings, 'settings'], [s.printed, 'printed-copy']] },
    { title: s.aboutS, links: [[s.about, 'about'], [s.sources, 'sources'], [s.privacy, 'privacy'], [s.contact, 'contact']] },
  ];

  return (
    <footer className="on-wine no-print mt-24 hidden bg-burgundy text-cream-muted lg:block">
      <div className="wrap grid grid-cols-[1.5fr_repeat(3,1fr)] gap-12 pt-14 pb-10">
        <div className="flex flex-col gap-3">
          <Logo lang={lang} />
          <p className="m-0 max-w-72 text-[15px] leading-relaxed">{s.sub}</p>
          <p className="m-0 text-sm text-gold">{s.noAds}</p>
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-col">
            <h2 className="mb-2 text-sm font-bold text-cream">{col.title}</h2>
            {col.links.map(([label, page]) => (
              <Link key={page} href={`/${lang}/${page}`} className="flex min-h-10 items-center text-[15px] hover:text-cream">
                {label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="border-t border-cream/10">
        <div className="wrap flex min-h-16 items-center justify-between gap-6 font-en text-sm">
          <p dir="ltr" className="m-0">© <Year built={new Date().getFullYear()} /> READ your GOD</p>
          <p dir="ltr" className="m-0">
            Powered by{' '}
            <a href="https://d4dx.co" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-bold text-gold hover:underline">
              D4DX Innovations LLP
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
