import { Frank_Ruhl_Libre, Lato } from 'next/font/google';
import type { Lang } from '@/lib/langs';

const serif = Frank_Ruhl_Libre({ subsets: ['latin'], weight: '700', preload: false });
const slanted = Lato({ subsets: ['latin'], weight: '700', style: 'italic', preload: false });

/** Wide screens: the top of Home, with what the book promises beside the book itself. The row of tiles overlaps its foot. */
export function HomeHero({ lang, line, end }: { lang: Lang; line: string; end: string }) {
  const en = lang === 'en';
  return (
    <section className="hero relative hidden overflow-hidden lg:block">
      <svg viewBox="0 0 1240 337" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full rtl:-scale-x-100">
        <defs>
          <linearGradient id="hero-gold">
            <stop stopColor="#eda63a" />
            <stop offset="0.2" stopColor="#f8cf86" />
            <stop offset="0.5" stopColor="#f3b552" />
            <stop offset="0.75" stopColor="#f9d998" />
            <stop offset="1" stopColor="#eeaa40" />
          </linearGradient>
          <linearGradient id="hero-wine" x2="0" y2="1">
            <stop style={{ stopColor: 'var(--color-glow)' }} />
            <stop offset="1" style={{ stopColor: 'var(--color-burgundy)' }} />
          </linearGradient>
        </defs>
        <path d="M0 158C110 165 190 262 330 304H0Z" fill="#f6c79b" fillOpacity={0.35} />
        <path d="M0 195C130 188 200 304 405 304C570 304 620 216 800 205C950 196 1100 178 1240 190V337H0Z" fill="url(#hero-gold)" />
        <path d="M0 240C120 222 225 305 385 306C560 307 640 227 830 213C1000 200 1120 196 1240 216V337H0Z" fill="url(#hero-wine)" />
      </svg>
      <div className="home relative grid min-h-[clamp(320px,26vw,420px)] grid-cols-[1.6fr_1fr] gap-8 pt-9 pb-16">
        <div className="flex flex-col items-center self-start text-center">
          <h1 className={`m-0 font-bold text-balance text-wine ${en ? `${serif.className} text-[clamp(26px,2.85vw,44px)] leading-[1.15] tracking-[-0.015em] whitespace-nowrap` : `text-[clamp(22px,2.1vw,31px)] ${lang === 'ur' ? 'leading-[2]' : 'leading-[1.45]'}`}`}>
            {/* the promise has two halves, a line each */}
            {line.split(/(?<=[;؛]) /).map((half) => <span key={half} className="block">{half} </span>)}
          </h1>
          <svg viewBox="0 0 214 14" width={214} aria-hidden="true" className="my-2.5 text-rust">
            <path d="M0 7H96M118 7H214" stroke="currentColor" strokeWidth={1} />
            <path d="m107 1.5 5.5 5.5-5.5 5.5L101.5 7Z" fill="none" stroke="currentColor" strokeWidth={2.5} />
          </svg>
          <p className={`m-0 font-bold text-rust ${en ? `${slanted.className} text-[clamp(27px,2.7vw,40px)] leading-[1.2]` : `text-[clamp(18px,1.75vw,26px)] ${lang === 'ur' ? 'leading-[2]' : 'leading-[1.45]'}`}`}>{end}</p>
          <svg viewBox="0 0 214 20" width={214} aria-hidden="true" className="ms-24 mt-1 text-rust">
            <path d="M0 19C60 2 130-2 214 8C130 2 60 6 0 19Z" fill="currentColor" />
          </svg>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img src="/art/book-stack.webp" alt="" width={1100} height={700} className="h-auto w-full max-w-[500px] self-center justify-self-end" />
      </div>
    </section>
  );
}
