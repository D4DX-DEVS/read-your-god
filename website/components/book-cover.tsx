'use client';

import { useEffect, useRef } from 'react';

/**
 * The closed book that opens onto the first page. Shown by CSS only while <html> has `opening`; a tap skips the wait.
 * Phones: the cover swings open. Wide screens: the whole book opens flat, its first leaves turn, and the view moves into the page.
 */
export function BookCover() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const done = (e?: AnimationEvent) => {
      if (!e || e.target === ref.current) document.documentElement.classList.remove('opening');
    };
    const el = ref.current!;
    el.addEventListener('animationend', done);
    // if the animation ended before this script ran, nothing would remove the cover
    const late = setTimeout(done, 5000);
    return () => {
      el.removeEventListener('animationend', done);
      clearTimeout(late);
    };
  }, []);
  return (
    <div ref={ref} aria-hidden="true" onClick={() => ref.current?.classList.add('skip')} className="cover no-print fixed inset-0 z-50">
      <div className="book">
        <div className="book-back" />
        <div className="book-page"><Star size={72} /></div>
        {[3, 2, 1].map((n) => (
          <div key={n} className="book-leaf" style={{ '--n': n } as React.CSSProperties}>
            <div className="book-face">{n === 1 && <Name />}</div>
            <div className="book-face book-face-back">{n === 3 && <Star size={72} />}</div>
          </div>
        ))}
        <div className="book-front">
          <div className="book-face relative flex flex-col items-center justify-between rounded-e-md bg-burgundy bg-[linear-gradient(90deg,rgb(0_0_0/0.35),transparent_7%,rgb(255_255_255/0.07)_9%,transparent_14%)] py-[14%] text-center text-gold">
            <span className="absolute inset-[4.5%] border border-gold/80" />
            <span className="absolute inset-[6%] border border-gold/40" />
            <Name />
            <Star size={84} />
            <span dir="ltr" className="font-en text-[13px] lg:text-[15px]">Compiled by A. A. Manham</span>
            <span className="book-shine" />
          </div>
          <div className="book-face book-face-back bg-burgundy">
            <span className="absolute inset-[4.5%] border border-gold/50" />
          </div>
        </div>
      </div>
    </div>
  );
}

const Name = () => (
  <span dir="ltr" className="font-serif leading-tight">
    <span className="block text-[clamp(24px,8vw,38px)] font-bold lg:text-[clamp(38px,3.4vw,54px)]">READ your GOD</span>
    <span className="block font-en text-sm font-bold lg:text-lg">A Must Read for ALL</span>
  </span>
);

const Star = ({ size }: { size: number }) => (
  <svg viewBox="0 0 60 60" width={size} fill="none" stroke="currentColor" strokeWidth={1.2}>
    <path d="M30 2C33 20 40 27 58 30 40 33 33 40 30 58 27 40 20 33 2 30 20 27 27 20 30 2Z" />
    <circle cx={30} cy={30} r={7} />
  </svg>
);
