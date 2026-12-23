import Link from 'next/link';
import { Art, Icon } from './icons';
import type { ChapterView } from '@/lib/content';
import { LANG_INFO, LANGS, type Lang } from '@/lib/langs';

/** Illustration on top, then chapter number and title. No box: the image is the shape. */
export function ChapterTile({ c, href, chapterLabel }: { c: ChapterView; href: string; chapterLabel?: string }) {
  return (
    <Link href={href} className="group flex flex-col gap-4 text-start">
      <span className="block aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
        <Art id={c.art} className="transition-transform duration-500 group-hover:scale-[1.03]" />
      </span>
      <span className={`flex flex-col gap-1.5 ${c.font}`}>
        {chapterLabel && c.num && (
          <span dir="ltr" className="font-en text-sm font-medium text-rust">
            {chapterLabel} {c.num}
          </span>
        )}
        <span dir={c.dir} className="display text-[22px] leading-snug text-ink group-hover:text-plum">
          {c.title}
        </span>
      </span>
    </Link>
  );
}

/** One line in a list: optional number, title, "EN" when shown in English, chevron. Hairline below. */
export function ChapterRow({ c, href, num, badge }: { c: ChapterView; href: string; num?: number | null; badge?: boolean }) {
  return (
    <Link href={href} className="group flex min-h-16 items-center gap-5 border-b border-line py-3 text-start">
      {num != null && (
        <span dir="ltr" className="w-10 shrink-0 font-serif text-[28px] leading-none font-medium text-rust tabular-nums [font-variation-settings:'SOFT'_100]">
          {num}
        </span>
      )}
      <span className={`flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 ${c.font}`}>
        <span dir={c.dir} className="text-[17px] leading-snug font-medium text-ink group-hover:text-plum">
          {c.title}
        </span>
        {badge && !c.translated && (
          <span dir="ltr" className="rounded-md bg-blush px-1.5 py-0.5 font-en text-[11px] font-semibold text-rust">
            EN
          </span>
        )}
      </span>
      <Icon name="arrow" size={18} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
    </Link>
  );
}

/** The four languages, each in its own script. */
export function LanguageList({ lang, ltr, rtl, action }: { lang: Lang; ltr: string; rtl: string; action?: string }) {
  return (
    <ul className="grid grid-cols-2 border-t border-line lg:grid-cols-4">
      {LANGS.map((l) => {
        const info = LANG_INFO[l];
        const on = l === lang;
        return (
          <li key={l} className="border-b border-line odd:border-e lg:border-e lg:last:border-e-0">
            <Link
              href={`/${l}`}
              hrefLang={l}
              lang={l}
              aria-current={on ? 'true' : undefined}
              className="group flex h-full flex-col gap-2 px-4 py-6 sm:px-6"
            >
              <span dir={info.dir} className={`text-[26px] leading-tight font-semibold sm:text-[30px] ${info.font} ${on ? 'text-plum' : 'text-ink group-hover:text-plum'}`}>
                {info.native}
              </span>
              <span className="flex items-center gap-2 text-sm text-muted">
                {on && <Icon name="check" size={15} className="text-plum" />}
                {action && !on ? action : info.dir === 'rtl' ? rtl : ltr}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
