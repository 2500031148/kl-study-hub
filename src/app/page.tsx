import type { Metadata } from 'next';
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
  RESOURCE_TYPE_LABELS,
  WORK_MODE_LABELS,
  getSemesterLabel,
} from '@/lib/constants';
import { safeHttpsUrlSchema, safeWhatsappUrlSchema } from '@/lib/validation';
import {
  BookIcon,
  BriefcaseIcon,
  ExternalLinkIcon,
  FileTextIcon,
  MessageCircleIcon,
  PinIcon,
  SearchIcon,
  UsersIcon,
} from '@/components/Icons';

export const revalidate = 120;

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

function getCompanyInitials(company: string): string {
  const words = company
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'IN';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function normalizeBannerCopy(text: string | null): string | null {
  if (!text) return null;
  return text.replace(/daily internships/gi, 'weekly internships');
}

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
  const allOpenInternships = filterAndSortInternships(internships, 'open', todayIST);
  const openInternships = allOpenInternships.slice(0, 3);
  const recentResources = resources.slice(0, 3);
  const notesCount = resources.filter((r) => r.resource_type === 'notes').length;
  const pyqCount = resources.filter((r) => r.resource_type === 'pyq').length;
  const featuredCommunities = communities.filter((c) => c.is_featured).slice(0, 3);
  const urgent = urgentNotices[0] ?? null;
  const bannerText = normalizeBannerCopy(settings.announcement_banner);

  const mainWaUrl =
    settings.main_whatsapp_url && safeWhatsappUrlSchema.safeParse(settings.main_whatsapp_url).success
      ? settings.main_whatsapp_url
      : null;

  const rawFeedbackUrl = process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL?.trim();
  const feedbackUrl =
    rawFeedbackUrl && safeHttpsUrlSchema.safeParse(rawFeedbackUrl).success
      ? rawFeedbackUrl
      : null;

  const quickTiles = [
    {
      href: '/study-hub?type=notes',
      label: 'Notes',
      count: notesCount,
      icon: BookIcon,
      chipClass: 'bg-rose-50 text-rose-800',
    },
    {
      href: '/study-hub?type=pyq',
      label: 'PYQs',
      count: pyqCount,
      icon: FileTextIcon,
      chipClass: 'bg-amber-50 text-amber-800',
    },
    {
      href: '/internships',
      label: 'Internships',
      count: allOpenInternships.length,
      icon: BriefcaseIcon,
      chipClass: 'bg-emerald-50 text-emerald-800',
    },
    {
      href: '/community',
      label: 'Groups',
      count: communities.length,
      icon: UsersIcon,
      chipClass: 'bg-slate-100 text-slate-800',
    },
  ];

  const latestNote = recentResources[0] ?? null;
  const latestNoteSafeUrl =
    latestNote && safeHttpsUrlSchema.safeParse(latestNote.external_url).success
      ? latestNote.external_url
      : null;

  return (
    <div className="space-y-7 sm:space-y-9 lg:space-y-11">
      {/* 1. Compact urgent notice strip (mobile/tablet only; on lg+ it lives in the hero right column) */}
      {urgent ? (
        <div
          role="region"
          aria-label="Urgent notice"
          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm lg:hidden"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
              <PinIcon className="h-3 w-3" />
              Urgent
            </span>
            <p className="truncate font-semibold text-amber-950">{urgent.title}</p>
          </div>
          <Link
            href={`/community/${urgent.community.slug}`}
            className="shrink-0 font-semibold text-amber-900 underline decoration-amber-400 underline-offset-2 hover:opacity-80"
          >
            Read →
          </Link>
        </div>
      ) : bannerText ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900 sm:text-sm lg:hidden">
          {bannerText}
        </div>
      ) : null}

      {/* 2. Bold rose gradient hero (two-column on lg+: headline + search left, urgent notice + latest note right) */}
      <section className="hero-gradient relative overflow-hidden rounded-2xl p-5 text-white shadow-sm sm:rounded-3xl sm:p-9 lg:p-11">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
              KL University · B.Tech · Zero Login
            </span>

            <div className="max-w-2xl space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.08]">
                Find notes, PYQs &amp; internships in seconds.
              </h1>
              <p className="text-sm text-rose-100 sm:text-base">
                Curated study materials and weekly internship updates for KL University students.
              </p>
            </div>

            <form
              action="/study-hub"
              method="GET"
              role="search"
              className="flex flex-col gap-2 pt-1 sm:flex-row"
            >
              <label className="relative flex-1">
                <span className="sr-only">Search subject or course code</span>
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search subject or code (e.g., LACE, 25MT1001)…"
                  className="hero-search-input min-h-[50px] w-full rounded-xl border border-transparent pl-11 pr-4 text-sm font-medium shadow-xs focus:outline-none focus:ring-2 focus:ring-white/60 sm:min-h-[54px] sm:text-base lg:pr-12"
                />
                <kbd
                  aria-hidden="true"
                  className="search-kbd pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold lg:inline-block"
                >
                  /
                </kbd>
              </label>
              <button
                type="submit"
                className="hero-search-btn inline-flex min-h-[50px] shrink-0 items-center justify-center rounded-xl px-6 text-sm font-semibold shadow-xs transition sm:min-h-[54px] sm:text-base"
              >
                Search
              </button>
            </form>
          </div>

          <div className="hidden lg:col-span-5 lg:flex lg:flex-col lg:gap-3.5">
            {urgent ? (
              <Link
                href={`/community/${urgent.community.slug}`}
                className="hero-side-card card-lift block rounded-2xl p-4 text-white"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-100">
                    <PinIcon className="h-3 w-3" />
                    Urgent Notice
                  </span>
                  <span className="text-xs font-semibold text-rose-100">Read →</span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-white">
                  {urgent.title}
                </p>
                <p className="mt-1 text-xs text-rose-100/90">{urgent.community.name}</p>
              </Link>
            ) : bannerText ? (
              <div className="hero-side-card rounded-2xl p-4 text-white">
                <p className="text-[10px] font-bold uppercase tracking-wide text-rose-100">
                  Update
                </p>
                <p className="mt-1.5 text-sm font-medium leading-snug text-white">{bannerText}</p>
              </div>
            ) : null}

            {latestNote ? (
              <div className="hero-side-card rounded-2xl p-4 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Latest Note
                  </span>
                  {latestNote.subject?.code ? (
                    <span className="text-[11px] font-medium text-rose-100">
                      {latestNote.subject.code}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-white">
                  {latestNote.title}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-rose-100">
                  <span>{getSemesterLabel(latestNote.semester)}</span>
                  {latestNoteSafeUrl ? (
                    <a
                      href={latestNoteSafeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-2 hover:text-rose-100"
                    >
                      Open
                      <ExternalLinkIcon className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 3. Four quick tiles with live counts */}
      <section aria-label="Quick links" className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {quickTiles.map(({ href, label, count, icon: Icon, chipClass }) => (
          <Link
            key={href}
            href={href}
            className="card-lift flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 hover:border-rose-300 sm:flex-col sm:items-start sm:gap-2.5 sm:p-5"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${chipClass}`}>
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-bold leading-none text-slate-900 sm:text-2xl">{count}</p>
              <p className="mt-1 truncate text-xs font-medium text-slate-600 sm:text-sm">{label}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* 4. Recently added notes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
            Recently added notes
          </h2>
          <Link href="/study-hub" className="text-xs font-semibold text-rose-800 hover:underline sm:text-sm">
            View all ({resources.length}) →
          </Link>
        </div>

        {recentResources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            No study materials uploaded yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3 lg:gap-5">
            {recentResources.map((item) => {
              const safeUrl = safeHttpsUrlSchema.safeParse(item.external_url).success
                ? item.external_url
                : null;
              return (
                <article
                  key={item.id}
                  className="card-lift flex flex-col rounded-2xl border border-slate-200 bg-white p-4 hover:border-rose-300"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
                      {RESOURCE_TYPE_LABELS[item.resource_type]}
                    </span>
                    {item.subject ? (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {item.subject.code || item.subject.name}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold leading-snug text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {item.branches.map((b) => BRANCH_LABELS[b] ?? b.toUpperCase()).join(', ')} ·{' '}
                    {getSemesterLabel(item.semester)}
                  </p>

                  <div className="mt-auto pt-4">
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-rose-800"
                      >
                        Open material
                        <ExternalLinkIcon className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Latest open internships */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
            Latest open internships
          </h2>
          <Link href="/internships" className="text-xs font-semibold text-rose-800 hover:underline sm:text-sm">
            View all →
          </Link>
        </div>

        {openInternships.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            No open internships right now. Check back soon or join our WhatsApp community below.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3 lg:gap-5">
            {openInternships.map((item) => (
              <Link
                key={item.id}
                href={`/internships/${item.id}`}
                className="card-lift flex flex-col rounded-2xl border border-slate-200 bg-white p-4 hover:border-rose-300"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-xs font-bold text-rose-800"
                  >
                    {getCompanyInitials(item.company)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {item.company}
                      </span>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        {WORK_MODE_LABELS[item.work_mode]}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-semibold leading-snug text-slate-900">
                      {item.role}
                    </h3>
                  </div>
                </div>

                {item.stipend ? (
                  <p className="mt-3 text-xs font-semibold text-slate-800">{item.stipend}</p>
                ) : null}

                <div className="mt-auto space-y-0.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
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

      {/* 6. Community section with clear WhatsApp join button */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-emerald-950 sm:text-xl">
              Join the KL Study Hub Community
            </h2>
            <p className="text-sm text-emerald-900">
              Weekly internship alerts, study updates, and pinned notices — zero spam.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mainWaUrl ? (
              <a
                href={mainWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                <MessageCircleIcon className="h-4 w-4" />
                {mainWaUrl.includes('/channel/') ? 'Join WhatsApp Channel' : 'Join WhatsApp Group'}
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <Link
              href="/community"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
            >
              Browse Groups
            </Link>
          </div>
        </div>

        {featuredCommunities.length > 0 ? (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {featuredCommunities.map((community) => (
              <Link
                key={community.id}
                href={`/community/${community.slug}`}
                className="card-lift rounded-xl border border-emerald-200 bg-white p-3.5 hover:border-emerald-300"
              >
                <p className="text-sm font-semibold text-slate-900">{community.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                  {community.description}
                </p>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {/* 7. Request notes CTA */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Missing a subject or found a broken link?
          </h2>
          <p className="text-sm text-slate-600">
            Let the admins know what notes or PYQs to add next.
          </p>
        </div>
        {feedbackUrl ? (
          <a
            href={feedbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-800 px-5 text-sm font-semibold text-white transition hover:bg-rose-900"
          >
            Request notes
            <ExternalLinkIcon className="h-4 w-4" />
          </a>
        ) : (
          <Link
            href="/community"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            Ask in Community
          </Link>
        )}
      </section>
    </div>
  );
}
