import Link from 'next/link';
import { safeHttpsUrlSchema } from '@/lib/validation';

export function Footer() {
  const rawFeedbackUrl = process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL?.trim();
  const feedbackUrl =
    rawFeedbackUrl && safeHttpsUrlSchema.safeParse(rawFeedbackUrl).success
      ? rawFeedbackUrl
      : null;

  return (
    <footer className="mt-12 border-t border-slate-200 bg-slate-50 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:mt-16 lg:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <div className="space-y-1 leading-relaxed">
          <p>
            <span className="font-semibold text-slate-900">KL Study Hub</span> — Built by &amp; for KL University B.Tech students. No student login required.
          </p>
          <p className="text-xs text-slate-600">
            Student-run project. Not an official KL University website.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/study-hub" className="inline-flex min-h-[44px] items-center font-medium hover:text-rose-800 lg:min-h-0">
            Study Hub
          </Link>
          <Link href="/internships" className="inline-flex min-h-[44px] items-center font-medium hover:text-rose-800 lg:min-h-0">
            Internships
          </Link>
          <Link href="/community" className="inline-flex min-h-[44px] items-center font-medium hover:text-rose-800 lg:min-h-0">
            Community
          </Link>
          {feedbackUrl ? (
            <a
              href={feedbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-semibold text-rose-800 hover:underline lg:min-h-0"
            >
              Request notes / Report link
            </a>
          ) : null}
          <Link href="/admin" className="inline-flex min-h-[44px] items-center text-slate-500 hover:text-slate-900 lg:min-h-0">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
