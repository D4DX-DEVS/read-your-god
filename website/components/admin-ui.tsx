import type { ReactNode } from 'react';

/** Looks shared by the admin screens. */
export const pill = (active = false) =>
  `flex min-h-10 items-center gap-2 rounded-full px-4 text-[15px] font-bold whitespace-nowrap ${active ? 'bg-wine text-on-wine' : 'border border-edge bg-card text-ink hover:border-wine hover:text-wine'}`;
export const danger = 'flex min-h-10 items-center gap-2 rounded-full px-3.5 text-[15px] font-bold text-rust hover:bg-blush';
export const card = 'rounded-2xl border border-line bg-card shadow-card';
export const field = 'rounded-xl border border-edge bg-white px-3 text-base text-ink outline-0 focus:border-wine focus:ring-1 focus:ring-wine';

/** The page's name with the site's short gold line under it, and its buttons at the end. */
export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h1 className="m-0 text-[28px] leading-tight font-black text-wine after:mt-2 after:block after:h-[3px] after:w-14 after:rounded-full after:bg-gold sm:text-[34px]">{title}</h1>
      {children}
    </div>
  );
}
