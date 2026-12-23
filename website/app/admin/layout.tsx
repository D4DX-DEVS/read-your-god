import type { Metadata } from 'next';
import Link from 'next/link';
import { DM_Sans, Fraunces } from 'next/font/google';
import { Icon } from '@/components/icons';
import '../globals.css';

const fraunces = Fraunces({ subsets: ['latin'], axes: ['SOFT', 'opsz'], variable: '--font-fraunces' });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' });

export const metadata: Metadata = {
  title: 'Admin · READ your GOD',
  robots: { index: false, follow: false },
};

/** Staff-only area: its own root layout (English, no site header or footer), kept out of search engines. */
export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} antialiased`}>
      <body className="min-h-screen bg-mist text-ink">
        <header className="border-b border-line bg-paper">
          <div className="wrap flex h-16 items-center gap-3">
            <Link href="/admin" className="flex min-h-11 items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-[9px] bg-plum">
                <Icon name="book" size={18} stroke="#D9A58F" />
              </span>
              <span className="font-serif text-[19px] font-semibold tracking-[-0.01em] [font-variation-settings:'SOFT'_100]">READ your GOD</span>
            </Link>
            <span className="rounded-md bg-mist px-2 py-0.5 text-[13px] font-medium text-muted">Admin</span>
          </div>
        </header>
        <main className="wrap py-10">{children}</main>
      </body>
    </html>
  );
}
