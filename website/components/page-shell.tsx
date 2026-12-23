import Link from 'next/link';
import type { ReactNode } from 'react';

/** Content area of every page below the header. */
export function Page({ children }: { children: ReactNode }) {
  return <div className="wrap flex-1 pt-8 sm:pt-12">{children}</div>;
}

/** Breadcrumb, page title and an optional one-line lead. */
export function PageHead({ lang, homeLabel, title, lead }: { lang: string; homeLabel: string; title: string; lead?: string }) {
  return (
    <div className="mb-10 flex max-w-3xl flex-col gap-4 sm:mb-14">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
        <Link href={`/${lang}`} className="flex min-h-11 items-center hover:text-ink">
          {homeLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-ink">
          {title}
        </span>
      </nav>
      <h1 className="display m-0 text-[length:var(--h1)] leading-[1.12] text-ink">{title}</h1>
      {lead && <p className="m-0 text-lg leading-relaxed text-muted">{lead}</p>}
    </div>
  );
}

/** Section heading inside a page. */
export function SectionHead({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <h2 className="display m-0 text-[28px] leading-tight text-ink">{title}</h2>
      {action}
    </div>
  );
}
