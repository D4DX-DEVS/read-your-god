# READ your GOD backend

Zero-dependency Node (22.5+) server for the app's three forms. Storage: SQLite file.

```
ADMIN_TOKEN=<long random string> PORT=8080 DB_PATH=data.db node server.mjs
node --test            # tests
```

| Endpoint | Auth | What |
|---|---|---|
| `POST /v1/ask` `/v1/report` `/v1/printed` | none, 10/hour/IP | JSON body from the app; 201 on success, 422 on invalid fields |
| `GET /admin/submissions[?kind=ask&format=csv]` | `Authorization: Bearer $ADMIN_TOKEN` | newest 1000 |
| `POST /admin/submissions/:id/handled` | bearer | mark done |
| `GET /health` | none | liveness |

Serve it behind HTTPS (reverse proxy), then set `kApiBase` in `lib/config.dart` to that URL and rebuild the app.

## Cloudflare (live)

`server/cloudflare/` is the same API as a Worker + D1 database: `https://read-your-god-api.d4dx-fatwa.workers.dev`.
Redeploy: `cd server/cloudflare && npx wrangler deploy`. Rotate the admin token: `npx wrangler secret put ADMIN_TOKEN`.

## Rate limit and the website

Forms are limited to 10 per hour per IP. The website (`../website`) posts its forms from its own server, so by default all its visitors share one IP. Set the same `WEBSITE_SECRET` on the backend (env var, or `npx wrangler secret put WEBSITE_SECRET` then redeploy) and on the website: the website then sends `X-Website-Secret` plus the visitor's address in `X-Client-IP`, and the limit counts that address. Without the right secret `X-Client-IP` is ignored, so callers cannot fake it.
App build: `flutter build apk --release --dart-define=API_BASE=https://read-your-god-api.d4dx-fatwa.workers.dev`.
