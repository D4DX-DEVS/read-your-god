'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { LANGS, LANG_INFO, type Lang } from '@/lib/langs';

/** Same page in another language. */
export function useLangHref() {
  const rest = usePathname().split('/').slice(2).join('/');
  return (l: Lang) => `/${l}${rest ? '/' + rest : ''}`;
}

/** A menu under its button: closes on a click elsewhere and on Escape. Put `box` around both. */
export function useDropdown() {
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
  return { box, open, setOpen };
}

/** Header: a compact menu showing the current language, opening the other three. */
export function LangMenu({ lang, outlined }: { lang: Lang; outlined?: boolean }) {
  const href = useLangHref();
  const { box, open, setOpen } = useDropdown();

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(!open)}
        className={`flex min-h-11 items-center gap-2 rounded-full px-3 text-base font-bold hover:bg-cream/10 ${lang === 'ml' ? 'lg:text-[13px] xl:text-[14px]' : ''} ${outlined ? 'lg:min-h-10 lg:border lg:border-wine lg:px-4 lg:text-ink lg:hover:bg-mist' : 'text-cream'} ${LANG_INFO[lang].font}`}
      >
        <Icon name="globe" size={24} />
        <span className="lg:hidden">{LANG_INFO[lang].short}</span>
        <span className="hidden lg:inline">{LANG_INFO[lang].native}</span>
        <Icon name="down" size={18} className={`hidden transition-transform lg:block ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="absolute end-0 top-full z-10 mt-2 min-w-44 sheet p-1.5">
          {LANGS.map((l) => (
            <li key={l}>
              <Link
                href={href(l)}
                hrefLang={l}
                lang={l}
                aria-current={l === lang ? 'true' : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center justify-between gap-4 rounded-[10px] px-3 text-base hover:bg-mist ${LANG_INFO[l].font} ${
                  l === lang ? 'font-semibold text-wine' : 'text-ink'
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
