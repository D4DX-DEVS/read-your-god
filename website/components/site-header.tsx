'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './icons';
import { LangMenu } from './lang-switch';
import { pageOf } from '@/lib/routes';
import type { Lang } from '@/lib/langs';

type Labels = Record<'home' | 'contents' | 'search' | 'library' | 'menu' | 'back', string>;

export function Logo({ lang }: { lang: Lang }) {
  return (
    <Link href={`/${lang}`} dir="ltr" className="flex min-h-11 shrink-0 items-center gap-2.5 font-serif text-[21px] font-bold lg:text-[clamp(22px,2.1vw,29px)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small vector file, nothing to optimise */}
      <img src="/art/open-book.svg" alt="" width={34} height={17} className="lg:h-auto lg:w-[clamp(44px,5vw,68px)] drop-shadow-[0_1px_0.5px_rgb(94_10_44/0.7)]" />
      <span className="translate-y-px whitespace-nowrap">READ your GOD</span>
    </Link>
  );
}

/** Phones: controls laid over the page's wave, a way back or, where the app starts, the language. Wide screens: a bar with the main links. */
export function SiteHeader({ lang, t }: { lang: Lang; t: Labels }) {
  const { seg, isChapter } = pageOf(usePathname());
  if (isChapter) return null;
  const starts = seg === '' || seg === 'contents';
  const tab = TABS.some((x) => x.key === seg);

  return (
    <header className={`on-wine site-head no-print inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] lg:border-t-[5px] lg:border-burgundy lg:bg-card lg:text-wine lg:shadow-card ${starts ? 'absolute text-wine lg:sticky' : 'strip text-cream'}`}>
      {/* These pages are light at the top: keeps the phone's white clock readable */}
      {starts && <div aria-hidden="true" className="fixed inset-x-0 top-0 h-[calc(4px+env(safe-area-inset-top))] bg-burgundy lg:hidden" />}
      <div className="wrap flex h-[46px] items-center gap-6 lg:h-[68px] lg:max-w-none lg:gap-4 lg:px-8 xl:px-14">
        {!starts && (
          <Link href={tab ? `/${lang}` : `/${lang}/menu`} aria-label={t.back} className="-ms-3.5 flex size-11 items-center justify-center rounded-full hover:bg-cream/10 lg:hidden">
            <Icon name="arrow" size={24} className="-scale-x-100 rtl:scale-x-100" />
          </Link>
        )}
        <div className={`shrink-0 whitespace-nowrap lg:block ${starts ? 'pt-1 lg:pt-0' : 'hidden'}`}>
          <Logo lang={lang} />
        </div>
        <MainLinks lang={lang} t={t} active={seg || 'home'} />
        <div className={`ms-auto -me-3 lg:ms-0 lg:border-s lg:border-wine/40 lg:ps-4 xl:ps-8 ${starts ? '' : 'hidden lg:block'} ${starts ? 'pt-1 lg:pt-0' : ''}`}>
          <LangMenu lang={lang} outlined />
        </div>
      </div>
    </header>
  );
}

const TABS: { key: 'home' | 'contents' | 'search' | 'library' | 'menu'; icon: IconName; on?: IconName }[] = [
  { key: 'home', icon: 'home', on: 'home-on' },
  { key: 'contents', icon: 'contents', on: 'contents-on' },
  { key: 'search', icon: 'search', on: 'search-on' },
  { key: 'library', icon: 'bookmark', on: 'bookmark-on' },
  { key: 'menu', icon: 'menu' },
];

/** Wide screens: the five main places in a row. `onWine` is for the reader's header. */
export function MainLinks({ lang, t, active, onWine }: { lang: Lang; t: Omit<Labels, 'back'>; active: string; onWine?: boolean }) {
  return (
    <nav aria-label="Main" className="ms-auto hidden items-center gap-1 lg:flex xl:gap-2.5">
      {TABS.map(({ key, icon, on }) => {
        const here = key === active;
        const look = onWine ? (here ? 'bg-gold text-burgundy' : 'hover:bg-cream/10') : here ? 'bg-burgundy text-cream' : 'text-ink hover:bg-mist';
        return (
          <Link
            key={key}
            href={key === 'home' ? `/${lang}` : `/${lang}/${key}`}
            aria-current={here ? (onWine ? 'true' : 'page') : undefined}
            className={`flex min-h-10 items-center gap-2 rounded-full px-3 font-bold whitespace-nowrap xl:px-4 ${lang === 'ml' ? 'text-[13px] xl:text-[14px]' : 'text-[15px] xl:text-base'} ${look}`}
          >
            <Icon name={key === 'menu' ? 'grid' : here && on ? on : icon} size={24} className={`${here || onWine ? '' : 'text-wine'} ${lang === 'ml' ? 'hidden xl:block' : ''}`} />
            {t[key]}
          </Link>
        );
      })}
    </nav>
  );
}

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
