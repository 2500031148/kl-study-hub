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
import { getSubjectVisual } from '@/lib/subjectVisuals';
import { safeHttpsUrlSchema, safeWhatsappUrlSchema } from '@/lib/validation';
import { HeroArtwork } from '@/components/HeroArtwork';
import { SubjectMarquee } from '@/components/SubjectMarquee';
import { SubjectIcon } from '@/components/SubjectIcon';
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
  const [{ settings }, { resources, subjects }, { communities }, { internships }, urgentNotices] =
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

  // Count published materials per subject so the ticker links only real resources
  const resourceCountBySubject = new Map<string, number>();
  for (const r of resources) {
    if (!r.subject_id) continue;
    resourceCountBySubject.set(r.subject_id, (resourceCountBySubject.get(r.subject_id) ?? 0) + 1);
  }
  const marqueeItems = subjects.map((subject) => ({
    subject,
    resourceCount: resourceCountBySubject.get(subject.id) ?? 0,
  }));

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
      chipClass: 'subject-icon-code',
    },
    {
      href: '/study-hub?type=pyq',
      label: 'PYQs',
      count: pyqCount,
      icon: FileTextIcon,
      chipClass: 'subject-icon-hardware',
    },
    {
      href: '/internships',
      label: 'Internships',
      count: allOpenInternships.length,
      icon: BriefcaseIcon,
      chipClass: 'subject-icon-wellness',
    },
    {
      href: '/community',
      label: 'Groups',
      count: communities.length,
      icon: UsersIcon,
      chipClass: 'subject-icon-math',
    },
  ];

  const latestNote = recentResources[0] ?? null;
  const latestNoteSafeUrl =
    latestNote && safeHttpsUrlSchema.safeParse(latestNote.external_url).success
      ? latestNote.external_url
      : null;

  return (
    <div className="flex flex-col gap-6 sm:gap-8 lg:gap-10">
      {/* 1. Bold Editorial Hero (server-rendered, zero client JS) */}
      <section className="order-1 editorial-hero overflow-hidden rounded-3xl p-4 sm:p-8 lg:p-10">
        <div className="grid min-w-0 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <span className="editorial-badge inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide">
              ISSUE 01 · KL B.TECH ARCHIVE
            </span>

            <div className="space-y-2.5">
              <h1 className="editorial-headline font-black uppercase tracking-[-0.045em] leading-[0.95]">
                Study <span className="editorial-highlight">Smarter</span>
                <br />
                Land Roles.
              </h1>
              <p className="editorial-subtext max-w-xl text-sm font-medium sm:text-base">
                KL University B.Tech notes, PYQs &amp; weekly verified internships — no login, no clutter.
              </p>
            </div>

            <form
              action="/study-hub"
              method="GET"
              role="search"
              className="flex flex-col gap-2.5 pt-1 sm:flex-row"
            >
              <label className="relative block min-w-0 flex-1">
                <span className="sr-only">Search subject or course code</span>
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search subject or code (e.g., LACE)…"
                  className="ui-input min-h-[50px] pl-11 pr-4 sm:min-h-[54px] sm:text-base lg:pr-12"
                />
                <kbd
                  aria-hidden="true"
                  className="search-kbd pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-xs font-semibold lg:inline-block"
                >
                  /
                </kbd>
              </label>
              <button
                type="submit"
                className="ui-btn-primary min-h-[50px] shrink-0 px-6 sm:min-h-[54px] sm:text-base"
              >
                Search
              </button>
            </form>

            {/* Urgent pinned notice + latest note pill */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {urgent ? (
                <Link
                  href={`/community/${urgent.community.slug}`}
                  className="inline-flex min-h-[40px] max-w-full items-center gap-2 rounded-2xl border-2 border-slate-900 bg-amber-100 px-3 py-1.5 text-xs font-bold leading-snug text-amber-950 transition hover:bg-amber-200 sm:min-h-[36px] sm:rounded-full sm:py-1"
                >
                  <PinIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="line-clamp-2 min-w-0 flex-1 sm:truncate">{urgent.title}</span>
                  <span className="shrink-0 underline">Read</span>
                </Link>
              ) : bannerText ? (
                <span className="text-xs font-semibold text-slate-700">{bannerText}</span>
              ) : null}

              {latestNoteSafeUrl && latestNote ? (
                <a
                  href={latestNoteSafeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-slate-900 transition hover:bg-rose-50"
                >
                  <span>Latest: {latestNote.subject?.code || getSemesterLabel(latestNote.semester)}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </div>

          <div className="w-full min-w-0 lg:col-span-5">
            <HeroArtwork />
          </div>
        </div>
      </section>

      {/* 2. Subjects with published material + Request a subject chip */}
      <div className="order-2">
        <SubjectMarquee items={marqueeItems} feedbackUrl={feedbackUrl} />
      </div>

      {/* 3. Compact one-row stats (below recent materials on mobile, above on desktop) */}
      <section
        aria-label="Quick links"
        className="order-4 scroll-reveal grid grid-cols-4 gap-2 sm:gap-3 lg:order-3"
      >
        {quickTiles.map(({ href, label, count, icon: Icon, chipClass }) => (
          <Link
            key={href}
            href={href}
            className="ui-card card-lift flex min-h-[68px] flex-col items-center justify-center gap-0.5 px-1.5 py-2.5 text-center sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:py-3.5 sm:text-left"
          >
            <span
              className={`subject-icon hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:flex ${chipClass}`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-black leading-none text-slate-900 tabular-nums sm:text-2xl">
                {count}
              </p>
              <p className="mt-1 text-xs font-semibold leading-tight text-slate-600">
                {label}
              </p>
            </div>
          </Link>
        ))}
      </section>

      {/* 4. Recently added materials (above stats on mobile; whole card clickable with small Open link) */}
      <section className="order-3 scroll-reveal space-y-4 lg:order-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-black uppercase tracking-tight text-slate-900 sm:text-2xl">
            Recently added materials
          </h2>
          <Link
            href="/study-hub"
            className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-bold text-rose-800 underline underline-offset-4 hover:text-rose-900 sm:text-sm"
          >
            View all ({resources.length}) →
          </Link>
        </div>

        {recentResources.length === 0 ? (
          <div className="ui-card border-dashed text-center text-sm text-slate-600">
            No study materials uploaded yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {recentResources.map((item) => {
              const safeUrl = safeHttpsUrlSchema.safeParse(item.external_url).success
                ? item.external_url
                : null;
              const visual = getSubjectVisual(item.subject);
              const cardInner = (
                <>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`subject-icon ${visual.iconBgClass} flex h-9 w-9 shrink-0 items-center justify-center rounded-lg`}
                    >
                      <SubjectIcon category={visual.category} className="h-4 w-4" />
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                        {RESOURCE_TYPE_LABELS[item.resource_type]}
                      </span>
                      {item.subject ? (
                        <span
                          className={`subject-chip ${visual.chipClass} rounded-full border px-2.5 py-0.5 text-xs font-semibold`}
                        >
                          {item.subject.code || visual.shortLabel}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 group-hover:text-rose-800">
                    {item.title}
                  </h3>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <p className="min-w-0 truncate text-xs font-medium text-slate-600">
                      {item.branches.map((b) => BRANCH_LABELS[b] ?? b.toUpperCase()).join(', ')} ·{' '}
                      {getSemesterLabel(item.semester)}
                    </p>
                    {safeUrl ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-800 group-hover:underline">
                        Open
                        <ExternalLinkIcon className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </div>
                </>
              );

              return safeUrl ? (
                <a
                  key={item.id}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ui-card card-lift group flex flex-col"
                >
                  {cardInner}
                </a>
              ) : (
                <article key={item.id} className="ui-card flex flex-col">
                  {cardInner}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Latest open internships */}
      <section className="order-5 scroll-reveal space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-black uppercase tracking-tight text-slate-900 sm:text-2xl">
            Latest open internships
          </h2>
          <Link
            href="/internships"
            className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-bold text-rose-800 underline underline-offset-4 hover:text-rose-900 sm:text-sm"
          >
            View all →
          </Link>
        </div>

        {openInternships.length === 0 ? (
          <div className="ui-card border-dashed text-center text-sm text-slate-600">
            No open internships right now. Check back soon or join our WhatsApp community below.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {openInternships.map((item) => (
              <Link
                key={item.id}
                href={`/internships/${item.id}`}
                className="ui-card card-lift flex flex-col"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="subject-icon subject-icon-code flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-black"
                  >
                    {getCompanyInitials(item.company)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="truncate text-xs font-bold uppercase tracking-wide text-slate-600">
                        {item.company}
                      </span>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        {WORK_MODE_LABELS[item.work_mode]}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold leading-snug text-slate-900">
                      {item.role}
                    </h3>
                  </div>
                </div>

                {item.stipend ? (
                  <p className="mt-3 text-xs font-bold text-slate-900">{item.stipend}</p>
                ) : null}

                <div className="mt-auto space-y-0.5 border-t-2 border-slate-200 pt-3 text-xs font-medium text-slate-600">
                  <p className="tabular-nums">Deadline: {formatDeadlineDisplay(item.deadline)}</p>
                  <p className="tabular-nums text-slate-500">
                    Last verified: {formatVerifiedDate(item.updated_at)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 6. Community section */}
      <section className="order-6 editorial-panel-green scroll-reveal rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-black uppercase tracking-tight text-emerald-950">
              Join the Community
            </h2>
            <p className="text-sm font-medium text-emerald-900">
              Weekly internship alerts, study updates, and pinned notices — zero spam.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {mainWaUrl ? (
              <a
                href={mainWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-btn-accent"
              >
                <MessageCircleIcon className="h-4 w-4" />
                {mainWaUrl.includes('/channel/') ? 'Join WhatsApp Channel' : 'Join WhatsApp Group'}
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <Link href="/community" className="ui-btn-secondary">
              Browse Groups
            </Link>
          </div>
        </div>

        {featuredCommunities.length > 0 ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {featuredCommunities.map((community) => (
              <Link
                key={community.id}
                href={`/community/${community.slug}`}
                className="ui-card card-lift p-4"
              >
                <p className="text-sm font-bold text-slate-900">{community.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {community.description}
                </p>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {/* 7. Request notes CTA */}
      <section className="order-7 ui-card scroll-reveal flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <h2 className="text-base font-black uppercase tracking-tight text-slate-900 sm:text-lg">
            Missing a subject or found a broken link?
          </h2>
          <p className="text-sm font-medium text-slate-600">
            Let the admins know what notes or PYQs to add next.
          </p>
        </div>
        {feedbackUrl ? (
          <a
            href={feedbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-btn-primary shrink-0"
          >
            Request notes
            <ExternalLinkIcon className="h-4 w-4" />
          </a>
        ) : (
          <Link href="/community" className="ui-btn-secondary shrink-0">
            Ask in Community
          </Link>
        )}
      </section>
    </div>
  );
}
