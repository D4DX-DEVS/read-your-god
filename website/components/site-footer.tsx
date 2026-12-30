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
    <footer className="on-wine no-print mt-10 relative hidden overflow-hidden bg-linear-to-b from-burgundy to-top text-cream-muted lg:block">
      <div aria-hidden="true" className="foot-lattice" />
      <div className="home relative grid grid-cols-[1.5fr_repeat(3,1fr)] gap-10 pt-8 pb-8">
        <div className="flex flex-col gap-3">
          <Logo lang={lang} />
          <Compiler lang={lang} />
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-col border-s-2 border-gold/80 ps-6 xl:ps-10">
            <h2 className="mb-1 text-base font-bold text-cream">{col.title}</h2>
            {col.links.map(([label, page]) => (
              <Link key={page} href={`/${lang}/${page}`} className="flex min-h-8 items-center text-[15px] hover:text-cream">
                {label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="relative">
        <div aria-hidden="true" className="h-0.5 bg-linear-to-r from-transparent via-gold to-transparent" />
        <div className="home flex min-h-16 items-center justify-between gap-6 font-en text-sm">
          <Rights />
        </div>
      </div>
    </footer>
  );
}

const Compiler = ({ lang }: { lang: Lang }) => (
  <p className="m-0 text-[15px]">
    {getStrings(lang).editedBy} <bdi className="ms-1 font-en font-bold whitespace-nowrap">A. A. Manham</bdi>
  </p>
);

const Rights = () => (
  <>
    <p dir="ltr" className="m-0">© <Year built={new Date().getFullYear()} /> READ your GOD</p>
    <p dir="ltr" className="m-0">
      Powered by{' '}
      <a href="https://d4dx.co" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-bold text-wine hover:underline lg:text-gold">
        D4DX Innovations LLP
      </a>
    </p>
  </>
);

/** Phones have no footer: Home ends with its credits. */
export const FootLine = ({ lang }: { lang: Lang }) => (
  <>
    <Compiler lang={lang} />
    <div className="mt-1 font-en">
      <Rights />
    </div>
  </>
);
