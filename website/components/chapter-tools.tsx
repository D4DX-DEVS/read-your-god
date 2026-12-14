'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from './icons';
import { useBookmark } from '@/lib/bookmarks';
import { changeFontSize } from '@/lib/reader-prefs';

const pill = 'flex min-h-11 items-center gap-2 rounded-[22px] border px-3.5 text-sm';

async function shareOrCopy(title: string) {
  const url = window.location.href;
  if (navigator.share) {
    await navigator.share({ title, url }).catch(() => {}); // the reader may dismiss the sheet
    return;
  }
  await navigator.clipboard?.writeText(url);
}

/** Listen, A−, A+, bookmark, print and share buttons above a chapter. */
export function ChapterTools({ slug, title, listenHref, listen, print }: { slug: string; title: string; listenHref: string; listen: string; print: string }) {
  const [marked, toggle] = useBookmark(slug);
  return (
    <div className="no-print flex flex-wrap gap-2">
      <Link href={listenHref} className={`${pill} border-plum bg-plum text-white`}>
        <Icon name="headphones" />
        {listen}
      </Link>
      <button type="button" aria-label="A−" onClick={() => changeFontSize(-1)} className={`${pill} border-line bg-white text-ink`}>
        <Icon name="text" />
        A−
      </button>
      <button type="button" aria-label="A+" onClick={() => changeFontSize(1)} className={`${pill} border-line bg-white text-ink`}>
        <Icon name="text" />
        A+
      </button>
      <button
        type="button"
        aria-label="Bookmark"
        aria-pressed={marked}
        onClick={toggle}
        className={`${pill} border-line text-rust ${marked ? 'bg-peach' : 'bg-white'}`}
      >
        <Icon name="bookmark" fill={marked ? '#4A2F47' : 'none'} />
      </button>
      <button type="button" onClick={() => window.print()} className={`${pill} border-line bg-white text-ink`}>
        <Icon name="print" />
        {print}
      </button>
      <button type="button" aria-label="Share" onClick={() => shareOrCopy(title)} className={`${pill} border-line bg-white text-ink`}>
        <Icon name="share" />
      </button>
    </div>
  );
}

/** "Share this chapter" card: WhatsApp, copy link, PDF. */
export function ShareCard({ title, heading, copyLink, pdfHref }: { title: string; heading: string; copyLink: string; pdfHref: string }) {
  const [copied, setCopied] = useState(false);
  const circle = 'flex size-11 items-center justify-center rounded-full';
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-plum p-5 text-blush">
      <div className="font-head text-[17px] font-bold">{heading}</div>
      <div className="flex gap-2">
        <button
          type="button"
          aria-label="WhatsApp"
          onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${window.location.href}`)}`, '_blank', 'noopener')}
          className={`${circle} bg-line text-ink`}
        >
          <Icon name="chat" size={20} />
        </button>
        <button
          type="button"
          aria-label={copyLink}
          onClick={async () => {
            await navigator.clipboard?.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className={`${circle} border-2 border-rose`}
        >
          <Icon name={copied ? 'check' : 'link'} size={20} />
        </button>
        <Link href={pdfHref} aria-label="PDF" className={`${circle} border-2 border-rose`}>
          <Icon name="file" size={20} />
        </Link>
      </div>
    </div>
  );
}

/** "Was this helpful?" with yes / no, plus a link to report an error. */
export function Feedback({ question, yes, no, report, reportHref }: { question: string; yes: string; no: string; report: string; reportHref: string }) {
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null);
  const btn = 'flex min-h-11 items-center gap-1.5 rounded-[22px] border border-line px-4';
  return (
    <div className="no-print flex flex-wrap items-center gap-2 text-sm text-muted">
      {question}
      {(['yes', 'no'] as const).map((a) => (
        <button key={a} type="button" aria-pressed={answer === a} onClick={() => setAnswer(a)} className={`${btn} ${answer === a ? 'bg-peach text-brown' : 'bg-white'}`}>
          {answer === a && <Icon name="check" size={16} />}
          {a === 'yes' ? yes : no}
        </button>
      ))}
      <Link href={reportHref} className={`${btn} bg-white`}>
        <Icon name="flag" size={16} />
        {report}
      </Link>
    </div>
  );
}
