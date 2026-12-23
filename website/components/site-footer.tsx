import Link from 'next/link';
import { BackToTop } from './back-to-top';
import { LangLinks } from './lang-switch';
import { Logo } from './site-header';
import { getStrings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

export function SiteFooter({ lang }: { lang: Lang }) {
  const s = getStrings(lang);
  const L = (label: string, page: string) => ({ label, href: page ? `/${lang}/${page}` : `/${lang}` });
  const cols = [
    { title: s.gRead, links: [L(s.home, ''), L(s.contents, 'contents'), L(s.qShort, 'questions'), L(s.quran, 'quran')] },
    { title: s.getApp, links: [L(s.audio, 'audio'), L(s.downloads, 'downloads'), L(s.languages, 'languages'), L(s.printed, 'printed-copy')] },
    { title: s.about, links: [L(s.about, 'about'), L(s.sources, 'sources'), L(s.privacy, 'privacy'), L(s.contact, 'contact')] },
  ];

  return (
    <footer className="no-print mt-24 bg-night text-paper/75">
      <div className="wrap grid gap-12 pt-16 pb-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-4">
          <Logo lang={lang} light />
          <p className="max-w-80 text-[15px] leading-relaxed">{s.sub}</p>
          <p className="text-sm text-rose">{s.noAds}</p>
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-col">
            <h2 className="mb-2 text-sm font-semibold text-paper">{col.title}</h2>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className="flex min-h-10 items-center text-[15px] hover:text-paper">
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="border-t border-paper/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-4">
          <LangLinks lang={lang} />
          <BackToTop label={s.toTop} />
        </div>
      </div>
    </footer>
  );
}
