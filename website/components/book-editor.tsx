'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { card, field } from './admin-ui';
import { Icon } from './icons';
import { saveChapter } from '@/lib/admin-actions';
import type { BookBlock } from '@/lib/book';
import { mayLeave, unsaved } from '@/lib/unsaved';

const TYPES: [string, string][] = [
  ['p', 'Paragraph'],
  ['h', 'Heading'],
  ['li', 'List item'],
  ['verse', 'Quran verse'],
  ['hadith', 'Hadith'],
  ['credit', 'Credit line'],
];

type Row = BookBlock & { key: number };

const small = 'flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full bg-mist px-3 text-sm font-bold text-wine hover:bg-wine hover:text-on-wine disabled:pointer-events-none disabled:opacity-40';

/** Edits one chapter's title and blocks in one language. Nothing is sent until Save. */
export function BookEditor({ id, lang, title: initialTitle, blocks: initialBlocks }: { id: number; lang: string; title: string; blocks: BookBlock[] }) {
  const nextKey = useRef(initialBlocks.length);
  const [title, setTitle] = useState(initialTitle);
  const [rows, setRows] = useState<Row[]>(() => initialBlocks.map((b, key) => ({ ...b, key })));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const text = JSON.stringify([title, rows]);
  const [savedText, setSavedText] = useState(text);
  const dirty = text !== savedText;

  // Ask before a link or a reload throws away unsaved text.
  useEffect(() => {
    if (!dirty) return;
    unsaved.current = true;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest('a[href]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || mayLeave()) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    document.addEventListener('click', onClick, true);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      unsaved.current = false;
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [dirty]);

  const change = (next: Row[] | ((rows: Row[]) => Row[])) => {
    setRows(next);
    setMessage(null);
  };
  const patch = (key: number, part: Partial<BookBlock>) => change((list) => list.map((r) => (r.key === key ? { ...r, ...part } : r)));
  const move = (index: number, by: number) =>
    change((list) => {
      const next = [...list];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });

  const save = () =>
    startSaving(async () => {
      const blocks = rows.map(({ t, x, r, u }) => ({ t, x, ...(r?.trim() && { r }), ...(u?.trim() && { u: u.trim() }) }));
      const result = await saveChapter(id, lang, { title, blocks });
      if (result.ok) setSavedText(text);
      setMessage(result.ok ? { ok: true, text: 'Saved. The website and the app now get this version.' } : { ok: false, text: result.error });
    });

  return (
    <div className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
        Title
        <input
          dir="auto"
          value={title}
          maxLength={300}
          onChange={(e) => {
            setTitle(e.target.value);
            setMessage(null);
          }}
          className={`${field} min-h-12`}
        />
      </label>

      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {rows.map((row, index) => (
          <li key={row.key} className={`flex flex-col gap-2.5 p-4 ${card}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-gold/60 text-sm font-bold text-wine">{index + 1}</span>
              <select aria-label={`Block ${index + 1} type`} value={row.t} onChange={(e) => patch(row.key, { t: e.target.value })} className={`${field} min-h-10`}>
                {TYPES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <span className="ms-auto flex gap-2">
                <button type="button" className={small} aria-label={`Move block ${index + 1} up`} title="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                  <Icon name="up" size={20} />
                </button>
                <button type="button" className={small} aria-label={`Move block ${index + 1} down`} title="Move down" disabled={index === rows.length - 1} onClick={() => move(index, 1)}>
                  <Icon name="up" size={20} className="rotate-180" />
                </button>
                <button type="button" className={small} aria-label={`Remove block ${index + 1}`} title="Remove" onClick={() => change((list) => list.filter((r) => r.key !== row.key))}>
                  <Icon name="trash" size={20} />
                </button>
              </span>
            </div>
            <textarea
              aria-label={`Block ${index + 1} text`}
              dir="auto"
              value={row.x}
              rows={Math.min(12, Math.max(2, Math.ceil(row.x.length / 90)))}
              onChange={(e) => patch(row.key, { x: e.target.value })}
              className={`${field} py-2.5 leading-relaxed`}
            />
            {(row.t === 'verse' || row.t === 'hadith' || row.r) && (
              <input aria-label={`Block ${index + 1} reference`} dir="auto" placeholder="Reference, e.g. 112:1-4 or Bukhari" value={row.r ?? ''} maxLength={300} onChange={(e) => patch(row.key, { r: e.target.value })} className={`${field} min-h-10 text-sm`} />
            )}
            {(row.t === 'li' || row.u) && (
              <input aria-label={`Block ${index + 1} link`} dir="ltr" placeholder="Link (optional), https://…" value={row.u ?? ''} maxLength={500} onChange={(e) => patch(row.key, { u: e.target.value })} className={`${field} min-h-10 text-sm`} />
            )}
          </li>
        ))}
      </ol>

      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-[0_4px_20px_rgba(36,23,36,0.18)]">
        <button type="button" className={small} onClick={() => change((list) => [...list, { key: nextKey.current++, t: 'p', x: '' }])}>
          Add block
        </button>
        <button type="button" disabled={saving} onClick={save} className="flex min-h-11 items-center rounded-full bg-wine px-7 text-base font-bold text-on-wine disabled:opacity-60">
          {saving ? 'Saving…' : 'Save'}
        </button>
        {message && (
          <p role={message.ok ? 'status' : 'alert'} className={`m-0 text-sm font-semibold ${message.ok ? 'text-moss' : 'text-rust'}`}>
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}
