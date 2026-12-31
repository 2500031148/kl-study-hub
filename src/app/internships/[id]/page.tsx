import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getInternshipById } from '@/lib/data';
import { WORK_MODE_LABELS } from '@/lib/constants';
import {
  formatDeadlineDisplay,
  formatVerifiedDate,
  getTodayIST,
  isInternshipExpired,
} from '@/lib/dates';
import { SafeMarkdown } from '@/components/SafeMarkdown';
import { InternshipDetailActions } from '@/components/InternshipDetailActions';
import { ArrowLeftIcon } from '@/components/Icons';

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { internship } = await getInternshipById(id);
  if (!internship) return { title: 'Internship Not Found' };

  return {
    title: `${internship.role} at ${internship.company}`,
    description: `${internship.company} — ${internship.role} (${WORK_MODE_LABELS[internship.work_mode]}). ${internship.stipend ?? ''}`.trim(),
    alternates: {
      canonical: `/internships/${internship.id}`,
    },
  };
}

export default async function InternshipDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { internship } = await getInternshipById(id);
  if (!internship) notFound();

  const initialTodayIST = getTodayIST();
  const expired = isInternshipExpired(internship.deadline, internship.status, initialTodayIST);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/internships"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-rose-800"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to Internships
      </Link>

      <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <header className="space-y-3 border-b border-slate-100 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {internship.company}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {WORK_MODE_LABELS[internship.work_mode]}
            </span>
            {expired ? (
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                {internship.status === 'closed' ? 'Closed' : 'Expired'}
              </span>
            ) : null}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {internship.role}
          </h1>

          <dl className="grid gap-3 pt-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Stipend</dt>
              <dd className="font-semibold text-slate-900">
                {internship.stipend ?? 'Not disclosed'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Deadline (IST)</dt>
              <dd className="font-semibold text-slate-900">
                {formatDeadlineDisplay(internship.deadline)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Duration</dt>
              <dd className="font-medium text-slate-800">
                {internship.duration ?? 'Not specified'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Location &amp; Eligible Years</dt>
              <dd className="font-medium text-slate-800">
                {internship.location ?? WORK_MODE_LABELS[internship.work_mode]} ·{' '}
                {internship.eligible_years.length === 0
                  ? 'All Years'
                  : `Year ${internship.eligible_years.join(', ')}`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Last Verified</dt>
              <dd className="font-medium text-slate-800">
                {formatVerifiedDate(internship.updated_at)}
              </dd>
            </div>
          </dl>

          {internship.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {internship.tags.map((t) => (
                <Link
                  key={t}
                  href={`/internships?tag=${encodeURIComponent(t)}`}
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  #{t}
                </Link>
              ))}
            </div>
          ) : null}
        </header>

        <InternshipDetailActions
          id={internship.id}
          applyUrl={internship.apply_url}
          deadline={internship.deadline}
          status={internship.status}
          initialTodayIST={initialTodayIST}
        />

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">About this opportunity</h2>
          <SafeMarkdown content={internship.description} />
        </section>
      </article>
    </div>
  );
}
