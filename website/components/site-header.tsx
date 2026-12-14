'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from './icons';
import { LangSwitch } from './lang-switch';
import { changeFontSize } from '@/lib/reader-prefs';
import { PAGES } from '@/lib/routes';
import type { Lang } from '@/lib/langs';

type NavKey = 'home' | 'contents' | 'questions' | 'quran' | 'audio' | 'downloads';
const NAV: [NavKey, IconName][] = [
  ['home', 'home'],
  ['contents', 'book'],
  ['questions', 'help'],
  ['quran', 'quran'],
  ['audio', 'headphones'],
  ['downloads', 'download'],
];

type Props = { lang: Lang; noAds: string; search: string; nav: Record<NavKey, string> };

/** Sticky header: compacts after scrolling a little, hides while scrolling down, shows reading progress on chapters. */
export function SiteHeader({ lang, noAds, search, nav }: Props) {
  const router = useRouter();
  const seg = usePathname().split('/')[2] ?? '';
  const isChapter = seg !== '' && !(PAGES as readonly string[]).includes(seg);
  const active = seg === '' ? 'home' : isChapter || seg === 'search' ? 'contents' : seg;

  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const prev = lastY.current;
      setCompact(y > 40);
      setHidden((h) => (y > 240 && y > prev + 4 ? true : y < prev - 4 ? false : h));
      setProgress(Math.min(100, Math.round((y / max) * 100)));
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const onSearch = (value: string) => {
    const q = value.trim();
    if (!q) return;
    const url = `/${lang}/search?q=${encodeURIComponent(q)}`;
    if (seg === 'search') router.replace(url);
    else router.push(url);
  };

  return (
    <header
      className={`no-print sticky top-0 z-50 bg-paper shadow-[0_6px_24px_rgba(36,23,36,0.12)] transition-transform duration-250 ${hidden ? '-translate-y-[110%]' : ''}`}
    >
      {!compact && (
        <div className="bg-night text-[13px] text-sand">
          <div className="wrap flex flex-wrap items-center justify-between gap-2 py-1.5">
            <div className="flex items-center gap-2">
              <Icon name="sparkle" size={16} stroke="#D9A58F" />
              {noAds}
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => changeFontSize(-1)} aria-label="A−" className="flex min-h-8 min-w-8 items-center justify-center">
                <Icon name="text" size={16} />−
              </button>
              <button type="button" onClick={() => changeFontSize(1)} aria-label="A+" className="flex min-h-8 min-w-8 items-center justify-center">
                <Icon name="text" size={16} />+
              </button>
              <Link href={`/${lang}/contact`} className="flex min-h-8 items-center gap-1.5 px-2.5">
                <Icon name="chat" size={16} />
                WhatsApp
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className={`wrap flex flex-col gap-0.5 transition-[padding] duration-250 ${compact ? 'py-1' : 'py-3'}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2.5">
          <Link href={`/${lang}`} className="flex min-h-11 items-center gap-2.5">
            <span className="flex size-[38px] items-center justify-center rounded-[10px] bg-plum">
              <Icon name="book" size={22} stroke="#D9A58F" />
            </span>
            <span dir="ltr" className="font-serif text-lg font-bold text-plum">
              READ your GOD
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                onSearch(new FormData(e.currentTarget).get('q')?.toString() ?? '');
              }}
            >
              <label className="flex min-h-11 w-[170px] items-center gap-2 rounded-[22px] bg-mist px-3.5">
                <Icon name="search" size={18} stroke="#6B5868" />
                <input
                  name="q"
                  type="search"
                  aria-label={search}
                  placeholder={search}
                  onChange={(e) => onSearch(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-0"
                />
              </label>
            </form>
            <LangSwitch lang={lang} variant="header" />
          </div>
        </div>
        <nav className="flex flex-wrap items-center gap-0.5 border-t border-line pt-1">
          {NAV.map(([key, icon]) => (
            <Link
              key={key}
              href={key === 'home' ? `/${lang}` : `/${lang}/${key}`}
              aria-current={active === key ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-1.5 rounded-[22px] px-3 text-sm font-medium ${active === key ? 'bg-plum text-white' : 'text-ink'}`}
            >
              <Icon name={icon} size={18} />
              {nav[key]}
            </Link>
          ))}
        </nav>
      </div>

      {isChapter && (
        <div className="h-1 bg-line" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-1 bg-rose" style={{ width: `${progress}%` }} />
        </div>
      )}
    </header>
  );
}
