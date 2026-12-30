import { CardList, LinkRow } from './cards';
import { site } from '@/lib/content';
import type { Strings } from '@/lib/i18n';
import type { Lang } from '@/lib/langs';

/** WhatsApp and email (once set in site.json), printed copy and ask-a-question shortcuts beside the forms. */
export function ContactSide({ lang, s, on }: { lang: Lang; s: Strings; on: 'contact' | 'printed-copy' }) {
  const { whatsapp, email } = site.links;
  return (
    <aside>
      <CardList>
        {whatsapp && (
          <li>
            <LinkRow external href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} icon="chat" label="WhatsApp" />
          </li>
        )}
        {email && (
          <li>
            <LinkRow external href={`mailto:${email}`} icon="mail" label={s.email} />
          </li>
        )}
        <li>
          {on === 'contact' ? (
            <LinkRow href={`/${lang}/printed-copy`} icon="print" label={s.printed} />
          ) : (
            <LinkRow href={`/${lang}/contact`} icon="help" label={s.askQ} />
          )}
        </li>
      </CardList>
    </aside>
  );
}
