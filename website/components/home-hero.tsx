import { Frank_Ruhl_Libre, Lato } from 'next/font/google';
import { getStrings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

const serif = Frank_Ruhl_Libre({ subsets: ['latin'], weight: '700', preload: false });
const slanted = Lato({ subsets: ['latin'], weight: '700', style: 'italic', preload: false });

/** Gold and wine-red waves at the foot of the picture: one drawing for tall phones, one for wide screens. */
const WAVES = {
  phone: { box: '0 0 390 400', back: 'M0 205C70 215 90 300 150 330H0Z', gold: 'M0 236C62 232 96 322 186 326C286 330 300 222 390 214V400H0Z', wine: 'M0 264C62 256 104 330 186 333C290 336 312 244 390 236V400H0Z' },
  wide: { box: '0 0 1240 337', back: 'M0 158C110 165 190 262 330 304H0Z', gold: 'M0 195C130 188 200 304 405 304C570 304 620 216 800 205C950 196 1100 178 1240 190V337H0Z', wine: 'M0 240C120 222 225 305 385 306C560 307 640 227 830 213C1000 200 1120 196 1240 216V337H0Z' },
};
function Waves({ kind, className }: { kind: keyof typeof WAVES; className: string }) {
  const w = WAVES[kind];
  return (
    <svg viewBox={w.box} preserveAspectRatio="none" aria-hidden="true" className={`absolute inset-0 size-full rtl:-scale-x-100 ${className}`}>
      <defs>
        <linearGradient id={`${kind}-gold`}>
          <stop stopColor="#eda63a" />
          <stop offset="0.2" stopColor="#f8cf86" />
          <stop offset="0.5" stopColor="#f3b552" />
          <stop offset="0.75" stopColor="#f9d998" />
          <stop offset="1" stopColor="#eeaa40" />
        </linearGradient>
        <linearGradient id={`${kind}-wine`} x2="0" y2="1">
          <stop style={{ stopColor: 'var(--color-glow)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-burgundy)' }} />
        </linearGradient>
      </defs>
      <path d={w.back} fill="#f6c79b" fillOpacity={0.35} />
      <path d={w.gold} fill={`url(#${kind}-gold)`} />
      <path d={w.wine} fill={`url(#${kind}-wine)`} />
    </svg>
  );
}

/** The top of Home and Contents: what the book promises, and the book itself. The cards below overlap its foot. `title` names a page other than Home. */
export function HomeHero({ lang, title }: { lang: Lang; title?: string }) {
  const { heroLine: line, heroEnd: end } = getStrings(lang);
  const Line = title ? 'p' : 'h1';
  const en = lang === 'en';
  const tall = lang === 'ur' ? 'leading-[2]' : 'leading-[1.45]';
  return (
    <section className="hero relative overflow-hidden">
      <Waves kind="phone" className="lg:hidden" />
      <Waves kind="wide" className="hidden lg:block" />
      <div className="home relative grid justify-items-center gap-3 pt-[calc(62px+env(safe-area-inset-top))] pb-12 lg:min-h-[clamp(320px,26vw,420px)] lg:grid-cols-[1.6fr_1fr] lg:gap-8 lg:pt-9 lg:pb-16">
        <div className="flex flex-col items-center self-start text-center">
          {title && <h1 className="sr-only">{title}</h1>}
          <Line className={`title-face m-0 font-bold text-balance text-wine ${en ? `${serif.className} text-[20px] min-[390px]:text-[24px] sm:text-[36px] leading-[1.15] tracking-[-0.015em] lg:text-[28px] xl:text-[36px] 2xl:text-[40px] lg:whitespace-nowrap` : `text-[16px] min-[390px]:text-[18px] sm:text-[28px] lg:text-[24px] 2xl:text-[28px] ${tall}`}`}>
            {/* the promise has two halves, a line each */}
            {line.split(/(?<=[;؛]) /).map((half) => <span key={half} className="block">{half} </span>)}
          </Line>
          <svg viewBox="0 0 214 14" width={214} aria-hidden="true" className="my-2 text-rust lg:my-2.5">
            <path d="M0 7H96M118 7H214" stroke="currentColor" strokeWidth={1} />
            <path d="m107 1.5 5.5 5.5-5.5 5.5L101.5 7Z" fill="none" stroke="currentColor" strokeWidth={2.5} />
          </svg>
          <p className={`title-face m-0 font-bold text-balance text-rust ${en ? `${slanted.className} text-[20px] min-[390px]:text-[24px] sm:text-[32px] leading-[1.2] lg:text-[24px] xl:text-[32px] 2xl:text-[36px]` : `text-[16px] sm:text-[24px] lg:text-[20px] 2xl:text-[24px] ${tall}`}`}>{end}</p>
          <svg viewBox="0 0 214 20" aria-hidden="true" className="ms-24 mt-1 hidden w-[214px] text-rust lg:block">
            <path d="M0 19C60 2 130-2 214 8C130 2 60 6 0 19Z" fill="currentColor" />
          </svg>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img src="/art/book-stack.webp" alt="" width={1100} height={700} className="h-auto w-[min(66vw,380px)] lg:w-full lg:max-w-[500px] lg:self-center lg:justify-self-end" />
      </div>
    </section>
  );
}
