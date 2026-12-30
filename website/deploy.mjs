// Puts the site built by `opennextjs-cloudflare build` live. It does what `opennextjs-cloudflare deploy` does, except that
// the prerendered pages go to R2 with wrangler's bulk upload: the adapter's own uploader times out on this account.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { getCacheAssets } from './node_modules/@opennextjs/cloudflare/dist/cli/commands/populate-cache.js';
import { computeCacheKey } from './node_modules/@opennextjs/cloudflare/dist/api/overrides/internal.js';

const BUCKET = 'read-your-god-cache';
const wrangler = (...args) =>
  // OPEN_NEXT_DEPLOY stops `wrangler deploy` from handing over to `opennextjs-cloudflare deploy`.
  execFileSync('npx', ['wrangler', ...args], { stdio: 'inherit', env: { ...process.env, OPEN_NEXT_DEPLOY: 'true' } });

const files = getCacheAssets({ outputDir: '.open-next' }).map(({ key, buildId, isFetch, fullPath }) => ({
  key: computeCacheKey(key, { buildId, cacheType: isFetch ? 'fetch' : 'cache' }),
  file: fullPath,
}));
const list = '.open-next/r2-files.json';
writeFileSync(list, JSON.stringify(files));

wrangler('r2', 'bulk', 'put', BUCKET, '--filename', list, '--remote');
wrangler('d1', 'execute', 'NEXT_TAG_CACHE_D1', '--remote', '--yes', '--command',
  'CREATE TABLE IF NOT EXISTS revalidations (tag TEXT NOT NULL, revalidatedAt INTEGER NOT NULL, stale INTEGER, expire INTEGER default NULL, UNIQUE(tag) ON CONFLICT REPLACE);');
wrangler('deploy');
