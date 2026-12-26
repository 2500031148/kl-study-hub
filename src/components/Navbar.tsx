'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookIcon, BriefcaseIcon, UsersIcon } from './Icons';

const NAV_ITEMS = [
  { href: '/study-hub', label: 'Study Hub', icon: BookIcon },
  { href: '/internships', label: 'Internships', icon: BriefcaseIcon },
  { href: '/community', label: 'Community', icon: UsersIcon },
];

export function Navbar({ siteName = 'KL Study Hub' }: { siteName?: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-800 text-xs font-bold tracking-tight text-white">
            KL
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            {siteName}
          </span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition sm:px-3 sm:text-sm ${
                  active
                    ? 'bg-rose-50 text-rose-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
