import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-semibold text-slate-800">KL Study Hub</span> — Built by &amp; for KL University B.Tech students. No student login required.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/study-hub" className="hover:text-rose-800">
            Study Hub
          </Link>
          <Link href="/internships" className="hover:text-rose-800">
            Internships
          </Link>
          <Link href="/community" className="hover:text-rose-800">
            Community
          </Link>
          <Link href="/admin" className="text-slate-400 hover:text-slate-700">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
