// Cloudflare Worker + D1 version of ../server.mjs (same API). Secrets: ADMIN_TOKEN, WEBSITE_SECRET (optional). Binding: DB (D1).
import { LANGS, MAX_BOOK_BODY, cleanDoc, onlyKnown, withChapter, withoutChapter } from '../book.mjs';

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

// The book: one row per language, `chapters` is that language's JSON document (see ../book.mjs).
const bookRow = (env, lang) => env.DB.prepare('SELECT version, chapters FROM book WHERE lang=?').bind(lang).first();
const bookDoc = async (env, lang) => JSON.parse((await bookRow(env, lang))?.chapters ?? '[]');
const saveBook = (env, lang, doc) =>
  env.DB.prepare('INSERT INTO book(lang,chapters) VALUES(?,?) ON CONFLICT(lang) DO UPDATE SET chapters=excluded.chapters, version=version+1')
    .bind(lang, JSON.stringify(doc))
    .run();

// PUT /admin/book/:lang replaces a language; PUT or DELETE /admin/book/:lang/:id changes one chapter.
// English owns the chapter list: removing a chapter there removes its translations too. Returns [status, body].
async function adminBook(env, method, lang, id, body) {
  const en = await bookDoc(env, 'en');
  if (id === undefined) {
    if (method !== 'PUT') return [405, { error: 'PUT only' }];
    const doc = cleanDoc(lang, body?.chapters);
    if (lang !== 'en' && !en.length) return [409, { error: 'import English first' }];
    await saveBook(env, lang, lang === 'en' ? doc : onlyKnown(doc, en));
    if (lang === 'en') for (const l of LANGS.slice(1)) if (await bookRow(env, l)) await saveBook(env, l, onlyKnown(await bookDoc(env, l), doc));
    return [200, { ok: true }];
  }
  if (!en.some((c) => c.id === id)) return [404, { error: 'no such chapter' }];
  if (method === 'PUT') await saveBook(env, lang, withChapter(await bookDoc(env, lang), id, body));
  else if (method === 'DELETE') for (const l of lang === 'en' ? LANGS : [lang]) { if (await bookRow(env, l)) await saveBook(env, l, withoutChapter(await bookDoc(env, l), id)); }
  else return [405, { error: 'PUT or DELETE only' }];
  return [200, { ok: true }];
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
      const b = url.pathname.match(/^\/admin\/book\/(en|ml|hi|ur)(?:\/(\d+))?$/);
      if (b) {
        const text = await req.text();
        if (text.length > MAX_BOOK_BODY) return json({ error: 'too large' }, 413);
        let body;
        try { body = text ? JSON.parse(text) : undefined; } catch { return json({ error: 'invalid json' }, 400); }
        try {
          const [status, out] = await adminBook(env, req.method, b[1], b[2] === undefined ? undefined : Number(b[2]), body);
          return json(out, status);
        } catch (e) {
          return json({ error: e.message }, 422);
        }
      }
      return json({ error: 'not found' }, 404);
    }

    // The book, read-only for the app and the website. /v1/book gives the versions, /v1/book/:lang one language.
    if (req.method === 'GET' && url.pathname === '/v1/book') {
      const { results } = await env.DB.prepare('SELECT lang, version FROM book').all();
      const langs = Object.fromEntries(results.map((r) => [r.lang, r.version]));
      return json({ version: Object.values(langs).reduce((a, v) => a + v, 0), langs });
    }
    const bk = req.method === 'GET' && url.pathname.match(/^\/v1\/book\/(en|ml|hi|ur)$/);
    if (bk) {
      const row = await bookRow(env, bk[1]);
      if (!row) return json({ error: 'not found' }, 404);
      return new Response(`{"lang":"${bk[1]}","version":${row.version},"chapters":${row.chapters}}`, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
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
