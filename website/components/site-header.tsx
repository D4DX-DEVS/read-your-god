'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { LangMenu } from './lang-switch';
import { PAGES } from '@/lib/routes';
import type { Lang } from '@/lib/langs';

type NavKey = 'contents' | 'questions' | 'quran' | 'audio' | 'downloads';
const NAV: NavKey[] = ['contents', 'questions', 'quran', 'audio', 'downloads'];

type Props = { lang: Lang; search: string; nav: Record<NavKey, string> };

export function Logo({ lang, light }: { lang: Lang; light?: boolean }) {
  return (
    <Link href={`/${lang}`} className="flex min-h-11 shrink-0 items-center gap-2.5">
      <span className={`flex size-8 items-center justify-center rounded-[9px] ${light ? 'bg-paper/10' : 'bg-plum'}`}>
        <Icon name="book" size={18} stroke="#D9A58F" />
      </span>
      <span dir="ltr" className={`font-serif text-[19px] font-semibold tracking-[-0.01em] [font-variation-settings:'SOFT'_100] ${light ? 'text-paper' : 'text-ink'}`}>
        READ your GOD
      </span>
    </Link>
  );
}

/** Sticky header: hides while scrolling down, comes back on the way up, shows reading progress on chapters. */
export function SiteHeader({ lang, search, nav }: Props) {
  const seg = usePathname().split('/')[2] ?? '';
  const isChapter = seg !== '' && !(PAGES as readonly string[]).includes(seg);
  const active = isChapter ? 'contents' : seg;

  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const prev = lastY.current;
      setHidden((h) => (y > 240 && y > prev + 4 ? true : y < prev - 4 ? false : h));
      setProgress(Math.min(100, Math.round((y / max) * 100)));
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = NAV.map((key) => (
    <Link
      key={key}
      href={`/${lang}/${key}`}
      aria-current={active === key ? 'page' : undefined}
      className={`relative flex min-h-11 shrink-0 items-center text-[15px] whitespace-nowrap transition-colors ${
        active === key
          ? 'font-semibold text-ink after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-plum'
          : 'text-muted hover:text-ink'
      }`}
    >
      {nav[key]}
    </Link>
  ));

  return (
    <header
      className={`no-print sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-md transition-transform duration-300 ${hidden ? '-translate-y-full' : ''}`}
    >
      <div className="wrap flex h-16 items-center gap-6 xl:gap-10">
        <Logo lang={lang} />
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-7">
          {links}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <Link
            href={`/${lang}/search`}
            aria-label={search}
            title={search}
            aria-current={seg === 'search' ? 'page' : undefined}
            className={`flex size-10 items-center justify-center rounded-[10px] hover:bg-mist ${seg === 'search' ? 'bg-mist text-plum' : 'text-ink'}`}
          >
            <Icon name="search" size={20} />
          </Link>
          <LangMenu lang={lang} />
        </div>
      </div>
      <nav aria-label="Main" className="wrap flex gap-6 overflow-x-auto [scrollbar-width:none] lg:hidden">
        {links}
      </nav>
      {isChapter && (
        <div className="absolute inset-x-0 -bottom-px h-0.5" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-rose" style={{ width: `${progress}%` }} />
        </div>
      )}
    </header>
  );
}
