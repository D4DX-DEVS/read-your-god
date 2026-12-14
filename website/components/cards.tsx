import Link from 'next/link';
import { Art, Icon } from './icons';
import type { ChapterView } from '@/lib/content';
import { LANG_INFO, LANGS, type Lang } from '@/lib/langs';

/** Big card: illustration on top, chapter number and title below. */
export function ChapterCard({ c, href, chapterLabel, artHeight = 'h-[140px]' }: { c: ChapterView; href: string; chapterLabel?: string; artHeight?: string }) {
  return (
    <Link
      href={href}
      className="lift flex flex-col overflow-hidden rounded-[18px] border border-line bg-white text-start text-ink shadow-[0_10px_24px_rgba(36,23,36,0.08)]"
    >
      <span className={`block ${artHeight}`}>
        <Art id={c.art} />
      </span>
      <span className={`flex flex-col gap-1.5 px-5 py-[18px] ${c.font}`}>
        {chapterLabel && c.num && (
          <span dir="ltr" className="font-en text-xs font-bold text-rust">
            {chapterLabel} {c.num}
          </span>
        )}
        <span dir={c.dir} className="text-xl leading-normal font-bold">
          {c.title}
        </span>
      </span>
    </Link>
  );
}

/** Row card: small illustration at the start, title, optional arrow. */
export function ChapterRow({ c, href, arrow, badge }: { c: ChapterView; href: string; arrow?: boolean; badge?: boolean }) {
  return (
    <Link
      href={href}
      className="lift flex min-h-[84px] items-stretch overflow-hidden rounded-2xl border border-line bg-white text-start text-ink"
    >
      <span className="flex-[0_0_88px]">
        <Art id={c.art} />
      </span>
      <span className={`flex flex-1 flex-col justify-center gap-1 px-4 py-3 ${c.font}`}>
        <span dir={c.dir} className="text-base leading-[1.6] font-bold">
          {c.title}
        </span>
        {badge && !c.translated && (
          <span dir="ltr" className="self-start rounded-lg bg-peach px-2 py-0.5 font-en text-[11px] font-bold text-brown">
            EN
          </span>
        )}
      </span>
      {arrow && (
        <span className="flex items-center px-4 text-rust rtl:-scale-x-100">
          <Icon name="arrow" size={20} />
        </span>
      )}
    </Link>
  );
}

/** One card per language (home, languages page). */
export function LanguageCards({
  lang,
  ltr,
  rtl,
  action,
  big,
}: {
  lang: Lang;
  ltr: string;
  rtl: string;
  action?: string;
  big?: boolean;
}) {
  return LANGS.map((l) => {
    const info = LANG_INFO[l];
    const size = big ? (l === 'ur' ? 'text-[40px]' : 'text-[34px]') : l === 'ur' ? 'text-[32px]' : 'text-[28px]';
    const label = info.dir === 'rtl' ? rtl : ltr;
    const border = l === lang ? 'border-plum' : 'border-line';
    if (!action) {
      return (
        <Link key={l} href={`/${l}`} hrefLang={l} className={`lift flex flex-col gap-1.5 rounded-[18px] border-2 ${border} bg-blush p-[22px] text-start text-plum`}>
          <span dir={info.dir} className={`font-bold ${size} ${info.font}`}>
            {info.native}
          </span>
          <span className="text-[13px] text-muted">{label}</span>
        </Link>
      );
    }
    return (
      <div key={l} className={`flex flex-col gap-3 rounded-[20px] border-2 ${border} bg-blush p-7`}>
        <span className="flex size-[52px] items-center justify-center rounded-2xl bg-plum text-sand">
          <Icon name="globe" size={26} />
        </span>
        <span dir={info.dir} className={`font-bold text-plum ${size} ${info.font}`}>
          {info.native}
        </span>
        <span className="text-sm text-muted">{label}</span>
        <Link href={`/${l}`} hrefLang={l} className="flex min-h-12 items-center justify-center rounded-3xl bg-plum font-bold text-white">
          {action}
        </Link>
      </div>
    );
  });
}

export function VerseOfDay({ label, arabic, refText, dark }: { label: string; arabic: string; refText: string; dark?: boolean }) {
  return (
    <div className={`flex flex-col gap-2.5 ${dark ? '' : 'items-center text-center'}`}>
      <div className={`flex items-center gap-2 text-[13px] font-bold tracking-[1px] ${dark ? 'text-rose' : 'text-rust'}`}>
        <Icon name="quran" size={18} />
        {label}
      </div>
      <div dir="rtl" lang="ar" className={`font-arabic leading-[1.9] ${dark ? 'text-[40px]' : 'text-4xl'}`}>
        {arabic}
      </div>
      <div dir="ltr" className={`text-sm ${dark ? 'text-sand' : 'font-bold text-muted'}`}>
        {refText}
      </div>
    </div>
  );
}
