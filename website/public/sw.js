// READ your GOD service worker: pages come from the network first and from the last saved copy when offline.
const PAGES = 'ryg-pages-1';
const FILES = 'ryg-files-1';
const MAX_FILES = 400;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

const isFile = (path) => /^\/(_next\/static|art|icons)\//.test(path) || path === '/sprite.svg';

async function keep(cacheName, request, response) {
  if (!response.ok || response.redirected) return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
}

/** Files under /_next/static have a new name in every build, so old ones pile up: drop the oldest. */
async function trim() {
  const cache = await caches.open(FILES);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_FILES)).map((k) => cache.delete(k)));
}

async function page(request) {
  try {
    const res = await fetch(request);
    await keep(PAGES, request.url.split('?')[0], res.clone()).catch(() => {});
    return res;
  } catch {
    const url = new URL(request.url);
    const cache = await caches.open(PAGES);
    return (
      (await cache.match(url.origin + url.pathname)) ??
      (await cache.match(`${url.origin}/${url.pathname.split('/')[1]}/contents`)) ??
      new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>Offline</title><body style="font:18px/1.6 sans-serif;padding:15vh 24px;text-align:center;background:#fff6ea;color:#2b161b"><p>You are offline, and this page has not been saved yet.</p>', {
        status: 503,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })
    );
  }
}

async function file(request) {
  const hashed = new URL(request.url).pathname.startsWith('/_next/');
  const saved = await caches.match(request, { cacheName: FILES });
  if (saved && hashed) return saved;
  try {
    const res = await fetch(request);
    await keep(FILES, request, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    if (saved) return saved;
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/admin')) return;
  if (isFile(url.pathname)) e.respondWith(file(e.request));
  else if (e.request.mode === 'navigate' || url.pathname.endsWith('/book.json')) e.respondWith(page(e.request));
});

/** Saves pages plus the scripts, styles and fonts they use. Reports progress, then whether all of it worked. */
async function save(urls, port) {
  const files = new Set(['/sprite.svg', '/art/book-stack.webp', '/art/lattice.svg', '/art/books.webp', '/art/books-search.webp', '/art/open-book.svg', '/art/title.png', '/art/dedication-frame.png', '/art/verse-frame.png', '/art/star.svg']);
  let done = 0;
  let ok = true;
  const collect = (text) => {
    for (const m of text.matchAll(/\/_next\/static\/[\w\-./~%[\]()]+?\.(?:js|css|woff2)/g)) files.add(m[0]);
  };
  const all = async (list, work) => {
    const queue = [...list];
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let u = queue.shift(); u; u = queue.shift()) {
        await work(u).catch(() => { ok = false; });
        port.postMessage({ share: Math.min(1, ++done / (urls.length + 30)) });
      }
    }));
  };
  const get = async (u) => {
    const res = await fetch(u);
    if (!res.ok) throw new Error(u);
    return res;
  };
  await all(urls, async (u) => {
    const res = await get(u);
    collect(await res.clone().text());
    await keep(PAGES, new URL(u, location.origin).href, res);
  });
  const cache = await caches.open(FILES);
  const fetchFile = async (u) => {
    let res = await cache.match(u);
    if (!res) {
      res = await get(u);
      await cache.put(u, res.clone());
    }
    if (u.endsWith('.css')) {
      const css = await res.text();
      for (const m of css.matchAll(/url\(([^)]+\.woff2)[^)]*\)/g)) fonts.add(new URL(m[1].replace(/['"]/g, ''), new URL(u, location.origin)).pathname);
    }
  };
  const fonts = new Set();
  await all(files, fetchFile);
  await all([...fonts].filter((f) => !files.has(f)), fetchFile);
  port.postMessage({ ok });
}

self.addEventListener('message', (e) => {
  if (e.data?.type === 'save') e.waitUntil(save(e.data.urls, e.ports[0]).catch(() => e.ports[0].postMessage({ ok: false })));
  else return;
  e.waitUntil(trim());
});
