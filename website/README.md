# READ your GOD — website

Next.js (App Router, `use cache`) site for the *READ your GOD* booklet, in English, Malayalam, Hindi and Urdu (right to left).

```bash
npm install
npm run dev      # http://localhost:3000 → redirects to /en
npm run build
```

## Deploy (Cloudflare)

The site is the Worker `read-your-god` in the Bodhanam Cloudflare account, built with `@opennextjs/cloudflare` (`wrangler.jsonc`, `open-next.config.ts`). Rendered pages are cached in the R2 bucket and D1 database `read-your-god-cache`.

```bash
npx wrangler auth create bodhanam     # once per computer: sign in as Bodhanam
npx wrangler auth activate bodhanam   # once, in this folder
npm run deploy
```

## Routes

All pages live under `app/[lang]/` (`en`, `ml`, `hi`, `ur`):

| Path | Page |
| --- | --- |
| `/[lang]` | Home |
| `/[lang]/contents` | Contents |
| `/[lang]/[slug]` | Chapter, set in pages that turn (`components/reader.tsx`) |
| `/[lang]/questions` | Questions about Islam |
| `/[lang]/library`, `/settings`, `/menu` | Bookmarks, highlights and notes; text size and theme; all pages |
| `/[lang]/book.json`, `/[lang]/manifest.webmanifest` | Book text for searching and page numbers; web app manifest |
| `/[lang]/quran`, `/audio`, `/downloads`, `/search?q=` | Quran & Sunnah, Audio, Downloads, Search |
| `/[lang]/languages`, `/about`, `/sources`, `/contact`, `/printed-copy`, `/privacy` | Info pages |

## Design

Mobile first, after the wine-red and gold mockup: a wave on top of each page, cards on cream paper, tabs at the bottom (a top bar from 1024 px). Colours are CSS variables in `app/globals.css`, with sepia and night versions. The book drawings are in `public/art/`; the icons in `public/art/sprite.svg` are Lucide's (ISC licence), some with a soft fill added.

The reader lays a chapter out in CSS columns, one page per screen (two from 1024 px), and `lib/page-turn.ts` draws the turning leaf. `components/screen-flip.tsx` turns the whole screen the same way between all other pages. Pages are numbered through the whole book: `components/count-pages.tsx` sets every chapter once in an invisible page of the same size, so the numbers follow the screen and the text size. The title page, Dedication and closing verse have a layout of their own (`PLATES` in `components/blocks.tsx`). What a reader keeps (place, bookmarks, highlights, notes, settings) stays in their browser's localStorage (`lib/store.ts`); there are no accounts.

## Web app

The site can be installed from the browser and works offline (`public/sw.js`, production builds only, needs HTTPS or localhost). Every opened page is kept; Downloads saves the whole book in a language. The installed app opens on Contents in the language it was installed from. `/admin` is never stored.

## Admin inbox (`/admin`)

Staff view of the submissions stored by the backend (`../server`, or its Cloudflare Worker): filter by kind and open/handled, mark as handled, download CSV. English only, not indexed, outside `app/[lang]/`.

- Set `API_BASE` (server-side env, e.g. in `.env.local`) to the backend URL: `API_BASE=http://localhost:8080`.
- Sign in with the backend's `ADMIN_TOKEN`. It is checked against the backend, then kept for 12 hours in an httpOnly cookie scoped to `/admin`; every backend call is made from the server (`lib/admin.ts`, `lib/admin-actions.ts`).
- The backend must be started with `ADMIN_TOKEN` set, otherwise its `/admin` API rejects every token.

## Book editor (`/admin/book`)

Same sign-in as the inbox. Lists every chapter the backend has, with the languages it exists in. Staff can:

- edit a chapter's title and text in any language (blocks: paragraph, heading, list item, Quran verse, hadith, credit line; reorder, add, remove),
- add a missing translation (open the dashed language pill and save),
- remove one translation (readers then see English) or a whole chapter (gone in every language).

Saving or removing expires the site's cached book at once (`updateTag('book')`); the app picks the change up the next time it starts. New chapters cannot be added here: re-import with `../server/seed-book.mjs`.

## Where the book comes from

Chapter list, titles and text are read from the backend (`GET {API_BASE}/v1/book/:lang`, in `lib/book.ts`), cached for a few minutes and expired by the book editor. Visitors can only read it.

If `API_BASE` is not set, the backend is down, or it has no book yet, the site falls back to the chapter list in `content/chapters.json` and shows the design's placeholder text. `content/chapters.json` also still supplies each chapter's `quranRefs` and `audio`, matched by `slug`.

## Content (local JSON)

| File | What it holds |
| --- | --- |
| `content/chapters.json` | Fallback chapter list and per-chapter extras: `slug`, `part`, `title` per language, optional `notTranslated`, `quranRefs`, `audio` |
| `content/i18n/{en,ml,hi,ur}.json` | UI strings |
| `content/site.json` | Featured chapters, home questions, sources, store / WhatsApp / email links, PDF links |

Languages listed in `notTranslated` show the English text with a notice.

The contact and printed-copy forms post to a server action (`lib/actions.ts`) that forwards them to the backend at `API_BASE` (`/v1/ask` and `/v1/printed`), where they show up in the admin inbox. Without `API_BASE`, or if the backend is down, the visitor sees a "couldn't send" message and keeps what they typed.

The backend allows 10 submissions per hour per IP. Set `WEBSITE_SECRET` (server-side env) to the same value as the backend's `WEBSITE_SECRET` so that limit applies to each visitor; without it every visitor shares this server's allowance. The visitor address is `CF-Connecting-IP`, which Cloudflare sets. On another host it is the first entry of `X-Forwarded-For`, so that host or proxy must set the header itself.
