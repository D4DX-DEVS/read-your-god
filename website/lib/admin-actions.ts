'use server';

import { refresh, updateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, ADMIN_PATH, adminFetch, getToken } from './admin';
import { BOOK_TAG, type BookBlock } from './book';
import { hasLang } from './langs';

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

export type SaveResult = { ok: true } | { ok: false; error: string };

/** Saves one chapter's title and text in one language, then expires the site's cached copy of the book. */
export async function saveChapter(id: number, lang: string, input: { title: string; blocks: BookBlock[] }): Promise<SaveResult> {
  const token = await getToken();
  if (!token) return { ok: false, error: 'You are signed out. Reload the page and sign in again.' };
  if (!Number.isInteger(id) || !hasLang(lang)) return { ok: false, error: 'Unknown chapter or language.' };
  try {
    const res = await adminFetch(token, `/admin/book/${lang}/${id}`, { method: 'PUT', body: JSON.stringify(input) });
    if (res.ok) {
      updateTag(BOOK_TAG);
      return { ok: true };
    }
    if (res.status === 401) return { ok: false, error: 'Your session is no longer valid. Reload the page and sign in again.' };
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    return { ok: false, error: body?.error ?? `The backend answered with status ${res.status}.` };
  } catch {
    return { ok: false, error: 'Cannot reach the backend.' };
  }
}

/** Removes a chapter: in English that removes it from every language, otherwise only that translation. */
export async function removeChapter(id: number, lang: string): Promise<void> {
  const token = await getToken();
  let removed = false;
  if (token && Number.isInteger(id) && hasLang(lang)) {
    try {
      removed = (await adminFetch(token, `/admin/book/${lang}/${id}`, { method: 'DELETE' })).ok;
    } catch {
      // Reported on the list page below.
    }
  }
  if (removed) updateTag(BOOK_TAG);
  redirect(removed ? '/admin/book' : '/admin/book?failed=1');
}
