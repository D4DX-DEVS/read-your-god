// READ your GOD backend: receives the app's three forms, stores them in SQLite, gives staff a token-protected list.
// Zero dependencies; needs Node 22.5+ (node:sqlite). Run: ADMIN_TOKEN=secret node server.mjs
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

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
      return send(res, 404, { error: 'not found' });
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
