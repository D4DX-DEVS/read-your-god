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
          <p key={i} className="reading m-0 text-ink">
            {b.text}
            {b.note && (
              <sup dir="ltr" className="ms-1 font-en text-xs font-semibold text-rust">
                {b.note}
              </sup>
            )}
          </p>
        );
      case 'h':
        return (
          <h2 key={i} className="display m-0 mt-4 text-[calc(var(--fs)*1.3)] leading-snug text-ink">
            {b.text}
          </h2>
        );
      case 'li':
        return (
          <p key={i} className="reading relative m-0 ps-6 text-ink before:absolute before:start-1 before:top-[calc(var(--lh)*0.5em)] before:size-1.5 before:rounded-full before:bg-rose">
            {b.text}
            {b.href && (
              <a href={b.href} dir="ltr" rel="noopener noreferrer" target="_blank" className="ms-2 font-en text-[15px] font-medium text-plum underline decoration-rose underline-offset-4">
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
          <figure key={i} className="m-0 my-2 flex flex-col gap-4 rounded-2xl bg-mist px-6 py-7 sm:px-8">
            {b.arabic && (
              <div dir="rtl" lang="ar" className="text-center font-arabic text-[clamp(28px,4vw,36px)] leading-[1.8] text-ink">
                {b.arabic}
              </div>
            )}
            <blockquote className="m-0 text-[length:var(--fs)] leading-[var(--lh)] text-ink">{b.translation}</blockquote>
            <figcaption dir="ltr" className="font-en text-sm font-medium text-rust">
              {b.ref}
            </figcaption>
          </figure>
        );
      case 'hadith':
        return (
          <figure key={i} className="m-0 my-2 flex flex-col gap-3 border-s-2 border-rose ps-6">
            <blockquote className="m-0 text-[length:var(--fs)] leading-[var(--lh)] text-ink">{b.text}</blockquote>
            <figcaption dir="ltr" className="font-en text-sm text-muted">
              Hadith, {b.source}
            </figcaption>
          </figure>
        );
      case 'quote':
        return (
          <figure key={i} className="m-0 my-2 flex flex-col gap-3 border-s-2 border-line ps-6">
            <blockquote className="display m-0 text-[calc(var(--fs)*1.1)] leading-relaxed font-normal text-ink italic">{b.text}</blockquote>
            <figcaption dir="ltr" className="font-en text-sm text-muted">
              {b.cite}
            </figcaption>
          </figure>
        );
    }
  });
}
