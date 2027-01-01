import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { AdminLogin } from '@/components/admin-login';
import { PageHead, danger, pill } from '@/components/admin-ui';
import { BookEditor } from '@/components/book-editor';
import { ChapterSwitcher } from '@/components/chapter-switcher';
import { ConfirmButton } from '@/components/confirm-button';
import { Icon } from '@/components/icons';
import { checkToken, getToken } from '@/lib/admin';
import { removeChapter } from '@/lib/admin-actions';
import { fetchBookDoc } from '@/lib/book';
import { LANGS, LANG_INFO, hasLang } from '@/lib/langs';

export default function ChapterEditPage(props: PageProps<'/admin/book/[id]'>) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <ChapterEdit {...props} />
    </Suspense>
  );
}

/** One chapter in one language (?lang=, English by default), loaded fresh from the backend. */
async function ChapterEdit({ params, searchParams }: PageProps<'/admin/book/[id]'>) {
  const token = await getToken();
  const access = token ? await checkToken(token) : 'unauthorized';
  if (access === 'unauthorized') return <AdminLogin notice={token ? 'Your session is no longer valid. Sign in again.' : undefined} />;

  const id = Number((await params).id);
  const requested = (await searchParams).lang;
  const lang = typeof requested === 'string' && hasLang(requested) ? requested : 'en';

  const book = await fetchBookDoc('en', { cache: 'no-store' });
  const base = book?.find((c) => c.id === id);
  if (!book || !base) notFound();
  const own = lang === 'en' ? base : (await fetchBookDoc(lang, { cache: 'no-store' }))?.find((c) => c.id === id);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link href="/admin/book" className="flex min-h-10 items-center gap-2 self-start font-bold text-ink hover:text-wine">
          <Icon name="arrow" size={20} className="-scale-x-100 text-wine" />
          All chapters
        </Link>
        <ChapterSwitcher id={id} lang={lang} chapters={book.map(({ id, title }) => ({ id, title }))} />
        <PageHead title={base.title} />
        <nav aria-label="Language" className="mt-2 flex flex-wrap items-center gap-2">
          {LANGS.map((l) => (
            <Link
              key={l}
              href={`/admin/book/${id}?lang=${l}`}
              aria-current={l === lang ? 'page' : undefined}
              className={pill(l === lang)}
            >
              {LANG_INFO[l].native}
            </Link>
          ))}
          <form action={removeChapter.bind(null, id, lang)} className="ms-auto">
            <ConfirmButton
              question={
                lang === 'en'
                  ? `Remove "${base.title}" from the book in every language? The website and the app will stop showing it.`
                  : `Remove the ${LANG_INFO[lang].native} text of "${base.title}"? Readers in that language will see English instead.`
              }
              className={danger}
            >
              {lang === 'en' ? 'Remove chapter' : 'Remove this translation'}
            </ConfirmButton>
          </form>
        </nav>
        {!own && <p className="m-0 rounded-2xl bg-blush px-5 py-3 text-sm font-semibold text-rust">No {LANG_INFO[lang].native} text yet. Saving creates it; until then readers see English.</p>}
      </header>

      {/* key: a fresh editor per chapter and language, so one language's unsaved text never shows under another. */}
      <BookEditor key={`${id}-${lang}`} id={id} lang={lang} title={own?.title ?? ''} blocks={own?.blocks ?? []} />
    </div>
  );
}
