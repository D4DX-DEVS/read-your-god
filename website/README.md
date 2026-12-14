# READ your GOD — website

Next.js (App Router, Cache Components) site for the *READ your GOD* booklet, in English, Malayalam, Hindi and Urdu (right to left).

```bash
npm install
npm run dev      # http://localhost:3000 → redirects to /en
npm run build
```

## Routes

All pages live under `app/[lang]/` (`en`, `ml`, `hi`, `ur`):

| Path | Page |
| --- | --- |
| `/[lang]` | Home |
| `/[lang]/contents` | Contents (bookshelf) |
| `/[lang]/[slug]` | Chapter (open-book spread) |
| `/[lang]/questions`, `/[lang]/questions/women-in-islam` | Questions, Women in Islam Q&A |
| `/[lang]/quran`, `/audio`, `/downloads`, `/search?q=` | Quran & Sunnah, Audio, Downloads, Search |
| `/[lang]/languages`, `/about`, `/sources`, `/contact`, `/printed-copy`, `/privacy` | Info pages |

## Admin inbox (`/admin`)

Staff view of the submissions stored by the backend (`../server`, or its Cloudflare Worker): filter by kind and open/handled, mark as handled, download CSV. English only, not indexed, outside `app/[lang]/`.

- Set `API_BASE` (server-side env, e.g. in `.env.local`) to the backend URL: `API_BASE=http://localhost:8080`.
- Sign in with the backend's `ADMIN_TOKEN`. It is checked against the backend, then kept for 12 hours in an httpOnly cookie scoped to `/admin`; every backend call is made from the server (`lib/admin.ts`, `lib/admin-actions.ts`).
- The backend must be started with `ADMIN_TOKEN` set, otherwise its `/admin` API rejects every token.

## Content (local JSON)

| File | What it holds |
| --- | --- |
| `content/chapters.json` | Every chapter: `slug`, `part`, `title` per language, optional `notTranslated`, `quranRefs`, `body`, `audio` |
| `content/i18n/{en,ml,hi,ur}.json` | UI strings |
| `content/women-topics.json` | Women in Islam Q&A topics |
| `content/site.json` | Featured chapters, home questions, verse of the day, sources, store / WhatsApp / email links, PDF links |

A chapter `body` is a list of blocks per language:

```json
{ "type": "p", "text": "…", "note": 1 }
{ "type": "verse", "arabic": "…", "translation": "…", "ref": "Quran 112:1–4" }
{ "type": "hadith", "source": "Sahih al-Bukhari", "text": "…" }
{ "type": "quote", "text": "…", "cite": "Author · Book · Year" }
```

Chapters without a `body` show the design's placeholder text. Languages listed in `notTranslated` show the English text with a notice.

The contact and printed-copy forms post to a server action (`lib/actions.ts`) that forwards them to the backend at `API_BASE` (`/v1/ask` and `/v1/printed`), where they show up in the admin inbox. Without `API_BASE`, or if the backend is down, the visitor sees a "couldn't send" message and keeps what they typed.

The backend allows 10 submissions per hour per IP. Set `WEBSITE_SECRET` (server-side env) to the same value as the backend's `WEBSITE_SECRET` so that limit applies to each visitor; without it every visitor shares this server's allowance. The visitor address is the first entry of `X-Forwarded-For`, so the site must sit behind a host or proxy that sets that header itself.
