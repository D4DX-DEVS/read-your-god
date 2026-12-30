'use client';

import { FONT_SIZES } from '@/lib/head-script';
import { THEMES, useReading, type Theme } from '@/lib/store';

export type ReadingLabels = { textSize: string; theme: string } & Record<Theme, string>;

const PAPER: Record<Theme, string> = { light: 'bg-[#fff6ea] text-[#2b161b]', sepia: 'bg-[#f2e3c9] text-[#3a2616]', night: 'bg-[#1c1014] text-[#f3e4dc]' };

/** Text size and paper colour, saved on this device. `onSize` runs after the size changed. */
export function ReadingSettings({ t, onSize }: { t: ReadingLabels; onSize?: () => void }) {
  const { step, setStep, theme, setTheme } = useReading();
  const size = (d: number) => {
    setStep(step + d);
    onSize?.();
  };
  const btn = 'flex h-13 flex-1 items-center justify-center rounded-xl border border-line bg-card font-en font-bold text-ink disabled:opacity-40';
  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label={t.textSize}>
        <p className="m-0 mb-2.5 text-[15px] font-bold text-wine">{t.textSize}</p>
        <div dir="ltr" className="flex items-center gap-3">
          <button type="button" aria-label="A−" disabled={step === 0} onClick={() => size(-1)} className={`${btn} text-[15px]`}>
            A−
          </button>
          <span className="w-14 text-center font-en text-[15px] text-muted tabular-nums">
            {step + 1} / {FONT_SIZES.length}
          </span>
          <button type="button" aria-label="A+" disabled={step === FONT_SIZES.length - 1} onClick={() => size(1)} className={`${btn} text-xl`}>
            A+
          </button>
        </div>
      </div>
      <div role="group" aria-label={t.theme}>
        <p className="m-0 mb-2.5 text-[15px] font-bold text-wine">{t.theme}</p>
        <div className="flex gap-3">
          {THEMES.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={theme === x}
              onClick={() => setTheme(x)}
              className={`min-h-13 flex-1 rounded-xl border-2 px-2 text-[15px] font-bold ${PAPER[x]} ${theme === x ? 'border-wine' : 'border-line'}`}
            >
              {t[x]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
