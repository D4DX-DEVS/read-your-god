// Runs the Worker's book API under Node with a small stand-in for D1 backed by node:sqlite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from './worker.mjs';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const statement = (sql, args = []) => ({
  bind: (...a) => statement(sql, a),
  first: async () => db.prepare(sql).get(...args) ?? null,
  all: async () => ({ results: db.prepare(sql).all(...args) }),
  run: async () => {
    const r = db.prepare(sql).run(...args);
    return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
  },
});
const env = { ADMIN_TOKEN: 'tok', DB: { prepare: (sql) => statement(sql), batch: (list) => Promise.all(list.map((s) => s.run())) } };

const call = async (method, path, body, token = 'tok') => {
  const res = await worker.fetch(
    new Request(`https://api.test${path}`, { method, headers: token ? { Authorization: `Bearer ${token}` } : {}, body: body && JSON.stringify(body) }),
    env,
  );
  return [res.status, await res.json()];
};

test('worker book: admin imports, edits and removes; everyone else only reads', async () => {
  const en = [
    { id: 0, slug: 'who-is-god', part: 'pMain', page: 13, title: 'Who is God?', blocks: [{ t: 'p', x: 'One.' }] },
    { id: 1, slug: 'notes', part: 'pBack', title: 'Notes', blocks: [] },
  ];
  assert.equal((await call('GET', '/v1/book/en', undefined, null))[0], 404);
  assert.equal((await call('PUT', '/admin/book/en', { chapters: en }, null))[0], 401);
  assert.equal((await call('PUT', '/admin/book/ml', { chapters: [] }))[0], 409);
  assert.equal((await call('PUT', '/admin/book/en', { chapters: [{ ...en[0], part: 'nope' }] }))[0], 422);
  assert.equal((await call('PUT', '/admin/book/en', { chapters: en }))[0], 200);
  assert.equal((await call('PUT', '/admin/book/ml', { chapters: [{ id: 0, title: 'ദൈവം ആരാണ്?', blocks: [{ t: 'p', x: 'ഒന്ന്.' }] }] }))[0], 200);

  assert.deepEqual((await call('GET', '/v1/book/en', undefined, null))[1].chapters.map((c) => c.slug), ['who-is-god', 'notes']);
  const before = (await call('GET', '/v1/book', undefined, null))[1];
  assert.deepEqual(Object.keys(before.langs).sort(), ['en', 'ml']);

  assert.equal((await call('PUT', '/admin/book/en/0', { title: 'Who is God', blocks: [{ t: 'p', x: 'Only one.' }] }))[0], 200);
  assert.equal((await call('PUT', '/admin/book/en/0', { title: 'x', blocks: [{ t: 'p', x: '' }] }))[0], 422);
  assert.equal((await call('PUT', '/admin/book/en/7', { title: 'x', blocks: [] }))[0], 404);
  assert.equal((await call('GET', '/v1/book/en', undefined, null))[1].chapters[0].title, 'Who is God');
  assert.ok((await call('GET', '/v1/book', undefined, null))[1].version > before.version);

  assert.equal((await call('DELETE', '/admin/book/en/0'))[0], 200);
  assert.deepEqual((await call('GET', '/v1/book/en', undefined, null))[1].chapters.map((c) => c.id), [1]);
  assert.deepEqual((await call('GET', '/v1/book/ml', undefined, null))[1].chapters, []);
  assert.equal((await call('DELETE', '/admin/book/en/1', undefined, null))[0], 401);
});

test('worker forms still work', async () => {
  assert.equal((await call('POST', '/v1/report', { comment: 'typo' }, null))[0], 201);
  assert.equal((await call('GET', '/admin/submissions'))[1].length, 1);
});
