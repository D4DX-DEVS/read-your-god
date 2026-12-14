'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LANGS, LANG_INFO, type Lang } from '@/lib/langs';

/** Language pills that keep the reader on the same page in the other language. */
export function LangSwitch({ lang, variant }: { lang: Lang; variant: 'header' | 'footer' }) {
  const rest = usePathname().split('/').slice(2).join('/');
  const header = variant === 'header';
  return (
    <div dir="ltr" className={header ? 'flex gap-0.5 rounded-[22px] bg-mist p-[3px]' : 'flex flex-wrap gap-1.5'}>
      {LANGS.map((l) => {
        const on = l === lang;
        const cls = header
          ? `flex min-h-[38px] items-center rounded-[19px] px-[11px] text-[13px] font-bold ${on ? 'bg-plum text-white' : 'text-ink'}`
          : `flex min-h-11 items-center rounded-[22px] border border-white/25 px-3.5 text-[13px] font-bold text-blush ${on ? 'bg-plum' : ''}`;
        return (
          <Link
            key={l}
            href={`/${l}${rest ? '/' + rest : ''}`}
            hrefLang={l}
            aria-label={LANG_INFO[l].native}
            aria-current={on ? 'true' : undefined}
            className={`${cls} ${LANG_INFO[l].font}`}
          >
            {header ? LANG_INFO[l].short : LANG_INFO[l].native}
          </Link>
        );
      })}
    </div>
  );
}
