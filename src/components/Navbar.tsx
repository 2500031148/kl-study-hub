'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookIcon, BriefcaseIcon, HomeIcon, UsersIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';

const DESKTOP_NAV_ITEMS = [
  { href: '/', label: 'Home', icon: HomeIcon, exact: true },
  { href: '/study-hub', label: 'Study Hub', icon: BookIcon, exact: false },
  { href: '/internships', label: 'Internships', icon: BriefcaseIcon, exact: false },
  { href: '/community', label: 'Community', icon: UsersIcon, exact: false },
];

export function Navbar({ siteName = 'KL Study Hub' }: { siteName?: string }) {
  const pathname = usePathname();
  const brandSuffix = siteName.replace(/^KL\s+/i, '').trim() || siteName;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 lg:h-16 lg:px-6">
        <Link
          href="/"
          aria-label={siteName}
          className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg"
        >
          <span className="brand-logo-wrap flex shrink-0 items-center rounded-md px-0.5 py-0.5">
            <Image
              src="/kl-logo.png"
              alt="KL University"
              width={200}
              height={89}
              priority
              unoptimized
              className="h-7 w-auto sm:h-8"
            />
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            {brandSuffix}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {DESKTOP_NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
              const active = exact
                ? pathname === '/'
                : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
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

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
