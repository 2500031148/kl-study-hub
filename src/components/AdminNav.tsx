'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/app/admin/actions';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/resources', label: 'Study Hub' },
  { href: '/admin/internships', label: 'Internships' },
  { href: '/admin/community', label: 'Community' },
];

export function AdminNav({ displayName }: { displayName: string }) {
  const pathname = usePathname();

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <nav className="flex flex-wrap gap-1.5" aria-label="Admin sections">
        {ADMIN_LINKS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={`inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'bg-rose-800 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2 sm:border-t-0 sm:pt-0">
        <span className="text-xs text-slate-600">Signed in as {displayName}</span>
        <form action={logoutAction}>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
