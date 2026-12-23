import Link from 'next/link';
import { Icon } from './icons';
import { site } from '@/lib/content';
import type { Strings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

/** WhatsApp, email, printed copy and ask-a-question shortcuts beside the forms. */
export function ContactSide({ lang, s }: { lang: Lang; s: Strings }) {
  const { whatsapp, email } = site.links;
  const row = 'group flex min-h-16 items-center gap-4 border-b border-line text-[17px] font-medium';
  return (
    <aside className="flex flex-col gap-6">
      <a
        dir="ltr"
        href={whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, '')}` : undefined}
        aria-disabled={!whatsapp}
        className={`flex min-h-14 items-center justify-center gap-2.5 rounded-xl bg-whatsapp font-en text-base font-semibold text-paper ${whatsapp ? '' : 'opacity-50'}`}
      >
        <Icon name="chat" size={21} />
        WhatsApp
      </a>
      <ul className="m-0 list-none border-t border-line p-0">
        <li>
          <a href={email ? `mailto:${email}` : undefined} aria-disabled={!email} className={`${row} ${email ? 'text-ink hover:text-plum' : 'text-muted'}`}>
            <Icon name="mail" size={20} className="text-rust" />
            {s.email}
          </a>
        </li>
        <li>
          <Link href={`/${lang}/printed-copy`} className={`${row} text-ink hover:text-plum`}>
            <Icon name="print" size={20} className="text-rust" />
            {s.printed}
          </Link>
        </li>
        <li>
          <Link href={`/${lang}/contact`} className={`${row} text-ink hover:text-plum`}>
            <Icon name="help" size={20} className="text-rust" />
            {s.askQ}
          </Link>
        </li>
      </ul>
    </aside>
  );
}
