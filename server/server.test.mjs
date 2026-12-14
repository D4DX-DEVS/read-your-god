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
