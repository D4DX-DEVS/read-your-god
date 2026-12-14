// Cloudflare Worker + D1 version of ../server.mjs (same API). Secrets: ADMIN_TOKEN, WEBSITE_SECRET (optional). Binding: DB (D1).
const SCHEMA = {
  ask: { name: [1, 120], language: [0, 8], question: [1, 4000], contact: [0, 200], chapter: [0, 4], uiLang: [0, 8] },
  report: { comment: [1, 4000], chapter: [0, 4], uiLang: [0, 8] },
  printed: { name: [1, 120], address: [1, 1000], language: [0, 8], copies: [1, 4], uiLang: [0, 8] },
};
const MAX_BODY = 20_000;
const LIMIT = 10; // submissions per IP per hour

const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

const csv = (rows) => {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r.data)))];
  return [['id', 'kind', 'created', 'handled', ...cols].map(q).join(',')]
    .concat(rows.map((r) => [r.id, r.kind, r.created, r.handled, ...cols.map((c) => r.data[c])].map(q).join(',')))
    .join('\n');
};

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'GET' && url.pathname === '/health') return json({ ok: true });

    if (url.pathname.startsWith('/admin/')) {
      const auth = req.headers.get('authorization');
      if (!env.ADMIN_TOKEN || auth !== `Bearer ${env.ADMIN_TOKEN}`) return json({ error: 'unauthorized' }, 401);
      if (req.method === 'GET' && url.pathname === '/admin/submissions') {
        const kind = url.searchParams.get('kind');
        const { results } = await (kind
          ? env.DB.prepare('SELECT * FROM submissions WHERE kind=? ORDER BY id DESC LIMIT 1000').bind(kind)
          : env.DB.prepare('SELECT * FROM submissions ORDER BY id DESC LIMIT 1000')
        ).all();
        const rows = results.map((r) => ({ ...r, data: JSON.parse(r.data) }));
        return url.searchParams.get('format') === 'csv'
          ? new Response(csv(rows), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
          : json(rows);
      }
      const m = url.pathname.match(/^\/admin\/submissions\/(\d+)\/handled$/);
      if (req.method === 'POST' && m) {
        const r = await env.DB.prepare('UPDATE submissions SET handled=1 WHERE id=?').bind(Number(m[1])).run();
        return json({ ok: r.meta.changes > 0 }, r.meta.changes ? 200 : 404);
      }
      return json({ error: 'not found' }, 404);
    }

    const m = url.pathname.match(/^\/v1\/(ask|report|printed)$/);
    if (!m) return json({ error: 'not found' }, 404);
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

    // The website posts forms for its visitors. When it proves itself with WEBSITE_SECRET, rate-limit the visitor IP it forwards, not its own.
    const fromWebsite = env.WEBSITE_SECRET && req.headers.get('x-website-secret') === env.WEBSITE_SECRET;
    const ip = await sha((fromWebsite && req.headers.get('x-client-ip')) || req.headers.get('cf-connecting-ip') || 'unknown'); // hashed: no raw IPs stored
    const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM hits WHERE ip=? AND at > datetime('now','-1 hour')").bind(ip).first();
    if (n >= LIMIT) return json({ error: 'too many requests' }, 429);

    const text = await req.text();
    if (text.length > MAX_BODY) return json({ error: 'too large' }, 413);
    let j;
    try { j = JSON.parse(text); } catch { return json({ error: 'invalid json' }, 400); }
    if (!j || typeof j !== 'object' || Array.isArray(j)) return json({ error: 'invalid body' }, 400);

    const data = {};
    for (const [f, [required, max]] of Object.entries(SCHEMA[m[1]])) {
      const v = typeof j[f] === 'string' ? j[f].trim() : '';
      if (required && !v) return json({ error: `${f} required` }, 422);
      if (v.length > max) return json({ error: `${f} too long` }, 422);
      if (v) data[f] = v;
    }
    if (m[1] === 'printed' && !(Number(data.copies) >= 1)) return json({ error: 'copies invalid' }, 422);

    const [ins] = await env.DB.batch([
      env.DB.prepare('INSERT INTO submissions(kind,data) VALUES(?,?)').bind(m[1], JSON.stringify(data)),
      env.DB.prepare('INSERT INTO hits(ip) VALUES(?)').bind(ip),
      env.DB.prepare("DELETE FROM hits WHERE at < datetime('now','-1 day')"),
    ]);
    return json({ ok: true, id: ins.meta.last_row_id }, 201);
  },
};
