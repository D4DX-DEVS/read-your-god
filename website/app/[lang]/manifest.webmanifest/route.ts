import { getStrings } from '@/lib/i18n';
import { LANGS, LANG_INFO, hasLang } from '@/lib/langs';

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

/** One manifest per language, so the installed app opens in the language it was installed from. */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLang(lang)) return new Response(null, { status: 404 });
  const s = getStrings(lang);
  const icon = (src: string, size: number, purpose = 'any') => ({ src: `/icons/${src}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose });
  const link = (name: string, page: string) => ({ name, url: `/${lang}/${page}` });
  return Response.json(
    {
      id: '/',
      name: 'READ your GOD',
      short_name: 'READ your GOD',
      description: s.sub,
      lang,
      dir: LANG_INFO[lang].dir,
      start_url: `/${lang}/contents`,
      scope: '/',
      display: 'standalone',
      background_color: '#6A0A32',
      theme_color: '#560829',
      categories: ['books', 'education'],
      icons: [icon('icon-192', 192), icon('icon-512', 512), icon('maskable-512', 512, 'maskable')],
      shortcuts: [link(s.contents, 'contents'), link(s.search, 'search'), link(s.library, 'library')],
    },
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
}
