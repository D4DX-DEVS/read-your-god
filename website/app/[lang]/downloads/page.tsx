import Link from 'next/link';
import { Icon } from '@/components/icons';
import { Page, PageHead } from '@/components/page-shell';
import { btnSecondary } from '@/components/ui';
import { site } from '@/lib/content';
import { getStrings, langOf, titleFrom } from '@/lib/i18n';
import { LANGS, LANG_INFO } from '@/lib/langs';

export const generateMetadata = titleFrom('downloads');

export default async function DownloadsPage({ params }: PageProps<'/[lang]/downloads'>) {
  const lang = await langOf(params);
  const s = getStrings(lang);
  const steps = [s.stepMenu, s.stepAdd, s.offline];
  const stores = [
    ['Google Play', site.links.googlePlay],
    ['App Store', site.links.appStore],
  ];

  return (
    <Page>
      <PageHead lang={lang} homeLabel={s.home} title={s.downloads} />
      <div className="flex flex-col gap-16">
        <section>
          <h2 className="mb-2 text-[15px] font-semibold text-muted">{s.wholeBook}</h2>
          <ul className="m-0 list-none border-t border-line p-0">
            {LANGS.map((l) => {
              const info = LANG_INFO[l];
              const pdf = site.pdf[l];
              return (
                <li key={l} className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-line py-4">
                  <span className="flex items-center gap-4">
                    <Icon name="file" size={22} className="text-rust" />
                    <span dir={info.dir} lang={l} className={`text-2xl font-semibold text-ink ${info.font}`}>
                      {info.native}
                    </span>
                  </span>
                  {pdf ? (
                    <a href={pdf} download className={btnSecondary}>
                      <Icon name="download" />
                      {s.download}
                    </a>
                  ) : (
                    <span aria-disabled="true" className={`${btnSecondary} pointer-events-none opacity-45`}>
                      <Icon name="download" />
                      {s.download}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="flex flex-col gap-6 rounded-[28px] bg-night p-8 text-paper sm:p-10">
            <h2 className="display m-0 text-[28px] leading-tight">{s.getApp}</h2>
            <div dir="ltr" className="flex flex-wrap gap-3">
              {stores.map(([label, url]) =>
                url ? (
                  <Link key={label} href={url} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-paper px-5 font-en font-semibold text-ink">
                    <Icon name="phone" size={18} />
                    {label}
                  </Link>
                ) : (
                  <span key={label} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-paper/25 px-5 font-en font-semibold text-paper/60">
                    <Icon name="phone" size={18} />
                    {label}
                  </span>
                ),
              )}
            </div>
          </section>
          <section className="flex flex-col gap-6 rounded-[28px] bg-mist p-8 sm:p-10">
            <h2 className="display m-0 text-[28px] leading-tight text-ink">{s.installWeb}</h2>
            <ol className="m-0 flex list-none flex-col gap-4 p-0">
              {steps.map((t, i) => (
                <li key={t} className="flex items-center gap-4 text-[17px] text-ink">
                  <span dir="ltr" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper font-serif text-lg font-semibold text-plum">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </Page>
  );
}
