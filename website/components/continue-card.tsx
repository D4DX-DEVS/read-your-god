'use client';

import Link from 'next/link';
import { Chevron } from './cards';
import { Icon } from './icons';
import { usePlace } from '@/lib/store';

/** Back to the last open page, or into the first chapter for a new reader. */
export function ContinueCard({ lang, titles, first, start, cont }: { lang: string; titles: Record<string, string>; first: string; start: string; cont: string }) {
  const place = usePlace();
  const known = place && titles[place.slug] ? place : null;
  const slug = known?.slug ?? first;
  return (
    <Link href={`/${lang}/${slug}`} className="sheet flex items-center gap-3.5 rounded-[22px]! p-2.5 text-ink hover:border-edge">
      <span className="flex h-12 w-[74px] shrink-0 items-center justify-center rounded-[14px] bg-burgundy text-gold">
        <Icon name="quran" size={30} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-lg leading-[1.3] font-bold text-wine">{known ? cont : start}</span>
        <span className="hidden truncate text-sm text-muted lg:block">{titles[slug]}</span>
      </span>
      <Chevron size={32} />
    </Link>
  );
}
