import type { Metadata } from 'next';
import Link from 'next/link';
import { Amiri, Lato } from 'next/font/google';
import { Suspense } from 'react';
import { AdminNav } from '@/components/admin-nav';
import { Icon } from '@/components/icons';
import { getToken } from '@/lib/admin';
import '../globals.css';

const lato = Lato({ subsets: ['latin'], weight: ['400', '700', '900'], variable: '--font-lato' });
const amiri = Amiri({ subsets: ['latin'], weight: ['700'], variable: '--font-amiri' });

export const metadata: Metadata = {
  title: 'Admin · READ your GOD',
  robots: { index: false, follow: false },
};

/** Staff-only area: its own root layout (English, no site header or footer), kept out of search engines. */
export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <html lang="en" className={`${lato.variable} ${amiri.variable} antialiased`}>
      <body className="min-h-screen bg-paper text-ink">
        <header className="on-wine relative overflow-hidden bg-burgundy text-cream">
          <svg viewBox="0 0 1600 76" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full fill-cream opacity-8">
            <path d="M380 76C500 62 580 40 640 0H780C700 44 600 70 470 76Z" />
            <path d="M470 76C560 60 600 30 620 0H560C540 34 480 62 380 76Z" />
          </svg>
          <div className="wrap relative flex min-h-[76px] flex-wrap items-center gap-x-2 sm:gap-x-4">
            <Link href="/admin" className="flex min-h-16 items-center gap-2 text-lg font-bold whitespace-nowrap sm:gap-2.5 sm:text-2xl">
              <Icon name="chapters" size={38} className="size-8 text-gold sm:size-[38px]" />
              <span>
                READ your <span className="text-gold">GOD</span>
              </span>
              <span className="rounded-full border border-gold/60 px-2 py-0.5 text-xs text-gold sm:px-2.5 sm:text-[13px]">Admin</span>
            </Link>
            <Suspense>
              <SignedInNav />
            </Suspense>
          </div>
        </header>
        <main className="wrap py-7 sm:py-10">{children}</main>
      </body>
    </html>
  );
}

async function SignedInNav() {
  return (await getToken()) ? <AdminNav /> : null;
}
