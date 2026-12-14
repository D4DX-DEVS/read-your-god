import { cookies } from 'next/headers';

/**
 * Server-side client for the backend's admin API (server/server.mjs or the Cloudflare Worker).
 * The admin token lives in an httpOnly cookie and is only ever sent from here, never to the browser's JS.
 */
export const KINDS = ['ask', 'report', 'printed'] as const;
export type Kind = (typeof KINDS)[number];
export type Submission = { id: number; kind: string; created: string; handled: number; data: Record<string, string> };

export const ADMIN_COOKIE = 'ryg_admin';
export const ADMIN_PATH = '/admin';

export const asKind = (value: unknown): Kind | undefined => KINDS.find((k) => k === value);

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(ADMIN_COOKIE)?.value;
}

/** Throws when API_BASE is missing or the backend is unreachable; callers turn that into a message. */
export function adminFetch(token: string, path: string, init?: RequestInit): Promise<Response> {
  const base = (process.env.API_BASE ?? '').replace(/\/+$/, '');
  return fetch(`${base}${path}`, { ...init, cache: 'no-store', headers: { Authorization: `Bearer ${token}` } });
}

/** Whether the backend accepts this token. An unknown kind returns an empty list, so the call is cheap. */
export async function checkToken(token: string): Promise<'ok' | 'unauthorized' | 'unreachable'> {
  try {
    const { status } = await adminFetch(token, '/admin/submissions?kind=none');
    return status === 200 ? 'ok' : status === 401 ? 'unauthorized' : 'unreachable';
  } catch {
    return 'unreachable';
  }
}

export type ListResult = { ok: true; rows: Submission[] } | { ok: false; reason: 'unauthorized' | 'unreachable' };

/** Newest 1000 submissions of every kind (the backend's own cap). */
export async function listSubmissions(token: string): Promise<ListResult> {
  try {
    const res = await adminFetch(token, '/admin/submissions');
    if (res.status === 401) return { ok: false, reason: 'unauthorized' };
    if (!res.ok) return { ok: false, reason: 'unreachable' };
    return { ok: true, rows: (await res.json()) as Submission[] };
  } catch {
    return { ok: false, reason: 'unreachable' };
  }
}
