'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookIcon, BriefcaseIcon, UsersIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { href: '/study-hub', label: 'Study Hub', shortLabel: 'Notes', icon: BookIcon },
  { href: '/internships', label: 'Internships', shortLabel: 'Internship', icon: BriefcaseIcon },
  { href: '/community', label: 'Community', shortLabel: 'Groups', icon: UsersIcon },
];

export function Navbar({ siteName = 'KL Study Hub' }: { siteName?: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-4 lg:h-16 lg:max-w-7xl lg:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-800 text-xs font-bold tracking-tight text-white">
            KL
          </span>
          <span className="hidden text-sm font-bold tracking-tight text-slate-900 sm:inline sm:text-base">
            {siteName}
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map(({ href, label, shortLabel, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex min-h-[38px] items-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-medium transition sm:gap-1.5 sm:px-3 sm:text-sm ${
                    active
                      ? 'bg-rose-50 text-rose-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="whitespace-nowrap sm:hidden">{shortLabel}</span>
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </nav>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
