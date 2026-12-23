'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from './icons';
import { btnQuiet } from './ui';
import { useBookmark } from '@/lib/bookmarks';
import { changeFontSize } from '@/lib/reader-prefs';

async function shareOrCopy(title: string) {
  const url = window.location.href;
  if (navigator.share) {
    await navigator.share({ title, url }).catch(() => {}); // the reader may dismiss the sheet
    return;
  }
  await navigator.clipboard?.writeText(url);
}

const iconBtn = 'flex size-11 items-center justify-center rounded-[10px] text-ink transition-colors hover:bg-mist';

/** Listen, text size, bookmark, print and share, in one quiet row above a chapter. */
export function ChapterTools({ slug, title, listenHref, listen, print }: { slug: string; title: string; listenHref: string; listen: string; print: string }) {
  const [marked, toggle] = useBookmark(slug);
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3 border-y border-line py-2.5">
      <Link href={listenHref} className="inline-flex min-h-11 items-center gap-2 rounded-[10px] px-2 text-[15px] font-semibold text-plum hover:bg-mist">
        <Icon name="headphones" size={19} />
        {listen}
      </Link>
      <div className="flex items-center gap-0.5">
        <button type="button" aria-label="A−" title="A−" onClick={() => changeFontSize(-1)} className={`${iconBtn} font-en text-[15px]`}>
          A−
        </button>
        <button type="button" aria-label="A+" title="A+" onClick={() => changeFontSize(1)} className={`${iconBtn} font-en text-lg`}>
          A+
        </button>
        <span aria-hidden="true" className="mx-1.5 h-5 w-px bg-line" />
        <button type="button" aria-label="Bookmark" aria-pressed={marked} onClick={toggle} className={`${iconBtn} ${marked ? 'text-plum' : ''}`}>
          <Icon name="bookmark" size={19} fill={marked ? 'currentColor' : 'none'} />
        </button>
        <button type="button" aria-label={print} title={print} onClick={() => window.print()} className={iconBtn}>
          <Icon name="print" size={19} />
        </button>
        <button type="button" aria-label="Share" title="Share" onClick={() => shareOrCopy(title)} className={iconBtn}>
          <Icon name="share" size={19} />
        </button>
      </div>
    </div>
  );
}

/** "Share this chapter": WhatsApp, copy link, PDF. */
export function ShareRow({ title, heading, copyLink, pdfHref }: { title: string; heading: string; copyLink: string; pdfHref: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-mist px-6 py-5">
      <p className="display m-0 text-xl text-ink">{heading}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${window.location.href}`)}`, '_blank', 'noopener')}
          className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-whatsapp px-4 font-en text-[15px] font-semibold text-paper"
        >
          <Icon name="chat" size={18} />
          WhatsApp
        </button>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard?.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className={`${btnQuiet} bg-paper`}
        >
          <Icon name={copied ? 'check' : 'link'} size={18} />
          {copyLink}
        </button>
        <Link href={pdfHref} className={`${btnQuiet} bg-paper font-en`}>
          <Icon name="file" size={18} />
          PDF
        </Link>
      </div>
    </div>
  );
}

/** "Was this helpful?" with yes / no, plus a link to report an error. */
export function Feedback({ question, yes, no, report, reportHref }: { question: string; yes: string; no: string; report: string; reportHref: string }) {
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null);
  return (
    <div className="no-print flex flex-wrap items-center gap-2 text-[15px] text-muted">
      <span className="me-1">{question}</span>
      {(['yes', 'no'] as const).map((a) => (
        <button
          key={a}
          type="button"
          aria-pressed={answer === a}
          onClick={() => setAnswer(a)}
          className={`${btnQuiet} ${answer === a ? 'border-plum bg-plum text-paper hover:bg-plum' : ''}`}
        >
          {answer === a && <Icon name="check" size={16} />}
          {a === 'yes' ? yes : no}
        </button>
      ))}
      <Link href={reportHref} className="ms-auto inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
        <Icon name="flag" size={16} />
        {report}
      </Link>
    </div>
  );
}
