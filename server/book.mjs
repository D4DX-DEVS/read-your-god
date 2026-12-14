// Book content rules shared by server.mjs and cloudflare/worker.mjs. Pure functions, no I/O.
//
// The book is stored as one document per language: a JSON list of chapters.
//   en (the base, owns the chapter list and its order): [{ id, slug, part, page, title, blocks }]
//   ml, hi, ur (translations, matched to English by id):  [{ id, title, blocks }]
// A block is { t, x, r?, u? }: t = type, x = text, r = reference (verse/hadith), u = link.

export const LANGS = ['en', 'ml', 'hi', 'ur'];
const PARTS = ['pFront', 'pMain', 'pQS', 'pQA', 'pHist', 'pBack'];
const TYPES = ['p', 'h', 'li', 'verse', 'hadith', 'credit'];
export const MAX_BOOK_BODY = 5_000_000;

const text = (v, max) => typeof v === 'string' && v.length <= max;

function cleanTitle(title) {
  if (!text(title, 300) || !title.trim()) throw new Error('title required (300 characters at most)');
  return title.trim();
}

function cleanBlocks(blocks) {
  if (!Array.isArray(blocks) || blocks.length > 2000) throw new Error('blocks must be a list');
  return blocks.map((b, k) => {
    const where = `block ${k + 1}`;
    if (!b || !TYPES.includes(b.t)) throw new Error(`${where}: unknown type`);
    if (!text(b.x, 20_000) || !b.x.trim()) throw new Error(`${where}: text required`);
    const out = { t: b.t, x: b.x.trim() };
    if (b.r) {
      if (!text(b.r, 300)) throw new Error(`${where}: reference too long`);
      out.r = b.r.trim();
    }
    if (b.u) {
      if (!text(b.u, 500) || !/^https?:\/\/\S+$/.test(b.u)) throw new Error(`${where}: link must be an http(s) address`);
      out.u = b.u;
    }
    return out;
  });
}

/** Checks a whole-language document and returns a clean copy. Throws an Error whose message can be shown to the admin. */
export function cleanDoc(lang, chapters) {
  if (!Array.isArray(chapters) || chapters.length > 500) throw new Error('chapters must be a list');
  const ids = new Set();
  const slugs = new Set();
  return chapters.map((c, k) => {
    const where = `chapter ${k + 1}`;
    if (!c || !Number.isInteger(c.id) || c.id < 0 || ids.has(c.id)) throw new Error(`${where}: id must be a unique whole number`);
    ids.add(c.id);
    const out = { id: c.id };
    if (lang === 'en') {
      if (!text(c.slug, 80) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug) || slugs.has(c.slug)) throw new Error(`${where}: slug must be unique, lowercase letters, digits and hyphens`);
      slugs.add(c.slug);
      if (!PARTS.includes(c.part)) throw new Error(`${where}: unknown part`);
      Object.assign(out, { slug: c.slug, part: c.part, page: Number.isInteger(c.page) ? c.page : 0 });
    }
    try {
      return Object.assign(out, { title: cleanTitle(c.title), blocks: cleanBlocks(c.blocks) });
    } catch (e) {
      throw new Error(`${where}: ${e.message}`);
    }
  });
}

/** `doc` with chapter `id` set to the given title and blocks (added when this language had no text for it yet). */
export function withChapter(doc, id, input) {
  const patch = { title: cleanTitle(input?.title), blocks: cleanBlocks(input?.blocks) };
  return doc.some((c) => c.id === id) ? doc.map((c) => (c.id === id ? { ...c, ...patch } : c)) : [...doc, { id, ...patch }];
}

export const withoutChapter = (doc, id) => doc.filter((c) => c.id !== id);

/** Only the chapters that still exist in English. */
export const onlyKnown = (doc, en) => doc.filter((c) => en.some((e) => e.id === c.id));
