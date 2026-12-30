'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './icons';
import { LangMenu } from './lang-switch';
import { pageOf } from '@/lib/routes';
import type { Lang } from '@/lib/langs';

type Labels = Record<'home' | 'contents' | 'questions' | 'quran' | 'search' | 'library' | 'menu' | 'back', string>;

export function Logo({ lang }: { lang: Lang }) {
  return (
    <Link href={`/${lang}`} dir="ltr" className="flex min-h-11 shrink-0 items-center gap-2.5 font-serif text-[21px] font-bold text-cream">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small vector file, nothing to optimise */}
      <img src="/art/open-book.svg" alt="" width={34} height={17} />
      <span className="translate-y-px">READ your GOD</span>
    </Link>
  );
}

/** Phones: controls laid over the page's wave, a way back or, where the app starts, the language. Wide screens: a bar with the main links. */
export function SiteHeader({ lang, t }: { lang: Lang; t: Labels }) {
  const { seg, isChapter } = pageOf(usePathname());
  if (isChapter) return null;
  const starts = seg === '' || seg === 'contents';
  const tab = TABS.some((x) => x.key === seg);
  const nav = ['contents', 'questions', 'quran', 'search', 'library', 'menu'] as const;

  return (
    <header className={`on-wine no-print inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] text-cream lg:bg-top ${seg === '' ? 'absolute lg:sticky' : 'strip'}`}>
      <div className="wrap flex h-[46px] items-center gap-6 lg:h-16 lg:max-w-none lg:gap-4 lg:px-8 xl:gap-6">
        {!starts && (
          <Link href={tab ? `/${lang}` : `/${lang}/menu`} aria-label={t.back} className="-ms-3.5 flex size-11 items-center justify-center rounded-full hover:bg-cream/10 lg:hidden">
            <Icon name="arrow" size={24} className="-scale-x-100 rtl:scale-x-100" />
          </Link>
        )}
        <div className="hidden shrink-0 whitespace-nowrap lg:block">
          <Logo lang={lang} />
        </div>
        <nav aria-label="Main" className="ms-auto hidden items-center gap-3 lg:flex xl:gap-6">
          {nav.map((key) => (
            <Link
              key={key}
              href={`/${lang}/${key}`}
              aria-current={seg === key ? 'page' : undefined}
              className={`flex min-h-11 items-center border-b-2 text-[15px] whitespace-nowrap ${
                seg === key ? 'border-gold font-bold text-cream' : 'border-transparent text-cream-muted hover:text-cream'
              }`}
            >
              {t[key]}
            </Link>
          ))}
        </nav>
        <div className={`ms-auto -me-3 lg:ms-0 ${starts ? '' : 'hidden lg:block'}`}>
          <LangMenu lang={lang} />
        </div>
      </div>
    </header>
  );
}

const TABS: { key: 'home' | 'contents' | 'search' | 'library' | 'menu'; icon: IconName; on?: IconName }[] = [
  { key: 'home', icon: 'home', on: 'home-on' },
  { key: 'contents', icon: 'contents', on: 'contents-on' },
  { key: 'search', icon: 'search' },
  { key: 'library', icon: 'bookmark', on: 'bookmark-on' },
  { key: 'menu', icon: 'menu' },
];

/** Phones and tablets: the five main places, at the thumb. */
export function TabBar({ lang, t }: { lang: Lang; t: Labels }) {
  const { seg, isChapter } = pageOf(usePathname());
  if (isChapter) return null;
  const active = seg === '' ? 'home' : TABS.some((x) => x.key === seg) ? seg : 'menu';
  return (
    <nav aria-label="Main" className="on-wine no-print fixed inset-x-0 bottom-0 z-40 rounded-t-[24px] bg-burgundy shadow-[0_-3px_14px_rgb(58_6_24/0.2)] pb-[env(safe-area-inset-bottom)] text-cream lg:hidden">
      <ul className="mx-auto flex max-w-xl px-1.5">
        {TABS.map(({ key, icon, on: filled }) => {
          const on = key === active;
          return (
            <li key={key} className="min-w-0 flex-1">
              <Link
                href={key === 'home' ? `/${lang}` : `/${lang}/${key}`}
                aria-current={on ? 'page' : undefined}
                className={`flex h-[68px] flex-col items-center justify-center gap-1 text-[11.5px] leading-tight ${on ? 'font-bold' : ''}`}
              >
                <span className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors ${on ? 'bg-gold text-burgundy' : ''}`}>
                  <Icon name={on ? (filled ?? icon) : icon} size={23} />
                </span>
                <span className="max-w-full truncate">{t[key]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Hides the footer while reading a chapter. */
export function NotInReader({ children }: { children: React.ReactNode }) {
  return pageOf(usePathname()).isChapter ? null : children;
}
