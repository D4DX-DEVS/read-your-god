'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';
import { field, pill } from './admin-ui';
import { Icon } from './icons';
import { mayLeave } from '@/lib/unsaved';

/** Goes from one chapter's edit screen to another's, staying in the same language. */
export function ChapterSwitcher({ id, lang, chapters }: { id: number; lang: string; chapters: { id: number; title: string }[] }) {
  const router = useRouter();
  const [shown, setShown] = useOptimistic(id);
  const href = (to: number) => `/admin/book/${to}?lang=${lang}`;
  const index = chapters.findIndex((c) => c.id === id);

  const step = (by: -1 | 1) => {
    const label = by < 0 ? 'Previous chapter' : 'Next chapter';
    const to = chapters[index + by];
    const look = `${pill()} min-h-11! shrink-0`;
    const inner = (
      <>
        {by < 0 && <Icon name="arrow" size={20} className="-scale-x-100" />}
        <span className="max-sm:hidden">{by < 0 ? 'Previous' : 'Next'}</span>
        {by > 0 && <Icon name="arrow" size={20} />}
      </>
    );
    return to ? (
      <Link href={href(to.id)} aria-label={label} title={to.title} className={look}>
        {inner}
      </Link>
    ) : (
      <span aria-hidden className={`${look} pointer-events-none opacity-40`}>
        {inner}
      </span>
    );
  };

  return (
    <nav aria-label="Chapters" className="flex items-center gap-2">
      {step(-1)}
      <select
        aria-label="Go to chapter"
        value={shown}
        onChange={(event) => {
          const to = Number(event.target.value);
          if (!mayLeave()) return;
          startTransition(() => {
            setShown(to);
            router.push(href(to));
          });
        }}
        className={`${field} min-h-11 min-w-0 flex-1 font-bold`}
      >
        {chapters.map((c, i) => (
          <option key={c.id} value={c.id}>
            {i + 1}. {c.title}
          </option>
        ))}
      </select>
      {step(1)}
    </nav>
  );
}
