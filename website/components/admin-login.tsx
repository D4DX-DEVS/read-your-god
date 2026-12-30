'use client';

import { useActionState } from 'react';
import { login } from '@/lib/admin-actions';

export function AdminLogin({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState(login, null);
  const message = state?.error ?? notice;

  return (
    <form action={action} className="mx-auto flex w-full max-w-[420px] flex-col gap-4 rounded-2xl border border-line bg-card p-8">
      <h1 className="m-0 display text-2xl text-ink">Admin sign in</h1>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
        Admin token
        <input
          name="token"
          type="password"
          required
          autoComplete="current-password"
          className="min-h-12 rounded-xl border border-edge bg-white px-3 text-base font-normal text-ink outline-0 focus:border-wine"
        />
      </label>
      {message && (
        <p role="alert" className="m-0 text-sm font-semibold text-rust">
          {message}
        </p>
      )}
      <button type="submit" disabled={pending} className="min-h-[52px] rounded-xl bg-wine text-base font-semibold text-on-wine disabled:opacity-60">
        Sign in
      </button>
    </form>
  );
}
