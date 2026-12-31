'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from './icons';
import { logout } from '@/lib/admin-actions';

const PLACES = [
  { href: '/admin', label: 'Inbox', icon: 'mail' },
  { href: '/admin/book', label: 'Book', icon: 'book' },
] as const;

/** Links between the admin screens, in the wine-red header. */
export function AdminNav() {
  const inBook = usePathname().startsWith('/admin/book');
  return (
    <>
      <nav aria-label="Admin" className="order-last flex w-full gap-2 pb-3 sm:order-none sm:ms-auto sm:w-auto sm:pb-0">
        {PLACES.map(({ href, label, icon }) => {
          const here = (href === '/admin/book') === inBook;
          return (
            <Link
              key={href}
              href={href}
              aria-current={here ? 'true' : undefined}
              className={`flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 font-bold ${here ? 'bg-gold text-burgundy' : 'hover:bg-cream/10'}`}
            >
              <Icon name={icon} size={22} />
              {label}
            </Link>
          );
        })}
      </nav>
      <form action={logout} className="ms-auto -me-3 sm:ms-0 sm:me-0 sm:border-s sm:border-cream/40 sm:ps-4">
        <button type="submit" className="min-h-10 rounded-full px-3 font-bold hover:bg-cream/10">
          Sign out
        </button>
      </form>
    </>
  );
}
