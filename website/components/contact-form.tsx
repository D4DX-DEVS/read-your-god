'use client';

import { useActionState } from 'react';
import { Icon } from './icons';
import { sendMessage } from '@/lib/actions';

export type Field = { name: string; label: string; multi?: boolean; required?: boolean; type?: string; defaultValue?: string };

export function ContactForm({ kind, fields, send, sent }: { kind: 'contact' | 'printed'; fields: Field[]; send: string; sent: string }) {
  const [state, action, pending] = useActionState(sendMessage.bind(null, kind), null);

  if (state?.ok) {
    return (
      <div role="status" className="flex flex-[1_1_360px] items-center gap-3 rounded-2xl bg-sage p-6 text-lg font-bold text-mauve">
        <Icon name="check" size={24} />
        {sent}
      </div>
    );
  }

  const box = 'rounded-xl border border-field bg-white text-base font-normal text-ink outline-0 focus:border-plum';
  return (
    <form action={action} className="flex flex-[1_1_360px] flex-col gap-4">
      {fields.map((f) => (
        <label key={f.name} className="flex flex-col gap-1.5 text-sm font-bold text-muted">
          {f.label}
          {f.multi ? (
            <textarea name={f.name} required={f.required} rows={4} className={`${box} resize-none p-3`} />
          ) : (
            <input name={f.name} type={f.type ?? 'text'} required={f.required} defaultValue={f.defaultValue} className={`${box} min-h-12 px-3`} />
          )}
        </label>
      ))}
      <button type="submit" disabled={pending} className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-[26px] bg-plum text-base font-bold text-white disabled:opacity-60">
        <Icon name="pen" size={20} />
        {send}
      </button>
    </form>
  );
}
