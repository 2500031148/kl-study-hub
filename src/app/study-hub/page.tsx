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
  alternates: {
    canonical: '/study-hub',
  },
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
          <span className="editorial-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold">
            STUDY HUB
          </span>
          <h1 className="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">
            B.Tech Study Hub
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Curated notes, PYQs, and shared 1st-year materials — more subjects and branches added regularly.
          </p>
        </div>
        {feedbackUrl ? (
          <a
            href={feedbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-btn-secondary shrink-0 text-xs sm:text-sm"
          >
            Request notes / Submit link
            <ExternalLinkIcon className="h-4 w-4" />
          </a>
        ) : null}
      </header>

      <StudyHubBrowser resources={resources} subjects={subjects} />
    </div>
  );
}
