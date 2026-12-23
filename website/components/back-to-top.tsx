'use client';

import { Icon } from './icons';

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="flex min-h-11 items-center gap-2 text-sm text-paper/75 hover:text-paper"
    >
      <Icon name="up" size={16} />
      {label}
    </button>
  );
}
