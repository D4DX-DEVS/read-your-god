# READ your GOD backend

Zero-dependency Node (22.5+) server for the app's three forms and for the book itself. Storage: SQLite file.

```
ADMIN_TOKEN=<long random string> PORT=8080 DB_PATH=data.db node server.mjs
node --test            # tests
```

| Endpoint | Auth | What |
|---|---|---|
| `POST /v1/ask` `/v1/report` `/v1/printed` | none, 10/hour/IP | JSON body from the app; 201 on success, 422 on invalid fields |
| `GET /admin/submissions[?kind=ask&format=csv]` | `Authorization: Bearer $ADMIN_TOKEN` | newest 1000 |
| `POST /admin/submissions/:id/handled` | bearer | mark done |
| `GET /v1/book` | none | book versions: `{version, langs: {en: 3, ml: 1, …}}` |
| `GET /v1/book/:lang` | none | one language (`en` `ml` `hi` `ur`): `{lang, version, chapters}`; 404 until imported |
| `PUT /admin/book/:lang` | bearer | replace a whole language with `{chapters: [...]}` (this is what `seed-book.mjs` does) |
| `PUT /admin/book/:lang/:id` | bearer | change one chapter: `{title, blocks}`; in a translation this also adds a missing one |
| `DELETE /admin/book/:lang/:id` | bearer | `en`: remove the chapter in every language; otherwise remove that translation |
| `GET /health` | none | liveness |

Serve it behind HTTPS (reverse proxy), then set `kApiBase` in `lib/config.dart` to that URL and rebuild the app.

## The book

The app and the website only read the book (`GET /v1/book…`); staff change it in the website's admin panel (`/admin/book`), which calls the `/admin/book…` routes. Rules shared by this server and the Worker are in `book.mjs`.

- One row per language in table `book`, holding that language's chapters as one JSON document and a `version` that goes up by one on every change. Readers compare versions to know when to download again.
- English owns the chapter list: `[{id, slug, part, page, title, blocks}]`. A translation is `[{id, title, blocks}]`, matched by `id`; a chapter without one is shown in English. `id` and `slug` never change in the admin panel, so links and saved bookmarks keep working after a rename.
- A block is `{t, x, r?, u?}`: `t` is `p` `h` `li` `verse` `hadith` or `credit`, `x` the text, `r` a reference (verse or hadith), `u` an http(s) link. Invalid input is refused with 422 and a message the admin panel shows.
- There is no "add chapter" route. To add chapters or restore removed ones, re-import.

Load (or reload) the book from the repo's content files, `../assets/content/*.json`:

```
API_BASE=http://localhost:8080 ADMIN_TOKEN=... node seed-book.mjs
```

This **replaces** the backend's book, so edits made in the admin panel since the last import are lost. It is needed once per backend (a new database, or the Worker after `schema.sql` is applied).

## Cloudflare (live)

`server/cloudflare/` is the same API as a Worker + D1 database: `https://read-your-god-api.d4dx-fatwa.workers.dev`.
Redeploy: `cd server/cloudflare && npx wrangler deploy`. Rotate the admin token: `npx wrangler secret put ADMIN_TOKEN`.
After a change to `schema.sql` (the `book` table is new): `npx wrangler d1 execute <database name from wrangler.toml> --remote --file=schema.sql`, then deploy, then run `seed-book.mjs` against the Worker URL.

## Rate limit and the website

Forms are limited to 10 per hour per IP. The website (`../website`) posts its forms from its own server, so by default all its visitors share one IP. Set the same `WEBSITE_SECRET` on the backend (env var, or `npx wrangler secret put WEBSITE_SECRET` then redeploy) and on the website: the website then sends `X-Website-Secret` plus the visitor's address in `X-Client-IP`, and the limit counts that address. Without the right secret `X-Client-IP` is ignored, so callers cannot fake it.
App build: `flutter build apk --release --dart-define=API_BASE=https://read-your-god-api.d4dx-fatwa.workers.dev`.
