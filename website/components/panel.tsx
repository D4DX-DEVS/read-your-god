'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** Sheet from the bottom of a phone, dialog in the middle of a wide screen. Mount it to open it. */
export function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = ref.current;
    d?.showModal();
    // start on the sheet itself, not on its first button; a text field that asked for focus keeps it
    if (!(document.activeElement instanceof HTMLTextAreaElement)) d?.focus();
    return () => d?.close();
  }, []);
  return (
    <dialog ref={ref} tabIndex={-1} aria-label={title} className="panel no-print" onCancel={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-edge lg:hidden" />
      <h2 className="m-0 mb-4 text-lg font-bold">{title}</h2>
      {children}
    </dialog>
  );
}
