import Link from 'next/link';
import { Icon } from './icons';
import { LangSwitch } from './lang-switch';
import { BackToTop } from './back-to-top';
import { getStrings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

const SPINE_H = [26, 38, 30, 42, 34, 28];
const SPINE_C = ['#4A2F47', '#4A2F47', '#6B3F5E', '#6B3F5E', '#8F4F3C', '#E3B7A3'];

export function SiteFooter({ lang }: { lang: Lang }) {
  const s = getStrings(lang);
  const L = (label: string, page: string) => ({ label, href: page ? `/${lang}/${page}` : `/${lang}` });
  const cols = [
    { title: s.gRead, links: [L(s.home, ''), L(s.contents, 'contents'), L(s.qShort, 'questions'), L(s.quran, 'quran')] },
    { title: s.getApp, links: [L(s.audio, 'audio'), L(s.downloads, 'downloads'), L(s.languages, 'languages'), L(s.printed, 'printed-copy')] },
    { title: s.about, links: [L(s.about, 'about'), L(s.sources, 'sources'), L(s.privacy, 'privacy'), L(s.contact, 'contact')] },
  ];

  return (
    <footer className="no-print relative mt-2 bg-night text-sand">
      <div dir="ltr" aria-hidden="true" className="wrap flex h-11 items-end gap-1.5 overflow-hidden">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="block w-[26px] rounded-t-[3px]" style={{ height: SPINE_H[i % 6], background: SPINE_C[i % 6] }} />
        ))}
      </div>
      <div className="border-t-[6px] border-rust" />
      <div className="wrap flex flex-wrap justify-between gap-x-12 gap-y-9 pt-12 pb-6">
        <div className="flex flex-[1_1_280px] flex-col gap-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-[10px] bg-plum">
              <Icon name="book" size={22} stroke="#D9A58F" />
            </span>
            <span dir="ltr" className="font-serif text-xl font-bold text-blush">
              READ your GOD
            </span>
          </div>
          <p className="max-w-[320px] text-[15px] leading-[1.9]">{s.sub}</p>
          <LangSwitch lang={lang} variant="footer" />
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-[0_1_190px] flex-col gap-1">
            <div className="mb-2 text-[13px] font-bold tracking-[1.5px] text-rose uppercase">{col.title}</div>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className="flex min-h-11 items-center text-[15px]">
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="border-t border-white/12">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-[18px] text-sm">
          <div className="flex items-center gap-2">
            <Icon name="heart" size={18} stroke="#D9A58F" />
            READ your GOD · {s.noAds}
          </div>
          <BackToTop label={s.toTop} />
        </div>
      </div>
    </footer>
  );
}
