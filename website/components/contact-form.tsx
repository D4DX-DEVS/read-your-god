'use client';

import { useActionState } from 'react';
import { Icon } from './icons';
import { sendMessage } from '@/lib/actions';

export type Field = {
  name: string;
  label: string;
  multi?: boolean;
  required?: boolean;
  type?: string;
  defaultValue?: string;
  maxLength?: number;
};

export function ContactForm({
  kind,
  lang,
  fields,
  send,
  sent,
  failed,
}: {
  kind: 'contact' | 'printed';
  lang: string;
  fields: Field[];
  send: string;
  sent: string;
  failed: string;
}) {
  const [state, action, pending] = useActionState(sendMessage.bind(null, kind, lang), null);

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
      {fields.map((f) => {
        // After a failed send the form resets to these, so nothing the visitor typed is lost.
        const value = state?.values?.[f.name] ?? f.defaultValue;
        return (
          <label key={f.name} className="flex flex-col gap-1.5 text-sm font-bold text-muted">
            {f.label}
            {f.multi ? (
              <textarea name={f.name} required={f.required} maxLength={f.maxLength} defaultValue={value} rows={4} className={`${box} resize-none p-3`} />
            ) : (
              <input
                name={f.name}
                type={f.type ?? 'text'}
                required={f.required}
                maxLength={f.maxLength}
                min={f.type === 'number' ? 1 : undefined}
                max={f.type === 'number' ? 9999 : undefined}
                defaultValue={value}
                className={`${box} min-h-12 px-3`}
              />
            )}
          </label>
        );
      })}
      {state && (
        <p role="alert" className="m-0 text-sm font-bold text-rust">
          {failed}
        </p>
      )}
      <button type="submit" disabled={pending} className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-[26px] bg-plum text-base font-bold text-white disabled:opacity-60">
        <Icon name="pen" size={20} />
        {send}
      </button>
    </form>
  );
}
