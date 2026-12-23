import Link from 'next/link';
import { Suspense } from 'react';
import { AdminLogin } from '@/components/admin-login';
import { KINDS, asKind, getToken, listSubmissions, type Kind, type Submission } from '@/lib/admin';
import { logout, markHandled } from '@/lib/admin-actions';

const KIND_LABEL: Record<Kind, string> = { ask: 'Questions', report: 'Reports', printed: 'Printed copies' };
const SHOWS = ['open', 'handled', 'all'] as const;
type Show = (typeof SHOWS)[number];
const SHOW_LABEL: Record<Show, string> = { open: 'Open', handled: 'Handled', all: 'All' };

/** Long text shown as the body of a card; everything else is listed as label/value pairs. */
const BODY_FIELDS = ['question', 'comment'];
const FIELD_LABEL: Record<string, string> = {
  name: 'Name',
  contact: 'Contact',
  address: 'Address',
  copies: 'Copies',
  language: 'Language',
  chapter: 'Chapter',
  uiLang: 'App language',
};

export default function AdminPage({ searchParams }: PageProps<'/admin'>) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Inbox searchParams={searchParams} />
    </Suspense>
  );
}

async function Inbox({ searchParams }: Pick<PageProps<'/admin'>, 'searchParams'>) {
  const token = await getToken();
  if (!token) return <AdminLogin />;

  const result = await listSubmissions(token);
  if (!result.ok && result.reason === 'unauthorized') {
    return <AdminLogin notice="Your session is no longer valid. Sign in again." />;
  }

  const sp = await searchParams;
  const kind = asKind(sp.kind);
  const show: Show = SHOWS.find((s) => s === sp.show) ?? 'open';
  const href = (k: Kind | undefined, s: Show) => {
    const q = new URLSearchParams({ ...(k && { kind: k }), ...(s !== 'open' && { show: s }) }).toString();
    return q ? `/admin?${q}` : '/admin';
  };

  const all = result.ok ? result.rows : [];
  const open = all.filter((r) => !r.handled);
  const rows = all.filter((r) => (!kind || r.kind === kind) && (show === 'all' || (show === 'handled') === !!r.handled));

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 display text-[length:var(--h1)] text-ink">Inbox</h1>
        <div className="flex items-center gap-3">
          <Link href="/admin/book" className={pill(false)}>
            Book
          </Link>
          <a href={`/admin/export${kind ? `?kind=${kind}` : ''}`} className={pill(false)}>
            Download CSV
          </a>
          <form action={logout}>
            <button type="submit" className={pill(false)}>
              Sign out
            </button>
          </form>
        </div>
      </header>

      <nav aria-label="Filters" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap gap-2">
          <Link href={href(undefined, show)} aria-current={!kind ? 'page' : undefined} className={pill(!kind)}>
            All · {open.length} open
          </Link>
          {KINDS.map((k) => (
            <Link key={k} href={href(k, show)} aria-current={kind === k ? 'page' : undefined} className={pill(kind === k)}>
              {KIND_LABEL[k]} · {open.filter((r) => r.kind === k).length} open
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SHOWS.map((s) => (
            <Link key={s} href={href(kind, s)} aria-current={show === s ? 'true' : undefined} className={pill(show === s)}>
              {SHOW_LABEL[s]}
            </Link>
          ))}
        </div>
      </nav>

      {!result.ok && (
        <p role="alert" className="m-0 rounded-2xl bg-blush p-5 font-semibold text-rust">
          Cannot reach the backend. Check API_BASE and that the server is running.
        </p>
      )}
      {all.length >= 1000 && <p className="m-0 text-sm text-muted">Showing the newest 1,000 submissions only.</p>}
      {result.ok && rows.length === 0 && <p className="m-0 rounded-2xl border border-line bg-paper p-8 text-muted">Nothing here.</p>}

      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {rows.map((row) => (
          <Card key={row.id} row={row} />
        ))}
      </ul>
    </div>
  );
}

function Card({ row }: { row: Submission }) {
  const body = BODY_FIELDS.map((f) => row.data[f]).find(Boolean);
  const fields = Object.keys(FIELD_LABEL).filter((f) => row.data[f]);

  return (
    <li className={`flex flex-col gap-4 rounded-2xl border border-line bg-paper p-6 ${row.handled ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
        <span className="rounded-[10px] bg-blush px-3 py-1 font-semibold text-rust">{KIND_LABEL[asKind(row.kind) ?? 'ask']}</span>
        <span>#{row.id}</span>
        <span>{row.created} UTC</span>
        <span className="ms-auto">
          {row.handled ? (
            <span className="rounded-[10px] bg-sage px-3 py-1 font-semibold text-moss">Handled</span>
          ) : (
            <form action={markHandled.bind(null, row.id)}>
              <button type="submit" className={pill(true)}>
                Mark handled
              </button>
            </form>
          )}
        </span>
      </div>
      {body && (
        <p dir="auto" className="m-0 text-lg leading-relaxed whitespace-pre-wrap">
          {body}
        </p>
      )}
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-base">
        {fields.map((f) => (
          <div key={f} className="contents">
            <dt className="font-semibold text-muted">{FIELD_LABEL[f]}</dt>
            <dd dir="auto" className="m-0 whitespace-pre-wrap">
              {row.data[f]}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

const pill = (active: boolean) =>
  `flex min-h-10 items-center rounded-[10px] px-4 text-sm font-semibold ${active ? 'bg-plum text-paper' : 'border border-line bg-paper text-ink hover:border-edge'}`;
