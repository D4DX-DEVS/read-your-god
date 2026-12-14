import Link from 'next/link';
import { BookFrame, PageHead } from '@/components/book-frame';
import { Icon, type IconName } from '@/components/icons';
import { site } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';
import { LANGS, LANG_INFO } from '@/lib/langs';

export const generateMetadata = titleFrom('downloads');

export default async function DownloadsPage({ params }: PageProps<'/[lang]/downloads'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const steps: { icon: IconName; t: string }[] = [
    { icon: 'list', t: s.stepMenu },
    { icon: 'phone', t: s.stepAdd },
    { icon: 'offline', t: s.offline },
  ];
  const stores = [
    ['Google Play', site.links.googlePlay],
    ['App Store', site.links.appStore],
  ];

  return (
    <BookFrame>
      <PageHead lang={lang} homeLabel={s.home} title={s.downloads} icon="download" art="a" />
      <div className="flex flex-col gap-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-5">
          {LANGS.map((l) => {
            const info = LANG_INFO[l];
            const pdf = site.pdf[l];
            return (
              <div key={l} className="flex flex-col gap-3.5 rounded-[18px] border border-line bg-blush p-[22px]">
                <div className="flex items-center gap-3">
                  <span className="flex h-14 w-12 items-center justify-center rounded-[6px_10px_10px_6px] bg-rose text-sand shadow-[3px_3px_0_#D9A58F]">
                    <Icon name="file" size={22} />
                  </span>
                  <span dir={info.dir} className={`font-bold text-plum ${info.font} ${l === 'ur' ? 'text-[26px]' : 'text-[22px]'}`}>
                    {info.native}
                  </span>
                </div>
                <div className="text-sm text-muted">{s.wholeBook}</div>
                {pdf ? (
                  <a href={pdf} download className="flex min-h-12 items-center justify-center gap-2 rounded-3xl bg-plum font-bold text-white">
                    <Icon name="download" />
                    {s.download}
                  </a>
                ) : (
                  <span aria-disabled="true" className="flex min-h-12 items-center justify-center gap-2 rounded-3xl bg-plum/40 font-bold text-white">
                    <Icon name="download" />
                    {s.download}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-5">
          <div className="flex flex-[1_1_320px] flex-col gap-3.5 rounded-[18px] bg-night p-[26px] text-blush">
            <div className="flex items-center gap-2.5 text-lg font-bold">
              <Icon name="phone" size={24} stroke="#D9A58F" />
              {s.getApp}
            </div>
            <div dir="ltr" className="flex flex-wrap gap-2.5">
              {stores.map(([label, url]) =>
                url ? (
                  <Link key={label} href={url} className="flex min-h-[52px] items-center rounded-xl border border-white/35 px-5 font-bold">
                    {label}
                  </Link>
                ) : (
                  <span key={label} className="flex min-h-[52px] items-center rounded-xl border border-white/35 px-5 font-bold opacity-60">
                    {label}
                  </span>
                ),
              )}
            </div>
          </div>
          <div className="flex flex-[2_1_420px] flex-col gap-3.5 rounded-[18px] bg-peach p-[26px] text-brown">
            <div className="text-lg font-bold">{s.installWeb}</div>
            <ol className="flex flex-wrap gap-3">
              {steps.map((p) => (
                <li key={p.icon} className="flex flex-[1_1_150px] items-center gap-2.5 rounded-[14px] bg-paper p-3.5 text-sm font-bold">
                  <Icon name={p.icon} size={22} stroke="#4A2F47" />
                  {p.t}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </BookFrame>
  );
}
