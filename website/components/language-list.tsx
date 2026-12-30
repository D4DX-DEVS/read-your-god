'use client';

import Link from 'next/link';
import { useLangHref } from './lang-switch';
import { LANGS, LANG_INFO, type Lang } from '@/lib/langs';

/** The four languages, each in its own script, marked like radio buttons. Stays on the same page. */
export function LanguageList({ lang }: { lang: Lang }) {
  const href = useLangHref();
  return (
    <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-4">
      {LANGS.map((l) => {
        const on = l === lang;
        return (
          <li key={l}>
            <Link href={href(l)} hrefLang={l} lang={l} dir={LANG_INFO[l].dir} aria-current={on ? 'true' : undefined} className={`sheet flex min-h-15 items-center justify-between px-4 text-lg text-ink hover:border-edge ${LANG_INFO[l].font} ${on ? 'font-bold' : ''}`}>
              {LANG_INFO[l].native}
              <span aria-hidden="true" className={`flex size-5.5 items-center justify-center rounded-full border-2 ${on ? 'border-wine' : 'border-edge'}`}>
                {on && <span className="size-2.5 rounded-full bg-wine" />}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
