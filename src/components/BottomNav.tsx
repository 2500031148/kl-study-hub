'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookIcon, BriefcaseIcon, HomeIcon, UsersIcon } from './Icons';

const MOBILE_NAV_ITEMS = [
  { href: '/', label: 'Home', icon: HomeIcon, exact: true },
  { href: '/study-hub', label: 'Study', icon: BookIcon, exact: false },
  { href: '/internships', label: 'Internships', icon: BriefcaseIcon, exact: false },
  { href: '/community', label: 'Groups', icon: UsersIcon, exact: false },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 px-1 pt-1">
        {MOBILE_NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact
            ? pathname === '/'
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'text-rose-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                    active ? 'bg-rose-50 text-rose-800' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
