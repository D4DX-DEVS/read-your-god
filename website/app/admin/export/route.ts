import type { NextRequest } from 'next/server';
import { adminFetch, asKind, getToken } from '@/lib/admin';

/** CSV download of the inbox (optionally one kind), fetched from the backend with the signed-in admin's token. */
export async function GET(request: NextRequest) {
  const token = await getToken();
  if (!token) return new Response('Unauthorized', { status: 401 });

  const kind = asKind(request.nextUrl.searchParams.get('kind'));
  let res: Response;
  try {
    res = await adminFetch(token, `/admin/submissions?format=csv${kind ? `&kind=${kind}` : ''}`);
  } catch {
    return new Response('Backend unreachable', { status: 502 });
  }
  if (res.status === 401) return new Response('Unauthorized', { status: 401 });
  if (!res.ok) return new Response('Backend error', { status: 502 });

  return new Response(res.body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="submissions${kind ? `-${kind}` : ''}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
