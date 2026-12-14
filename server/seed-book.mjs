// Loads the book from the repo's content files into a backend (this server or the Cloudflare Worker).
// It REPLACES whatever book the backend has, including edits made in the admin panel.
// Run: API_BASE=http://localhost:8080 ADMIN_TOKEN=... node seed-book.mjs
import { readFileSync } from 'node:fs';
import { LANGS } from './book.mjs';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const base = (process.env.API_BASE || '').replace(/\/+$/, '');
if (!base || !process.env.ADMIN_TOKEN) {
  console.error('Set API_BASE and ADMIN_TOKEN.');
  process.exit(1);
}

// Chapter ids are the positions in assets/content/en.json, which is also how the translation files refer to them ("i").
// Slugs are the website's existing ones where a chapter has one, so its URLs keep working.
const webSlugs = new Map(read('../website/content/chapters.json').map((c) => [c.title.en, c.slug]));
const slugify = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const docs = {
  en: read('../assets/content/en.json').map((c, id) => ({ id, slug: webSlugs.get(c.title) ?? slugify(c.title), part: c.part, page: c.page, title: c.title, blocks: c.blocks })),
};
for (const lang of LANGS.slice(1)) docs[lang] = read(`../assets/content/${lang}.json`).map((c) => ({ id: c.i, title: c.title, blocks: c.blocks }));

for (const lang of LANGS) {
  const res = await fetch(`${base}/admin/book/${lang}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${process.env.ADMIN_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ chapters: docs[lang] }),
  });
  console.log(lang, docs[lang].length, 'chapters ->', res.status, await res.text());
  if (!res.ok) process.exit(1);
}
