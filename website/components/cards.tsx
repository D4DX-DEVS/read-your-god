import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import { PageNumber } from './page-number';
import type { ChapterView } from '@/lib/content';

export const Chevron = ({ size = 22 }: { size?: number }) => <Icon name="chevron" size={size} className="shrink-0 text-wine rtl:-scale-x-100" />;

export const row = 'sheet flex min-h-[52px] w-full items-center gap-4 px-3.5 py-2 text-start text-base leading-[1.35] text-ink transition-colors hover:border-edge';

/** A card in a list: icon, label, optional value, chevron. */
export function LinkRow({ href, icon, label, value, external }: { href: string; icon: IconName; label: ReactNode; value?: string; external?: boolean }) {
  const body = (
    <>
      <Icon name={icon} size={24} className="shrink-0 text-rust" />
      <span className="flex-1">{label}</span>
      <span className="flex items-center gap-2">
        {value && <span className="text-[15px]">{value}</span>}
        <Chevron />
      </span>
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={row}>
      {body}
    </a>
  ) : (
    <Link href={href} className={row}>
      {body}
    </Link>
  );
}

/** A chapter: number badge (or page icon), title, "EN" when shown in English, page it starts on. */
export function ChapterRow({ c, href }: { c: ChapterView; href: string }) {
  return (
    <Link href={href} className={`${row} min-h-[54px]! gap-2! min-[360px]:gap-3.5! ps-3! pe-2! py-1.5!`}>
      <span dir="ltr" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blush font-en text-[19px] font-black text-wine tabular-nums">
        {c.num ?? <Icon name="file" size={22} />}
      </span>
      <span dir={c.dir} className={`title-face min-w-0 flex-1 text-[16px] font-bold ${c.dir === 'rtl' ? 'leading-[1.9]' : 'leading-[1.3]'} ${c.font}`}>
        {c.title}
      </span>
      <span className="flex items-center gap-0.5 font-en text-[15px] text-wine tabular-nums">
        {!c.translated && <span className="pe-1.5">EN</span>}
        <PageNumber slug={c.slug} />
        <Chevron />
      </span>
    </Link>
  );
}

export function CardList({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <ul className={`m-0 flex list-none flex-col gap-2 p-0 ${className}`}>{children}</ul>;
}
