'use server';

import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE, ADMIN_PATH, adminFetch, getToken } from './admin';

export type LoginState = { error: string } | null;

/** Checks the token against the backend, then keeps it in an httpOnly cookie scoped to /admin for 12 hours. */
export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const token = String(form.get('token') ?? '').trim();
  if (!token || token.length > 500) return { error: 'Enter the admin token.' };

  let status: number;
  try {
    // An unknown kind returns an empty list, so this only tests the token.
    status = (await adminFetch(token, '/admin/submissions?kind=none')).status;
  } catch {
    return { error: 'Cannot reach the backend. Check API_BASE and that the server is running.' };
  }
  if (status === 401) return { error: 'That token was not accepted.' };
  if (status !== 200) return { error: `The backend answered with status ${status}.` };

  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: ADMIN_PATH,
    maxAge: 60 * 60 * 12,
  });
  return null;
}

export async function logout(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: ADMIN_PATH });
}

export async function markHandled(id: number): Promise<void> {
  const token = await getToken();
  if (!token || !Number.isInteger(id)) return;
  try {
    await adminFetch(token, `/admin/submissions/${id}/handled`, { method: 'POST' });
  } catch {
    // The page re-renders below and shows the backend as unreachable.
  }
  refresh();
}
