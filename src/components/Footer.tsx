import Link from 'next/link';
import { safeHttpsUrlSchema } from '@/lib/validation';

export function Footer() {
  const rawFeedbackUrl = process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL?.trim();
  const feedbackUrl =
    rawFeedbackUrl && safeHttpsUrlSchema.safeParse(rawFeedbackUrl).success
      ? rawFeedbackUrl
      : null;

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between lg:max-w-7xl lg:px-6">
        <p>
          <span className="font-semibold text-slate-800">KL Study Hub</span> — Built by &amp; for KL University B.Tech students. No student login required.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/study-hub" className="hover:text-rose-800">
            Study Hub
          </Link>
          <Link href="/internships" className="hover:text-rose-800">
            Internships
          </Link>
          <Link href="/community" className="hover:text-rose-800">
            Community
          </Link>
          {feedbackUrl ? (
            <a
              href={feedbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-rose-800 hover:underline"
            >
              Request notes / Report link
            </a>
          ) : null}
          <Link href="/admin" className="text-slate-400 hover:text-slate-700">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
