import Link from 'next/link';
import {
  getCommunities,
  getInternships,
  getSiteSettings,
  getStudyCatalog,
  getUrgentNotices,
} from '@/lib/data';
import {
  filterAndSortInternships,
  formatDeadlineDisplay,
  formatVerifiedDate,
  getTodayIST,
} from '@/lib/dates';
import {
  BRANCH_LABELS,
  POST_TYPE_LABELS,
  RESOURCE_TYPE_LABELS,
  WORK_MODE_LABELS,
  getSemesterLabel,
} from '@/lib/constants';
import { safeHttpsUrlSchema, safeWhatsappUrlSchema } from '@/lib/validation';
import {
  BookIcon,
  BriefcaseIcon,
  ExternalLinkIcon,
  MessageCircleIcon,
  PinIcon,
  SearchIcon,
} from '@/components/Icons';

export const revalidate = 120;

export default async function HomePage() {
  const [{ settings }, { resources }, { communities }, { internships }, urgentNotices] =
    await Promise.all([
      getSiteSettings(),
      getStudyCatalog(),
      getCommunities(),
      getInternships(),
      getUrgentNotices(1),
    ]);

  const todayIST = getTodayIST();
  const recentResources = resources.slice(0, 3);
  const openInternships = filterAndSortInternships(internships, 'open', todayIST).slice(0, 3);
  const featuredCommunities = communities.filter((c) => c.is_featured).slice(0, 3);
  const mainWaUrl =
    settings.main_whatsapp_url && safeWhatsappUrlSchema.safeParse(settings.main_whatsapp_url).success
      ? settings.main_whatsapp_url
      : null;
  const rawFeedbackUrl = process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL?.trim();
  const feedbackUrl =
    rawFeedbackUrl && safeHttpsUrlSchema.safeParse(rawFeedbackUrl).success
      ? rawFeedbackUrl
      : null;

  return (
    <div className="space-y-10">
      {settings.announcement_banner ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {settings.announcement_banner}
        </div>
      ) : null}

      {urgentNotices.length > 0 ? (
        <section
          aria-label="Urgent notices"
          className="space-y-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-950">
              <PinIcon className="h-4 w-4 text-amber-800" />
              Urgent Notices &amp; Pinned Updates
            </h2>
            <Link href="/community" className="text-xs font-semibold text-amber-900 hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-2">
            {urgentNotices.map((notice) => {
              const safeExt =
                notice.external_url && safeHttpsUrlSchema.safeParse(notice.external_url).success
                  ? notice.external_url
                  : null;
              return (
                <div
                  key={notice.id}
                  className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-white px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                        {notice.community.name}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500">
                        {POST_TYPE_LABELS[notice.post_type]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{notice.title}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/community/${notice.community.slug}`}
                      className="inline-flex min-h-[34px] items-center rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-rose-800"
                    >
                      Read notice
                    </Link>
                    {safeExt ? (
                      <a
                        href={safeExt}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Link
                        <ExternalLinkIcon className="h-3 w-3" />
                      </a>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
          KL University · B.Tech · No Login Required
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Notes, community roadmaps, and curated internships in one fast hub.
        </h1>

        <form
          action="/study-hub"
          method="GET"
          role="search"
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <label className="relative flex-1">
            <span className="sr-only">Search notes by subject or course code</span>
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              name="q"
              placeholder="Search subject, unit, or course code (e.g., 25MT1001, OS, LACE)…"
              className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-100"
            />
          </label>
          <button
            type="submit"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-xl bg-rose-800 px-5 text-sm font-semibold text-white transition hover:bg-rose-900"
          >
            Search notes
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/study-hub"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 sm:text-sm"
          >
            <BookIcon className="h-4 w-4" />
            Study Hub ({resources.length})
          </Link>
          <Link
            href="/internships"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 sm:text-sm"
          >
            <BriefcaseIcon className="h-4 w-4" />
            Internships
          </Link>
          {feedbackUrl ? (
            <a
              href={feedbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 sm:text-sm"
            >
              Request notes
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          ) : null}
          {mainWaUrl ? (
            <a
              href={mainWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 sm:text-sm"
            >
              <MessageCircleIcon className="h-4 w-4" />
              WhatsApp
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">Recently added</h2>
          <Link href="/study-hub" className="text-sm font-medium text-rose-800 hover:underline">
            All notes →
          </Link>
        </div>

        {recentResources.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            No study notes uploaded yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {recentResources.map((item) => {
              const safeUrl = safeHttpsUrlSchema.safeParse(item.external_url).success
                ? item.external_url
                : null;
              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-rose-300"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                      {RESOURCE_TYPE_LABELS[item.resource_type]}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {item.branches.map((b) => BRANCH_LABELS[b] ?? b.toUpperCase()).join(', ')}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-slate-900">{item.title}</h3>
                  {item.subject ? (
                    <p className="mt-1 text-xs text-slate-500">
                      {item.subject.name}
                      {item.subject.code ? ` · ${item.subject.code}` : ''}
                    </p>
                  ) : null}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <span className="text-[11px] text-slate-500">
                      {getSemesterLabel(item.semester)}
                    </span>
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-rose-800"
                      >
                        Open
                        <ExternalLinkIcon className="h-3 w-3" />
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">Latest Open Internships</h2>
          <Link href="/internships" className="text-sm font-medium text-rose-800 hover:underline">
            View all →
          </Link>
        </div>

        {openInternships.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            No open internships right now. Check back soon or join the Internships WhatsApp Channel.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {openInternships.map((item) => (
              <Link
                key={item.id}
                href={`/internships/${item.id}`}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-rose-300 hover:shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {item.company}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                    {WORK_MODE_LABELS[item.work_mode]}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{item.role}</h3>
                {item.stipend ? (
                  <p className="mt-1 text-sm font-medium text-slate-700">{item.stipend}</p>
                ) : null}
                <div className="mt-auto space-y-0.5 pt-4 text-xs text-slate-500">
                  <p>Deadline: {formatDeadlineDisplay(item.deadline)}</p>
                  <p className="text-[11px] text-slate-400">
                    Last verified: {formatVerifiedDate(item.updated_at)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {featuredCommunities.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Featured Communities</h2>
            <Link href="/community" className="text-sm font-medium text-rose-800 hover:underline">
              All groups →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {featuredCommunities.map((community) => (
              <Link
                key={community.id}
                href={`/community/${community.slug}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-rose-300 hover:shadow-xs"
              >
                <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium capitalize text-slate-700">
                  {community.category}
                </span>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{community.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{community.description}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
