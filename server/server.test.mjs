import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from './server.mjs';

const s = createServer({ dbPath: ':memory:', adminToken: 'tok' });
await new Promise((r) => s.listen(0, r));
const base = `http://127.0.0.1:${s.address().port}`;
const post = (p, b) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
const adm = { headers: { Authorization: 'Bearer tok' } };

test('stores valid forms, rejects invalid ones', async () => {
  assert.equal((await post('/v1/ask', { name: ' Ali ', question: 'Why?', app: 'x' })).status, 201);
  assert.equal((await post('/v1/ask', { name: 'Ali' })).status, 422);
  assert.equal((await post('/v1/report', { comment: 'typo' })).status, 201);
  assert.equal((await post('/v1/printed', { name: 'A', address: 'B', copies: '0' })).status, 422);
  assert.equal((await post('/v1/printed', { name: 'A', address: 'B', copies: '2' })).status, 201);
  assert.equal((await post('/v1/nope', {})).status, 404);
  assert.equal((await fetch(base + '/v1/ask')).status, 405);
});

test('admin needs the token; lists, exports csv, marks handled', async () => {
  assert.equal((await fetch(base + '/admin/submissions')).status, 401);
  const rows = await (await fetch(base + '/admin/submissions', adm)).json();
  assert.equal(rows.length, 3);
  assert.equal(rows.find((r) => r.kind === 'ask').data.name, 'Ali');
  assert.equal(rows.find((r) => r.kind === 'ask').data.app, undefined);
  const csv = await (await fetch(base + '/admin/submissions?format=csv', adm)).text();
  assert.match(csv, /"Why\?"/);
  const id = rows[0].id;
  assert.equal((await fetch(`${base}/admin/submissions/${id}/handled`, { method: 'POST', ...adm })).status, 200);
});

test('rate limit kicks in', async () => {
  let last;
  for (let i = 0; i < 12; i++) last = (await post('/v1/report', { comment: 'x' })).status;
  assert.equal(last, 429);
});

test('book: admin imports, edits and removes; everyone else only reads', async () => {
  const get = async (p) => { const r = await fetch(base + p); return [r.status, await r.json()]; };
  const admin = (method, p, body) =>
    fetch(base + p, { method, headers: { Authorization: 'Bearer tok' }, body: body && JSON.stringify(body) }).then(async (r) => [r.status, await r.json()]);
  const en = [
    { id: 0, slug: 'who-is-god', part: 'pMain', page: 13, title: 'Who is God?', blocks: [{ t: 'p', x: 'One.' }, { t: 'verse', x: 'Say: He is Allah', r: '112:1' }] },
    { id: 1, slug: 'notes', part: 'pBack', title: 'Notes', blocks: [] },
  ];

  assert.equal((await get('/v1/book/en'))[0], 404); // nothing imported yet
  assert.equal((await fetch(base + '/admin/book/en', { method: 'PUT', body: JSON.stringify({ chapters: en }) })).status, 401);
  assert.equal((await admin('PUT', '/admin/book/ml', { chapters: [] }))[0], 409); // English first
  assert.equal((await admin('PUT', '/admin/book/en', { chapters: [{ ...en[0], slug: 'Bad Slug' }] }))[0], 422);
  assert.equal((await admin('PUT', '/admin/book/en', { chapters: [{ ...en[0], blocks: [{ t: 'script', x: 'x' }] }] }))[0], 422);
  assert.equal((await admin('PUT', '/admin/book/en', { chapters: en }))[0], 200);
  // A translation of an unknown chapter (id 9) is dropped on import.
  assert.equal((await admin('PUT', '/admin/book/ml', { chapters: [{ id: 0, title: 'ദൈവം ആരാണ്?', blocks: [{ t: 'p', x: 'ഒന്ന്.' }] }, { id: 9, title: 'x', blocks: [] }] }))[0], 200);

  const [, book] = await get('/v1/book/en');
  assert.deepEqual(book.chapters.map((c) => c.slug), ['who-is-god', 'notes']);
  assert.equal(book.chapters[0].blocks[1].r, '112:1');
  assert.deepEqual((await get('/v1/book/ml'))[1].chapters.map((c) => c.id), [0]);
  const before = (await get('/v1/book'))[1];
  assert.deepEqual(Object.keys(before.langs).sort(), ['en', 'ml']);

  // Edit one chapter; add a translation for a chapter that had none; reject bad input and unknown chapters.
  assert.equal((await admin('PUT', '/admin/book/en/0', { title: 'Who is God', blocks: [{ t: 'p', x: ' Only one. ' }] }))[0], 200);
  assert.equal((await admin('PUT', '/admin/book/ml/1', { title: 'കുറിപ്പുകൾ', blocks: [] }))[0], 200);
  assert.equal((await admin('PUT', '/admin/book/en/0', { title: '', blocks: [] }))[0], 422);
  assert.equal((await admin('PUT', '/admin/book/en/0', { title: 'x', blocks: [{ t: 'li', x: 'a', u: 'javascript:alert(1)' }] }))[0], 422);
  assert.equal((await admin('PUT', '/admin/book/en/7', { title: 'x', blocks: [] }))[0], 404);
  const edited = (await get('/v1/book/en'))[1];
  assert.deepEqual([edited.chapters[0].title, edited.chapters[0].blocks[0].x, edited.chapters[0].slug], ['Who is God', 'Only one.', 'who-is-god']);
  assert.ok((await get('/v1/book'))[1].version > before.version);

  // Removing a translation leaves English; removing the English chapter removes it everywhere.
  assert.equal((await admin('DELETE', '/admin/book/ml/1'))[0], 200);
  assert.deepEqual((await get('/v1/book/ml'))[1].chapters.map((c) => c.id), [0]);
  assert.equal((await get('/v1/book/en'))[1].chapters.length, 2);
  assert.equal((await admin('DELETE', '/admin/book/en/0'))[0], 200);
  assert.deepEqual((await get('/v1/book/en'))[1].chapters.map((c) => c.id), [1]);
  assert.deepEqual((await get('/v1/book/ml'))[1].chapters, []);

  // No write access without the admin routes.
  assert.equal((await fetch(base + '/v1/book/en', { method: 'PUT', body: '{}' })).status, 404);
  assert.equal((await fetch(base + '/admin/book/en/1', { method: 'DELETE' })).status, 401);
});

test('website secret makes the limit count the forwarded visitor IP', async () => {
  const w = createServer({ dbPath: ':memory:', websiteSecret: 'web' });
  await new Promise((r) => w.listen(0, r));
  const send = (headers) =>
    fetch(`http://127.0.0.1:${w.address().port}/v1/report`, { method: 'POST', headers, body: JSON.stringify({ comment: 'x' }) }).then((r) => r.status);
  const visitor = (ip) => ({ 'X-Website-Secret': 'web', 'X-Client-IP': ip });
  try {
    for (let i = 0; i < 10; i++) assert.equal(await send(visitor('203.0.113.1')), 201);
    assert.equal(await send(visitor('203.0.113.1')), 429); // that visitor is out
    assert.equal(await send(visitor('203.0.113.2')), 201); // another visitor is not
    // Without the right secret the header is ignored: everything counts against the sender's own IP.
    for (let i = 0; i < 10; i++) assert.equal(await send({ 'X-Client-IP': `198.51.100.${i}` }), 201);
    assert.equal(await send({ 'X-Client-IP': '198.51.100.99' }), 429);
    assert.equal(await send({ 'X-Website-Secret': 'wrong', 'X-Client-IP': '198.51.100.98' }), 429);
  } finally {
    w.close();
  }
});

test.after(() => s.close());
