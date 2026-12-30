import type { Metadata } from 'next';
import Link from 'next/link';
import { Amiri, Lato } from 'next/font/google';
import { Icon } from '@/components/icons';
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
      <body className="min-h-screen bg-mist text-ink">
        <header className="border-b border-line bg-card">
          <div className="wrap flex h-16 items-center gap-3">
            <Link href="/admin" className="flex min-h-11 items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-[9px] bg-wine">
                <Icon name="book" size={20} className="text-gold" />
              </span>
              <span className="font-serif text-[19px] font-semibold tracking-[-0.01em]">READ your GOD</span>
            </Link>
            <span className="rounded-md bg-mist px-2 py-0.5 text-[13px] font-medium text-muted">Admin</span>
          </div>
        </header>
        <main className="wrap py-10">{children}</main>
      </body>
    </html>
  );
}
