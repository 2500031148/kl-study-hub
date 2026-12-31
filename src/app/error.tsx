'use client';

import Link from 'next/link';
import { AlertCircleIcon } from '@/components/Icons';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg py-10">
      <div className="ui-card space-y-4 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-800">
          <AlertCircleIcon className="h-6 w-6" />
        </span>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900">Something went wrong</h1>
          <p className="text-sm text-slate-600">
            We couldn&apos;t load this page right now. Check your connection and try again.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button type="button" onClick={reset} className="ui-btn-primary">
            Try again
          </button>
          <Link href="/" className="ui-btn-secondary">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
