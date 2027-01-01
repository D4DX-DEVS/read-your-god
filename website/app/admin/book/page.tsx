import Link from 'next/link';
import { Suspense } from 'react';
import { AdminLogin } from '@/components/admin-login';
import { PageHead, card, danger } from '@/components/admin-ui';
import { ConfirmButton } from '@/components/confirm-button';
import { checkToken, getToken } from '@/lib/admin';
import { removeChapter } from '@/lib/admin-actions';
import { fetchBookDoc } from '@/lib/book';
import { LANGS, LANG_INFO } from '@/lib/langs';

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
      <PageHead title="Book" />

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
          <li key={chapter.id} className={`group relative flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 hover:border-wine sm:px-5 ${card}`}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold/60 text-[15px] font-bold text-wine">{index + 1}</span>
            <span className="min-w-[180px] flex-1">
              {/* The link covers the whole row; the language and Remove buttons sit above it. */}
              <Link href={`/admin/book/${chapter.id}?lang=en`} className="block text-[17px] font-bold text-ink group-hover:text-wine after:absolute after:inset-0 after:rounded-2xl">
                {chapter.title}
              </Link>
              <span className="block text-sm text-muted">
                /{chapter.slug} · {chapter.blocks.length} blocks
              </span>
            </span>
            <span className="relative flex flex-wrap gap-1.5">
              {LANGS.map((lang, k) => {
                const exists = k === 0 || has[k - 1].has(chapter.id);
                return (
                  <Link
                    key={lang}
                    href={`/admin/book/${chapter.id}?lang=${lang}`}
                    title={`${exists ? 'Edit' : 'Add'} ${LANG_INFO[lang].native}`}
                    className={`flex min-h-9 items-center rounded-full px-3.5 text-sm font-bold ${exists ? 'bg-mist text-wine hover:bg-wine hover:text-on-wine' : 'border border-dashed border-edge text-muted'}`}
                  >
                    {lang.toUpperCase()}
                  </Link>
                );
              })}
            </span>
            <form action={removeChapter.bind(null, chapter.id, 'en')} className="relative">
              <ConfirmButton
                question={`Remove "${chapter.title}" from the book in every language? The website and the app will stop showing it.`}
                className={danger}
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
