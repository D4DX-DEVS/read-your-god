import type { Metadata } from 'next';
import { Amiri, DM_Sans, Fraunces, Noto_Nastaliq_Urdu, Noto_Sans_Devanagari, Noto_Sans_Malayalam } from 'next/font/google';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getStrings } from '@/lib/i18n';
import { LANGS, LANG_INFO, hasLang } from '@/lib/langs';
import { FONT_SIZE_SCRIPT } from '@/lib/reader-prefs';
import '../globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' });
const malayalam = Noto_Sans_Malayalam({ subsets: ['malayalam'], variable: '--font-malayalam', preload: false });
const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', preload: false });
const urdu = Noto_Nastaliq_Urdu({ subsets: ['arabic'], variable: '--font-urdu', preload: false });
const amiri = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-amiri', preload: false });
const fontVars = [fraunces, dmSans, malayalam, devanagari, urdu, amiri].map((f) => f.variable).join(' ');

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  const s = getStrings(hasLang(lang) ? lang : 'en');
  return {
    title: { default: 'READ your GOD', template: '%s · READ your GOD' },
    description: s.sub,
    alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `/${l}`])) },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang: raw } = await params;
  const lang = hasLang(raw) ? raw : 'en';
  const s = getStrings(lang);

  return (
    <html lang={lang} dir={LANG_INFO[lang].dir} className={`${fontVars} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FONT_SIZE_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-canvas text-ink">
        <SiteHeader
          lang={lang}
          noAds={s.noAds}
          search={s.search}
          nav={{ home: s.home, contents: s.contents, questions: s.qShort, quran: s.quran, audio: s.audio, downloads: s.downloads }}
        />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteFooter lang={lang} />
      </body>
    </html>
  );
}
