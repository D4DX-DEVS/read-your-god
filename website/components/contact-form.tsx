'use client';

import { useActionState } from 'react';
import { Icon } from './icons';
import { btnPrimary } from './ui';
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
      <div role="status" className="flex items-center gap-3 rounded-2xl bg-sage p-6 text-lg font-semibold text-moss">
        <Icon name="check" size={24} />
        {sent}
      </div>
    );
  }

  const box =
    'rounded-xl border border-edge bg-paper text-[17px] font-normal text-ink outline-0 transition-colors focus:border-plum focus:ring-4 focus:ring-plum/10';
  return (
    <form action={action} className="flex flex-col gap-6">
      {fields.map((f) => {
        // After a failed send the form resets to these, so nothing the visitor typed is lost.
        const value = state?.values?.[f.name] ?? f.defaultValue;
        return (
          <label key={f.name} className="flex flex-col gap-2 text-[15px] font-medium text-ink">
            {f.label}
            {f.multi ? (
              <textarea name={f.name} required={f.required} maxLength={f.maxLength} defaultValue={value} rows={5} className={`${box} resize-y p-4`} />
            ) : (
              <input
                name={f.name}
                type={f.type ?? 'text'}
                required={f.required}
                maxLength={f.maxLength}
                min={f.type === 'number' ? 1 : undefined}
                max={f.type === 'number' ? 9999 : undefined}
                defaultValue={value}
                className={`${box} min-h-[52px] px-4`}
              />
            )}
          </label>
        );
      })}
      {state && (
        <p role="alert" className="m-0 rounded-xl bg-blush px-4 py-3 text-[15px] font-medium text-rust">
          {failed}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${btnPrimary} self-start`}>
        <Icon name="pen" size={19} />
        {send}
      </button>
    </form>
  );
}
