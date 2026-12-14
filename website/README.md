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

The contact and printed-copy forms post to a server action (`lib/actions.ts`) that only logs on the server until the admin inbox exists.
