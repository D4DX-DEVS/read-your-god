import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';

/** Where the wine-red top meets the paper: a wave, or a hill for centred headers. The paper also shows a sand-coloured rim. */
const EDGE = {
  wave: 'C88 112 160 5 280 14C340 20 376 45 400 38',
  hill: 'C88 25 144 0 200 0C256 0 312 25 400 100',
};

/** Paper rising over the last `dip` pixels of the wine-red block it is placed in. */
export function Edge({ shape, dip }: { shape: keyof typeof EDGE; dip: number }) {
  const y = shape === 'wave' ? 70 : 100;
  return (
    <svg viewBox="0 -16 400 116" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-px block w-full" style={{ height: dip * 1.16 + 1 }}>
      <path d={`M0 ${y}${EDGE[shape]}V117H0Z`} transform="translate(0 -16)" fill="#fad3ae" fillOpacity={0.5} />
      <path d={`M0 ${y}${EDGE[shape]}V101H0Z`} style={{ fill: 'var(--color-paper)' }} />
    </svg>
  );
}

/** Sand-coloured waves at the foot of the screen, behind everything. Phones and tablets only, like the tab bar they rise from. */
export function FootWaves() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="no-print fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] -z-10 h-30 w-full fill-blush opacity-60 lg:hidden">
      <path d="M0 42C25 75 60 55 100 5V100H0Z" />
      <path d="M0 72C30 40 60 100 100 55V100H0Z" />
    </svg>
  );
}

export function Artwork({ name, className }: { name: 'books' | 'books-search' | 'open-book'; className?: string }) {
  const [w, h, type] = name === 'open-book' ? [100, 50, 'svg'] : [480, 306, 'webp'];
  // eslint-disable-next-line @next/next/no-img-element -- a small file, nothing to optimise
  return <img src={`/art/${name}.${type}`} alt="" width={w} height={h} className={className} />;
}

/** Room for the row of controls that SiteHeader lays over the wave on phones. */
export const Strip = () => <div className="h-[calc(46px+env(safe-area-inset-top))] lg:h-8" />;

/** The wine-red top of a page, which stays while the page scrolls. `extra` lies half on the red, half on the paper. */
export function PageHead({ title, art, extra }: { title: string; art?: 'books' | 'books-search'; extra?: ReactNode }) {
  return (
    <div className="wine-top pin relative z-20">
      <Edge shape="wave" dip={extra ? 40 : 46} />
      <Strip />
      <div className="wrap relative">
        <h1 className={`display m-0 flex h-11 items-center px-1 text-[length:var(--title)] whitespace-nowrap ${title.length > 18 ? 'max-sm:text-[20px] max-sm:leading-[1.15] max-sm:whitespace-normal' : ''} ${art ? 'pe-32' : ''}`}>{title}</h1>
        {art && <Artwork name={art} className={`absolute end-[var(--margin)] h-auto w-[118px] ${extra ? 'bottom-[62px]' : 'bottom-[26px] max-sm:hidden'}`} />}
        {extra ? <div className="mx-auto max-w-2xl pt-3.5 text-ink">{extra}</div> : <div className="h-[50px]" />}
      </div>
    </div>
  );
}

/** Content area of every page below its header. */
export function Page({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="wrap flex-1 pt-1 pb-6 lg:pt-4 lg:pb-10">
      <div className={narrow ? 'mx-auto max-w-2xl' : ''}>{children}</div>
    </div>
  );
}

/** Wine-red section heading. */
export function SectionHead({ title, icon, iconClass = '' }: { title: string; icon?: IconName; iconClass?: string }) {
  return (
    <h2 className="m-0 flex items-center gap-2.5 px-1 py-2.5 text-[18px] leading-[1.3] font-black text-wine">
      {icon && <Icon name={icon} size={24} className={iconClass} />}
      {title}
    </h2>
  );
}
