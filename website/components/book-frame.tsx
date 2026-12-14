import Link from 'next/link';
import type { ReactNode } from 'react';
import { Art, Icon, type IconName } from './icons';
import type { ArtId } from '@/lib/content';

/**
 * The page every screen sits on: a closed book with a spine (variant "page"/"home"),
 * or an open two-page spread for chapters (variant "spread").
 */
export function BookFrame({ variant = 'page', children }: { variant?: 'page' | 'home' | 'spread'; children: ReactNode }) {
  const spread = variant === 'spread';
  return (
    <div className={`wrap flex-1 pb-16 ${variant === 'home' ? 'pt-12' : 'pt-10'}`}>
      <div
        className={`relative min-h-[560px] rounded-md bg-paper px-5 pt-8 pb-16 text-ink sm:px-14 sm:pt-12 ${
          spread ? 'page-edge-both' : 'page-edge border-s-[22px] border-plum'
        }`}
      >
        {spread ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[70px] -translate-x-1/2 bg-[linear-gradient(to_right,rgba(0,0,0,0),rgba(36,23,36,0.12),rgba(0,0,0,0))] min-[1000px]:block"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -start-[22px] w-[22px] bg-[repeating-linear-gradient(0deg,transparent_0_70px,#D9A58F_70px_74px)]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute -top-2 end-[90px] h-[100px] w-[30px] bg-rose shadow-[0_4px_8px_rgba(0,0,0,0.2)] [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute end-0 bottom-0 size-[60px] rounded-tl-[10px] bg-[linear-gradient(135deg,#FFFBF8_50%,#D9CCC6_50%)] shadow-[-4px_-4px_10px_rgba(0,0,0,0.12)] rtl:-scale-x-100"
        />
        {children}
      </div>
    </div>
  );
}

/** Breadcrumb, title with icon and a banner illustration for inner pages. */
export function PageHead({
  lang,
  homeLabel,
  title,
  icon,
  art,
}: {
  lang: string;
  homeLabel: string;
  title: string;
  icon: IconName;
  art: ArtId;
}) {
  return (
    <div className="mb-8 flex flex-col gap-[18px]">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href={`/${lang}`} className="flex min-h-11 items-center font-bold text-plum">
          {homeLabel}
        </Link>
        <span>/</span>
        <span>{title}</span>
      </nav>
      <h1 className="m-0 flex items-center gap-4 font-head text-[length:var(--h1)] leading-[1.35] font-bold text-plum">
        <span className="flex size-14 flex-none items-center justify-center rounded-2xl bg-peach text-rust">
          <Icon name={icon} size={30} />
        </span>
        {title}
      </h1>
      <div className="h-[120px] overflow-hidden rounded-2xl">
        <Art id={art} />
      </div>
    </div>
  );
}
