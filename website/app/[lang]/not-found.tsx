import Link from 'next/link';
import { btnPrimary } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <p className="m-0 text-xl font-bold">Page not found</p>
      <Link href="/en" className={btnPrimary}>
        READ your GOD
      </Link>
    </div>
  );
}
