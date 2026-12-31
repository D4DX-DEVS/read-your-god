'use server';

import { headers } from 'next/headers';
import { hasLang } from './langs';

/** On failure the typed values come back so the form can keep them. */
export type FormState = { ok: boolean; values?: Record<string, string> } | null;

/** Website form -> backend endpoint, and form field -> backend field (SCHEMA in ../server/server.mjs). */
const ROUTES = {
  contact: { path: 'ask', fields: { name: 'name', language: 'language', question: 'question', reply: 'contact' } },
  printed: { path: 'printed', fields: { name: 'name', address: 'address', language: 'language', copies: 'copies' } },
} as const;

/**
 * Receives the contact and printed-copy forms and posts them to the backend (API_BASE),
 * where staff read them in the admin inbox (/admin).
 */
export async function sendMessage(kind: 'contact' | 'printed', lang: string, _prev: FormState, data: FormData): Promise<FormState> {
  if (!Object.hasOwn(ROUTES, kind)) return { ok: false };
  const route = ROUTES[kind];

  const values: Record<string, string> = {};
  const body: Record<string, string> = hasLang(lang) ? { uiLang: lang } : {};
  for (const [field, target] of Object.entries(route.fields)) {
    const value = data.get(field);
    const text = typeof value === 'string' ? value.trim() : '';
    values[field] = text;
    // The backend caps `language` at 8 characters and rejects anything longer.
    if (text) body[target] = target === 'language' ? text.slice(0, 8) : text;
  }

  // The backend rate-limits per IP and would otherwise see every visitor as this server.
  // With WEBSITE_SECRET (same value on the backend) it counts the visitor's own IP instead.
  const secret = process.env.WEBSITE_SECRET;
  // Cloudflare sets CF-Connecting-IP itself; visitors can put anything first in X-Forwarded-For, so that is only for other hosts.
  const sent = await headers();
  const visitorIp = sent.get('cf-connecting-ip') ?? sent.get('x-forwarded-for')?.split(',')[0].trim() ?? '';
  const forwarded: Record<string, string> =
    secret && /^[0-9a-fA-F:.]{2,45}$/.test(visitorIp) ? { 'X-Website-Secret': secret, 'X-Client-IP': visitorIp } : {};

  try {
    const base = (process.env.API_BASE ?? '').replace(/\/+$/, '');
    const res = await fetch(`${base}/v1/${route.path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...forwarded },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) return { ok: true };
    console.error(`[form:${kind}] backend answered ${res.status}`);
  } catch (error) {
    console.error(`[form:${kind}] backend unreachable`, error instanceof Error ? error.message : error);
  }
  return { ok: false, values };
}
