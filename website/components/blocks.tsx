import type { Block } from '@/lib/content';

/** "www.example.org" -> "example.org"; the address itself if it cannot be parsed. */
function hostOf(href: string) {
  try {
    return new URL(href).host.replace(/^www\./, '');
  } catch {
    return href;
  }
}

/** Renders chapter text blocks (paragraph, heading, list item, Quran verse, hadith, quote, credit). */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    switch (b.type) {
      case 'p':
        return (
          <p key={i} className="reading">
            {b.text}
            {b.note && (
              <sup dir="ltr" className="mx-1 inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-mist font-en text-[11px] font-bold text-plum">
                {b.note}
              </sup>
            )}
          </p>
        );
      case 'h':
        return (
          <h2 key={i} className="m-0 font-head text-[calc(var(--fs)*1.15)] leading-[1.5] font-bold text-plum">
            {b.text}
          </h2>
        );
      case 'li':
        return (
          <p key={i} className="reading border-s-2 border-line ps-4">
            {b.text}
            {b.href && (
              <a href={b.href} dir="ltr" rel="noopener noreferrer" target="_blank" className="mx-2 text-[15px] font-bold text-rust underline">
                {hostOf(b.href)}
              </a>
            )}
          </p>
        );
      case 'credit':
        return (
          <p key={i} className="m-0 text-sm text-muted">
            {b.text}
          </p>
        );
      case 'verse':
        return (
          <div key={i} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-cream px-7 py-6">
            {b.arabic && (
              <div dir="rtl" lang="ar" className="text-center font-arabic text-[28px] leading-[1.9]">
                {b.arabic}
              </div>
            )}
            <div className="text-[length:var(--fs)] leading-[1.8] text-muted">{b.translation}</div>
            <div dir="ltr" className="text-[13px] font-bold text-rust">
              {b.ref}
            </div>
          </div>
        );
      case 'hadith':
        return (
          <div key={i} className="flex flex-col gap-2 rounded-2xl bg-mist px-6 py-5">
            <div dir="ltr" className="text-[13px] font-bold text-rust uppercase">
              Hadith · {b.source}
            </div>
            <div className="text-[length:var(--fs)] leading-[1.9]">{b.text}</div>
          </div>
        );
      case 'quote':
        return (
          <blockquote key={i} className="flex flex-col gap-1 border-s-4 border-rose px-[22px] py-1">
            <div className="text-[length:var(--fs)] leading-[1.9] italic">{b.text}</div>
            <cite dir="ltr" className="text-sm text-muted not-italic">
              {b.cite}
            </cite>
          </blockquote>
        );
    }
  });
}
