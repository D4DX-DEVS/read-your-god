import Link from 'next/link';
import { Suspense } from 'react';
import { AdminLogin } from '@/components/admin-login';
import { ConfirmButton } from '@/components/confirm-button';
import { checkToken, getToken } from '@/lib/admin';
import { logout, removeChapter } from '@/lib/admin-actions';
import { fetchBookDoc } from '@/lib/book';
import { LANGS, LANG_INFO } from '@/lib/langs';

const pill = 'flex min-h-10 items-center rounded-[10px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:border-edge';

export default function BookPage({ searchParams }: PageProps<'/admin/book'>) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <BookList searchParams={searchParams} />
    </Suspense>
  );
}

/** Every chapter of the book as the backend has it now, with the languages it exists in. */
async function BookList({ searchParams }: Pick<PageProps<'/admin/book'>, 'searchParams'>) {
  const token = await getToken();
  const access = token ? await checkToken(token) : 'unauthorized';
  if (access === 'unauthorized') return <AdminLogin notice={token ? 'Your session is no longer valid. Sign in again.' : undefined} />;

  const [en, ...translations] = await Promise.all(LANGS.map((lang) => fetchBookDoc(lang, { cache: 'no-store' })));
  const has = translations.map((doc) => new Set((doc ?? []).map((c) => c.id)));
  const { failed } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 display text-[length:var(--h1)] text-ink">Book</h1>
        <div className="flex items-center gap-3">
          <Link href="/admin" className={pill}>
            Inbox
          </Link>
          <form action={logout}>
            <button type="submit" className={pill}>
              Sign out
            </button>
          </form>
        </div>
      </header>

      {failed && (
        <p role="alert" className="m-0 rounded-2xl bg-blush p-5 font-semibold text-rust">
          That chapter could not be removed. Check the backend and try again.
        </p>
      )}
      {!en && (
        <p role="alert" className="m-0 rounded-2xl bg-blush p-5 font-semibold text-rust">
          The backend has no book yet, or cannot be reached. Load it with server/seed-book.mjs.
        </p>
      )}

      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {(en ?? []).map((chapter, index) => (
          <li key={chapter.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-line bg-paper px-5 py-3.5">
            <span className="w-7 text-sm font-semibold text-muted">{index + 1}</span>
            <span className="min-w-[200px] flex-1">
              <span className="block font-semibold">{chapter.title}</span>
              <span className="block text-sm text-muted">
                /{chapter.slug} · {chapter.blocks.length} blocks
              </span>
            </span>
            <span className="flex flex-wrap gap-1.5">
              {LANGS.map((lang, k) => {
                const exists = k === 0 || has[k - 1].has(chapter.id);
                return (
                  <Link
                    key={lang}
                    href={`/admin/book/${chapter.id}?lang=${lang}`}
                    title={`${exists ? 'Edit' : 'Add'} ${LANG_INFO[lang].native}`}
                    className={`flex min-h-9 items-center rounded-[10px] px-3 text-sm font-semibold ${exists ? 'bg-mist text-plum' : 'border border-dashed border-edge text-muted'}`}
                  >
                    {lang.toUpperCase()}
                  </Link>
                );
              })}
            </span>
            <form action={removeChapter.bind(null, chapter.id, 'en')}>
              <ConfirmButton
                question={`Remove "${chapter.title}" from the book in every language? The website and the app will stop showing it.`}
                className="flex min-h-9 items-center rounded-[10px] px-3 text-sm font-semibold text-rust"
              >
                Remove
              </ConfirmButton>
            </form>
          </li>
        ))}
      </ol>
    </div>
  );
}
