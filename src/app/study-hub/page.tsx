import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getStudyCatalog } from '@/lib/data';
import { safeHttpsUrlSchema } from '@/lib/validation';
import { StudyHubBrowser } from '@/components/StudyHubBrowser';
import { ExternalLinkIcon } from '@/components/Icons';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Study Hub',
  description:
    'Filter KL University B.Tech notes, PYQs, lab manuals, syllabi, and roadmaps by branch, year, and odd/even semester.',
};

export default async function StudyHubPage() {
  const { resources, subjects } = await getStudyCatalog();
  const rawFeedbackUrl = process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL?.trim();
  const feedbackUrl =
    rawFeedbackUrl && safeHttpsUrlSchema.safeParse(rawFeedbackUrl).success
      ? rawFeedbackUrl
      : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            B.Tech Study Hub
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Curated notes, PYQs, and shared 1st-year materials — more subjects and branches added regularly.
          </p>
        </div>
        {feedbackUrl ? (
          <a
            href={feedbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
          >
            Request notes / Submit link
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </a>
        ) : null}
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading Study Hub…
          </div>
        }
      >
        <StudyHubBrowser resources={resources} subjects={subjects} />
      </Suspense>
    </div>
  );
}
