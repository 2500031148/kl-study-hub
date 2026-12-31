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
import { HomeHeroPreview } from '@/components/HomeHeroPreview';
import { SubjectMarquee } from '@/components/SubjectMarquee';
import { SubjectIcon } from '@/components/SubjectIcon';
import {
  BookIcon,
  BriefcaseIcon,
  ExternalLinkIcon,
  FileTextIcon,
  MessageCircleIcon,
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
      chipClass: 'bg-slate-100 text-slate-800',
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
    <div className="space-y-6 sm:space-y-8 lg:space-y-10">
      {/* 1. Interactive 3-direction hero preview (A: Night Study / B: Bold Editorial / C: Campus Notebook) */}
      <HomeHeroPreview
        urgent={
          urgent
            ? {
                title: urgent.title,
                communityName: urgent.community.name,
                communitySlug: urgent.community.slug,
              }
            : null
        }
        bannerText={bannerText}
        latestNote={
          latestNote
            ? {
                title: latestNote.title,
                subjectCode: latestNote.subject?.code ?? null,
                semesterLabel: getSemesterLabel(latestNote.semester),
                safeUrl: latestNoteSafeUrl,
              }
            : null
        }
      />

      {/* 2. Scrolling band of real KL subjects with accessible Pause/Play control */}
      <SubjectMarquee subjects={subjects} />

      {/* 3. Four quick tiles with live counts */}
      <section aria-label="Quick links" className="scroll-reveal grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {quickTiles.map(({ href, label, count, icon: Icon, chipClass }) => (
          <Link
            key={href}
            href={href}
            className="ui-card card-lift flex min-h-[76px] items-center gap-3 hover:border-rose-300 sm:flex-col sm:items-start sm:gap-2.5"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${chipClass}`}>
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-bold leading-none text-slate-900 tabular-nums sm:text-2xl">
                {count}
              </p>
              <p className="mt-1 truncate text-xs font-medium text-slate-600 sm:text-sm">{label}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* 4. Recently added notes with custom subject icon & color */}
      <section className="scroll-reveal space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Recently added notes
          </h2>
          <Link
            href="/study-hub"
            className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-semibold text-rose-800 hover:underline sm:text-sm"
          >
            View all ({resources.length}) →
          </Link>
        </div>

        {recentResources.length === 0 ? (
          <div className="ui-card border-dashed text-center text-sm text-slate-600">
            No study materials uploaded yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {recentResources.map((item) => {
              const safeUrl = safeHttpsUrlSchema.safeParse(item.external_url).success
                ? item.external_url
                : null;
              const visual = getSubjectVisual(item.subject);
              return (
                <article
                  key={item.id}
                  className="ui-card card-lift flex flex-col hover:border-rose-300"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`subject-icon ${visual.iconBgClass} flex h-10 w-10 shrink-0 items-center justify-center rounded-xl`}
                    >
                      <SubjectIcon category={visual.category} className="h-5 w-5" />
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        {RESOURCE_TYPE_LABELS[item.resource_type]}
                      </span>
                      {item.subject ? (
                        <span className={`subject-chip ${visual.chipClass} rounded-full border px-2.5 py-0.5 text-xs font-semibold`}>
                          {item.subject.code || visual.shortLabel}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <h3 className="mt-3 text-[15px] font-semibold leading-snug text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-600">
                    {item.branches.map((b) => BRANCH_LABELS[b] ?? b.toUpperCase()).join(', ')} ·{' '}
                    {getSemesterLabel(item.semester)}
                  </p>

                  <div className="mt-auto pt-4">
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ui-btn-primary w-full"
                      >
                        Open material
                        <ExternalLinkIcon className="h-4 w-4" />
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
      <section className="scroll-reveal space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Latest open internships
          </h2>
          <Link
            href="/internships"
            className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-semibold text-rose-800 hover:underline sm:text-sm"
          >
            View all →
          </Link>
        </div>

        {openInternships.length === 0 ? (
          <div className="ui-card border-dashed text-center text-sm text-slate-600">
            No open internships right now. Check back soon or join our WhatsApp community below.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {openInternships.map((item) => (
              <Link
                key={item.id}
                href={`/internships/${item.id}`}
                className="ui-card card-lift flex flex-col hover:border-rose-300"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-xs font-bold text-rose-800"
                  >
                    {getCompanyInitials(item.company)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="truncate text-xs font-semibold uppercase tracking-wide text-slate-600">
                        {item.company}
                      </span>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        {WORK_MODE_LABELS[item.work_mode]}
                      </span>
                    </div>
                    <h3 className="mt-1 text-[15px] font-semibold leading-snug text-slate-900">
                      {item.role}
                    </h3>
                  </div>
                </div>

                {item.stipend ? (
                  <p className="mt-3 text-xs font-semibold text-slate-800">{item.stipend}</p>
                ) : null}

                <div className="mt-auto space-y-0.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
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
      <section className="scroll-reveal rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-7">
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
                className="ui-btn-accent"
              >
                <MessageCircleIcon className="h-4 w-4" />
                {mainWaUrl.includes('/channel/') ? 'Join WhatsApp Channel' : 'Join WhatsApp Group'}
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <Link
              href="/community"
              className="ui-btn-secondary border-emerald-300 text-emerald-900 hover:bg-emerald-100"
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
                className="card-lift rounded-xl border border-emerald-200 bg-white p-4 hover:border-emerald-300"
              >
                <p className="text-sm font-semibold text-slate-900">{community.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {community.description}
                </p>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {/* 7. Request notes CTA */}
      <section className="scroll-reveal ui-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:p-6">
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
