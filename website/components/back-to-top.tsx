'use client';

import { Icon } from './icons';

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="flex min-h-11 items-center gap-2 rounded-[22px] border border-white/30 px-[18px] text-sm text-blush"
    >
      <Icon name="up" size={18} />
      {label}
    </button>
  );
}
