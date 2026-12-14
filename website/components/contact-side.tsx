import Link from 'next/link';
import { Icon } from './icons';
import { site } from '@/lib/content';
import type { Strings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

/** WhatsApp, email, printed copy and ask-a-question shortcuts beside the forms. */
export function ContactSide({ lang, s }: { lang: Lang; s: Strings }) {
  const { whatsapp, email } = site.links;
  const big = 'flex min-h-[60px] items-center justify-center gap-2.5 rounded-[30px] text-base font-bold';
  const small = 'flex min-h-14 items-center justify-center gap-2 rounded-[14px] border border-line bg-white text-[15px]';
  return (
    <div className="flex flex-[0_1_300px] flex-col gap-3">
      <a
        dir="ltr"
        href={whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, '')}` : undefined}
        aria-disabled={!whatsapp}
        className={`${big} bg-whatsapp text-white ${whatsapp ? '' : 'opacity-60'}`}
      >
        <Icon name="chat" size={22} />
        WhatsApp
      </a>
      <a href={email ? `mailto:${email}` : undefined} aria-disabled={!email} className={`${big} border-2 border-plum text-plum ${email ? '' : 'opacity-60'}`}>
        <Icon name="mail" size={22} />
        {s.email}
      </a>
      <Link href={`/${lang}/printed-copy`} className={small}>
        <Icon name="print" size={20} />
        {s.printed}
      </Link>
      <Link href={`/${lang}/contact`} className={small}>
        <Icon name="help" size={20} />
        {s.askQ}
      </Link>
    </div>
  );
}
