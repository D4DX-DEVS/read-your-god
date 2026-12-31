'use client';

import { useActionState } from 'react';
import { card, field } from './admin-ui';
import { Icon } from './icons';
import { login } from '@/lib/admin-actions';

export function AdminLogin({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState(login, null);
  const message = state?.error ?? notice;

  return (
    <form action={action} className={`mx-auto mt-[6vh] flex w-full max-w-[420px] flex-col gap-5 p-7 sm:p-9 ${card}`}>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-gold/60 text-wine">
          <Icon name="shield" size={32} />
        </span>
        <h1 className="m-0 text-[26px] leading-tight font-black text-wine">Admin sign in</h1>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
        Admin token
        <input
          name="token"
          type="password"
          required
          autoComplete="current-password"
          className={`min-h-12 font-normal ${field}`}
        />
      </label>
      {message && (
        <p role="alert" className="m-0 text-sm font-semibold text-rust">
          {message}
        </p>
      )}
      <button type="submit" disabled={pending} className="min-h-[52px] rounded-full bg-wine text-base font-bold text-on-wine disabled:opacity-60">
        Sign in
      </button>
    </form>
  );
}
