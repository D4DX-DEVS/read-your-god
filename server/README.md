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
