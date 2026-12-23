'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { LANGS, LANG_INFO, type Lang } from '@/lib/langs';

/** Same page in another language. */
function useLangHref() {
  const rest = usePathname().split('/').slice(2).join('/');
  return (l: Lang) => `/${l}${rest ? '/' + rest : ''}`;
}

/** Header: a compact menu showing the current language, opening the other three. */
export function LangMenu({ lang }: { lang: Lang }) {
  const href = useLangHref();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(!open)}
        className={`flex min-h-10 items-center gap-2 rounded-[10px] px-3 text-[15px] font-medium text-ink hover:bg-mist ${LANG_INFO[lang].font}`}
      >
        <Icon name="globe" size={18} className="text-muted" />
        <span className="sm:hidden">{LANG_INFO[lang].short}</span>
        <span className="hidden sm:inline">{LANG_INFO[lang].native}</span>
        <Icon name="down" size={16} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="absolute end-0 top-full z-10 mt-2 min-w-44 rounded-2xl border border-line bg-paper p-1.5 shadow-[0_12px_32px_rgba(36,23,36,0.12)]">
          {LANGS.map((l) => (
            <li key={l}>
              <Link
                href={href(l)}
                hrefLang={l}
                lang={l}
                aria-current={l === lang ? 'true' : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center justify-between gap-4 rounded-[10px] px-3 text-base hover:bg-mist ${LANG_INFO[l].font} ${
                  l === lang ? 'font-semibold text-plum' : 'text-ink'
                }`}
              >
                {LANG_INFO[l].native}
                {l === lang && <Icon name="check" size={16} />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Footer: all four languages as plain links. */
export function LangLinks({ lang }: { lang: Lang }) {
  const href = useLangHref();
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {LANGS.map((l) => (
        <li key={l}>
          <Link
            href={href(l)}
            hrefLang={l}
            lang={l}
            aria-current={l === lang ? 'true' : undefined}
            className={`flex min-h-11 items-center text-[15px] ${LANG_INFO[l].font} ${l === lang ? 'text-rose' : 'text-paper/75 hover:text-paper'}`}
          >
            {LANG_INFO[l].native}
          </Link>
        </li>
      ))}
    </ul>
  );
}
