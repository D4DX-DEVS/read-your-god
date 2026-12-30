'use client';

import { useState } from 'react';
import { Icon } from './icons';
import { btnPrimary, btnSecondary } from './ui';
import { LANGS, LANG_INFO, type Lang } from '@/lib/langs';
import { useOffline } from '@/lib/store';
import { saveOffline, useInstall } from '@/lib/web-app';

/** Each language of the book, to keep on this device for reading without a connection. */
export function OfflineList({ paths, pdf, t }: { paths: string[]; pdf: Record<Lang, string>; t: Record<'download' | 'downloading' | 'downloaded' | 'sendFailed', string> }) {
  const saved = useOffline();
  const [busy, setBusy] = useState<{ lang: Lang; share: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const save = async (l: Lang) => {
    setFailed(false);
    setBusy({ lang: l, share: 0 });
    const ok = await saveOffline(l, paths.map((p) => `/${l}${p && `/${p}`}`), (share) => setBusy({ lang: l, share }));
    setBusy(null);
    setFailed(!ok);
  };
  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {LANGS.map((l) => {
          const on = busy?.lang === l;
          return (
            <li key={l} className="sheet relative flex flex-wrap items-center gap-3 overflow-hidden p-3 ps-4">
              <span lang={l} className={`flex-1 text-lg font-bold ${LANG_INFO[l].font}`}>
                {LANG_INFO[l].native}
              </span>
              {pdf[l] && (
                <a href={pdf[l]} download className={btnSecondary}>
                  <Icon name="file" />
                  PDF
                </a>
              )}
              <button type="button" disabled={busy !== null} onClick={() => save(l)} className={btnSecondary}>
                <Icon name={saved.includes(l) && !on ? 'check' : 'download'} />
                {on ? t.downloading : saved.includes(l) ? t.downloaded : t.download}
              </button>
              {on && <span className="absolute inset-x-0 bottom-0 h-1 origin-left bg-wine transition-transform rtl:origin-right" style={{ transform: `scaleX(${busy.share})` }} />}
            </li>
          );
        })}
      </ul>
      {failed && (
        <p role="alert" className="m-0 mt-3 rounded-xl bg-blush px-4 py-3 text-[15px] font-bold text-rust">
          {t.sendFailed}
        </p>
      )}
    </>
  );
}

/** The browser's own install dialog where there is one, otherwise the steps to do it by hand. */
export function InstallCard({ steps, install }: { steps: string[]; install: string }) {
  const open = useInstall();
  if (open)
    return (
      <button type="button" onClick={open} className={`${btnPrimary} w-full`}>
        <Icon name="phone" size={20} />
        {install}
      </button>
    );
  return (
    <ol className="sheet m-0 flex list-none flex-col gap-3.5 p-4.5">
      {steps.map((text, i) => (
        <li key={text} className="flex items-center gap-3.5 text-base">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blush font-en font-black text-wine">{i + 1}</span>
          {text}
        </li>
      ))}
    </ol>
  );
}
