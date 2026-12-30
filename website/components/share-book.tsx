'use client';

import { useState } from 'react';
import { Chevron, row } from './cards';
import { Icon } from './icons';

export function ShareBook({ lang, label, copied }: { lang: string; label: string; copied: string }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/${lang}`;
    if (navigator.share) {
      await navigator.share({ title: 'READ your GOD', url }).catch(() => {}); // the reader may dismiss it
      return;
    }
    await navigator.clipboard?.writeText(url);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button type="button" onClick={share} className={row}>
      <Icon name={done ? 'check' : 'share'} size={24} className="shrink-0 text-rust" />
      <span className="flex-1">{done ? copied : label}</span>
      <Chevron />
    </button>
  );
}
