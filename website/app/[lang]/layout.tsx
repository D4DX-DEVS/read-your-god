import type { Metadata, Viewport } from 'next';
import { Amiri, Anek_Malayalam, Lato, Noto_Nastaliq_Urdu, Noto_Sans_Devanagari, Noto_Sans_Malayalam } from 'next/font/google';
import { BookCover } from '@/components/book-cover';
import { CountPages } from '@/components/count-pages';
import { FootWaves } from '@/components/page-shell';
import { ScreenFlip } from '@/components/screen-flip';
import { WebApp } from '@/components/web-app';
import { NotInReader, SiteHeader, TabBar } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getStrings, pick } from '@/lib/i18n';
import { LANGS, LANG_INFO, hasLang } from '@/lib/langs';
import { HEAD_SCRIPT } from '@/lib/head-script';
import '../globals.css';

const lato = Lato({ subsets: ['latin'], weight: ['400', '700', '900'], variable: '--font-lato' });
const malayalam = Noto_Sans_Malayalam({ subsets: ['malayalam'], variable: '--font-malayalam', preload: false });
const anek = Anek_Malayalam({ subsets: ['malayalam'], variable: '--font-anek', preload: false });
const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', preload: false });
const urdu = Noto_Nastaliq_Urdu({ subsets: ['arabic'], variable: '--font-urdu', preload: false });
const amiri = Amiri({ subsets: ['latin', 'arabic'], weight: ['400', '700'], variable: '--font-amiri', preload: false });
const fontVars = [lato, malayalam, anek, devanagari, urdu, amiri].map((f) => f.variable).join(' ');

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  const s = getStrings(hasLang(lang) ? lang : 'en');
  return {
    title: { default: 'READ your GOD', template: '%s · READ your GOD' },
    description: s.sub,
    manifest: `/${hasLang(lang) ? lang : 'en'}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: 'READ your GOD', statusBarStyle: 'black-translucent' },
    alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `/${l}`])) },
  };
}

export const viewport: Viewport = { themeColor: '#560829', viewportFit: 'cover' };

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang: raw } = await params;
  const lang = hasLang(raw) ? raw : 'en';
  const s = getStrings(lang);
  const nav = pick(s, ['home', 'contents', 'search', 'library', 'menu', 'back']);

  return (
    <html lang={lang} dir={LANG_INFO[lang].dir} className={`${fontVars} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col text-ink">
        <SiteHeader lang={lang} t={nav} />
        <main className="flex flex-1 flex-col">{children}</main>
        <NotInReader>
          <SiteFooter lang={lang} />
          {/* room for the tab bar, which floats over the page */}
          <div aria-hidden="true" className="h-[calc(68px+env(safe-area-inset-bottom))] lg:hidden" />
        </NotInReader>
        <FootWaves />
        <TabBar lang={lang} t={nav} />
        <ScreenFlip />
        <CountPages lang={lang} />
        <BookCover />
        <WebApp />
      </body>
    </html>
  );
}
