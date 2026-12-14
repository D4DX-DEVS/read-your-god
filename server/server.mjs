// READ your GOD backend: receives the app's three forms, stores them in SQLite, gives staff a token-protected list.
// Zero dependencies; needs Node 22.5+ (node:sqlite). Run: ADMIN_TOKEN=secret node server.mjs
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { LANGS, MAX_BOOK_BODY, cleanDoc, onlyKnown, withChapter, withoutChapter } from './book.mjs';

// kind -> field -> [required, max length]
const SCHEMA = {
  ask: { name: [1, 120], language: [0, 8], question: [1, 4000], contact: [0, 200], chapter: [0, 4], uiLang: [0, 8] },
  report: { comment: [1, 4000], chapter: [0, 4], uiLang: [0, 8] },
  printed: { name: [1, 120], address: [1, 1000], language: [0, 8], copies: [1, 4], uiLang: [0, 8] },
};
const MAX_BODY = 20_000;
const LIMIT = 10; // submissions per IP per hour

export function createServer({
  dbPath = process.env.DB_PATH || 'data.db',
  adminToken = process.env.ADMIN_TOKEN || '',
  websiteSecret = process.env.WEBSITE_SECRET || '',
} = {}) {
  const db = new DatabaseSync(dbPath);
  db.exec(`CREATE TABLE IF NOT EXISTS submissions(
    id INTEGER PRIMARY KEY, kind TEXT NOT NULL, data TEXT NOT NULL,
    created TEXT NOT NULL DEFAULT (datetime('now')), handled INTEGER NOT NULL DEFAULT 0)`);
  const insert = db.prepare('INSERT INTO submissions(kind,data) VALUES(?,?)');
  // The book: one row per language, `chapters` is that language's JSON document (see book.mjs).
  db.exec('CREATE TABLE IF NOT EXISTS book(lang TEXT PRIMARY KEY, version INTEGER NOT NULL DEFAULT 1, chapters TEXT NOT NULL)');
  const bookRow = (lang) => db.prepare('SELECT version, chapters FROM book WHERE lang=?').get(lang);
  const bookDoc = (lang) => JSON.parse(bookRow(lang)?.chapters ?? '[]');
  const saveBook = (lang, doc) =>
    db.prepare('INSERT INTO book(lang,chapters) VALUES(?,?) ON CONFLICT(lang) DO UPDATE SET chapters=excluded.chapters, version=version+1')
      .run(lang, JSON.stringify(doc));
  const hits = new Map(); // ip -> [timestamps]

  const send = (res, code, body, type = 'application/json') => {
    res.writeHead(code, { 'Content-Type': `${type}; charset=utf-8` });
    res.end(typeof body === 'string' ? body : JSON.stringify(body));
  };
  const limited = (ip) => {
    const now = Date.now();
    const l = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
    l.push(now);
    hits.set(ip, l);
    return l.length > LIMIT;
  };
  const authed = (req) => adminToken && req.headers.authorization === `Bearer ${adminToken}`;
  const csv = (rows) => {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const cols = [...new Set(rows.flatMap((r) => Object.keys(r.data)))];
    return [['id', 'kind', 'created', 'handled', ...cols].map(q).join(',')]
      .concat(rows.map((r) => [r.id, r.kind, r.created, r.handled, ...cols.map((c) => r.data[c])].map(q).join(',')))
      .join('\n');
  };
  const list = (kind) =>
    db.prepare(`SELECT * FROM submissions ${kind ? 'WHERE kind=?' : ''} ORDER BY id DESC LIMIT 1000`)
      .all(...(kind ? [kind] : []))
      .map((r) => ({ ...r, data: JSON.parse(r.data) }));

  const readJson = (req, max) =>
    new Promise((resolve, reject) => {
      let body = '';
      req.on('data', (c) => {
        body += c;
        if (body.length > max) { reject(413); req.destroy(); }
      });
      req.on('end', () => {
        if (!body) return resolve(undefined);
        try { resolve(JSON.parse(body)); } catch { reject(400); }
      });
    });

  // PUT /admin/book/:lang replaces a language; PUT or DELETE /admin/book/:lang/:id changes one chapter.
  // English owns the chapter list: removing a chapter there removes its translations too. Returns [status, body].
  const adminBook = (method, lang, id, body) => {
    const en = bookDoc('en');
    if (id === undefined) {
      if (method !== 'PUT') return [405, { error: 'PUT only' }];
      const doc = cleanDoc(lang, body?.chapters);
      if (lang !== 'en' && !en.length) return [409, { error: 'import English first' }];
      saveBook(lang, lang === 'en' ? doc : onlyKnown(doc, en));
      if (lang === 'en') for (const l of LANGS.slice(1)) if (bookRow(l)) saveBook(l, onlyKnown(bookDoc(l), doc));
      return [200, { ok: true }];
    }
    if (!en.some((c) => c.id === id)) return [404, { error: 'no such chapter' }];
    if (method === 'PUT') saveBook(lang, withChapter(bookDoc(lang), id, body));
    else if (method === 'DELETE') for (const l of lang === 'en' ? LANGS : [lang]) { if (bookRow(l)) saveBook(l, withoutChapter(bookDoc(l), id)); }
    else return [405, { error: 'PUT or DELETE only' }];
    return [200, { ok: true }];
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    // The website posts forms for its visitors. When it proves itself with WEBSITE_SECRET, rate-limit the visitor IP it forwards, not its own.
    const fromWebsite = websiteSecret && req.headers['x-website-secret'] === websiteSecret;
    const ip = (fromWebsite && req.headers['x-client-ip']) || req.socket.remoteAddress; // shortcut: behind a proxy this is the proxy's IP, read X-Forwarded-For once deployed

    if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { ok: true });

    if (url.pathname.startsWith('/admin/')) {
      if (!authed(req)) return send(res, 401, { error: 'unauthorized' });
      if (req.method === 'GET' && url.pathname === '/admin/submissions') {
        const rows = list(url.searchParams.get('kind'));
        return url.searchParams.get('format') === 'csv' ? send(res, 200, csv(rows), 'text/csv') : send(res, 200, rows);
      }
      const m = url.pathname.match(/^\/admin\/submissions\/(\d+)\/handled$/);
      if (req.method === 'POST' && m) {
        const r = db.prepare('UPDATE submissions SET handled=1 WHERE id=?').run(Number(m[1]));
        return send(res, r.changes ? 200 : 404, { ok: !!r.changes });
      }
      const b = url.pathname.match(/^\/admin\/book\/(en|ml|hi|ur)(?:\/(\d+))?$/);
      if (b) {
        return readJson(req, MAX_BOOK_BODY).then(
          (body) => {
            try { send(res, ...adminBook(req.method, b[1], b[2] === undefined ? undefined : Number(b[2]), body)); }
            catch (e) { send(res, 422, { error: e.message }); }
          },
          (code) => send(res, code, { error: code === 413 ? 'too large' : 'invalid json' }),
        );
      }
      return send(res, 404, { error: 'not found' });
    }

    // The book, read-only for the app and the website. /v1/book gives the versions, /v1/book/:lang one language.
    if (req.method === 'GET' && url.pathname === '/v1/book') {
      const langs = Object.fromEntries(db.prepare('SELECT lang, version FROM book').all().map((r) => [r.lang, r.version]));
      return send(res, 200, { version: Object.values(langs).reduce((a, v) => a + v, 0), langs });
    }
    const bk = req.method === 'GET' && url.pathname.match(/^\/v1\/book\/(en|ml|hi|ur)$/);
    if (bk) {
      const row = bookRow(bk[1]);
      return row ? send(res, 200, `{"lang":"${bk[1]}","version":${row.version},"chapters":${row.chapters}}`) : send(res, 404, { error: 'not found' });
    }

    const m = url.pathname.match(/^\/v1\/(ask|report|printed)$/);
    if (!m) return send(res, 404, { error: 'not found' });
    if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
    if (limited(ip)) return send(res, 429, { error: 'too many requests' });

    let body = '';
    let tooBig = false;
    req.on('data', (c) => {
      body += c;
      if (body.length > MAX_BODY) { tooBig = true; req.destroy(); }
    });
    req.on('end', () => {
      if (tooBig) return;
      let j;
      try { j = JSON.parse(body); } catch { return send(res, 400, { error: 'invalid json' }); }
      if (!j || typeof j !== 'object' || Array.isArray(j)) return send(res, 400, { error: 'invalid body' });
      const data = {};
      for (const [f, [req_, max]] of Object.entries(SCHEMA[m[1]])) {
        const v = typeof j[f] === 'string' ? j[f].trim() : '';
        if (req_ && !v) return send(res, 422, { error: `${f} required` });
        if (v.length > max) return send(res, 422, { error: `${f} too long` });
        if (v) data[f] = v;
      }
      if (m[1] === 'printed' && !(Number(data.copies) >= 1)) return send(res, 422, { error: 'copies invalid' });
      const id = Number(insert.run(m[1], JSON.stringify(data)).lastInsertRowid);
      send(res, 201, { ok: true, id });
    });
  });
  server.on('close', () => db.close());
  return server;
}

if (process.argv[1]?.endsWith('server.mjs')) {
  if (!process.env.ADMIN_TOKEN) console.warn('ADMIN_TOKEN not set: /admin is disabled');
  createServer().listen(process.env.PORT || 8080, () => console.log(`listening on ${process.env.PORT || 8080}`));
}
