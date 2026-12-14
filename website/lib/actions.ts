'use server';

export type FormState = { ok: boolean } | null;

/**
 * Receives the contact and printed-copy forms.
 * There is no inbox yet (it comes with the admin panel), so submissions are only logged on the server.
 */
export async function sendMessage(kind: 'contact' | 'printed', _prev: FormState, data: FormData): Promise<FormState> {
  const fields: Record<string, string> = {};
  for (const [key, value] of data.entries()) {
    if (typeof value === 'string' && !key.startsWith('$')) fields[key] = value.slice(0, 2000);
  }
  if (!fields.name?.trim()) return { ok: false };
  console.info(`[form:${kind}]`, fields);
  return { ok: true };
}
