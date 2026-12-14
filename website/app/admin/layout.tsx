import type { Metadata } from 'next';
import { DM_Sans, Fraunces } from 'next/font/google';
import '../globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' });

export const metadata: Metadata = {
  title: 'Admin · READ your GOD',
  robots: { index: false, follow: false },
};

/** Staff-only area: its own root layout (English, no site header or footer), kept out of search engines. */
export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} antialiased`}>
      <body className="min-h-screen bg-canvas text-ink">
        <main className="wrap py-10">{children}</main>
      </body>
    </html>
  );
}
