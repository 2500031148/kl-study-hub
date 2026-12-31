import Link from 'next/link';
import { BookIcon, HomeIcon } from '@/components/Icons';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-10">
      <div className="ui-card space-y-4 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-rose-800">404</p>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
          <p className="text-sm text-slate-600">
            That link may have moved or been removed. Head back to browse notes or internships.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link href="/" className="ui-btn-primary">
            <HomeIcon className="h-4 w-4" />
            Go Home
          </Link>
          <Link href="/study-hub" className="ui-btn-secondary">
            <BookIcon className="h-4 w-4" />
            Study Hub
          </Link>
        </div>
      </div>
    </div>
  );
}
