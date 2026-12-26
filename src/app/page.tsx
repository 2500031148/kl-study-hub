import Link from 'next/link';
import { getCommunities, getInternships, getSiteSettings, getStudyCatalog } from '@/lib/data';
import { filterAndSortInternships, formatDeadlineDisplay, getTodayIST } from '@/lib/dates';
import { WORK_MODE_LABELS } from '@/lib/constants';
import { safeWhatsappUrlSchema } from '@/lib/validation';
import { BookIcon, BriefcaseIcon, ExternalLinkIcon, MessageCircleIcon, UsersIcon } from '@/components/Icons';

export const revalidate = 120;

export default async function HomePage() {
  const [{ settings }, { resources }, { communities }, { internships }] = await Promise.all([
    getSiteSettings(),
    getStudyCatalog(),
    getCommunities(),
    getInternships(),
  ]);

  const todayIST = getTodayIST();
  const openInternships = filterAndSortInternships(internships, 'open', todayIST).slice(0, 3);
  const featuredCommunities = communities.filter((c) => c.is_featured).slice(0, 3);
  const mainWaUrl =
    settings.main_whatsapp_url && safeWhatsappUrlSchema.safeParse(settings.main_whatsapp_url).success
      ? settings.main_whatsapp_url
      : null;

  return (
    <div className="space-y-10">
      {settings.announcement_banner ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {settings.announcement_banner}
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
          KL University · B.Tech · No Login Required
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Notes, community roadmaps, and daily internships in one fast hub.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Built for our 1,000+ student WhatsApp community. Filter B.Tech study materials by branch and semester, track internships right on your phone, and join topic channels.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/internships"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-900"
          >
            <BriefcaseIcon className="h-4 w-4" />
            Browse Internships
          </Link>
          <Link
            href="/study-hub"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <BookIcon className="h-4 w-4" />
            Open Study Hub ({resources.length})
          </Link>
          {mainWaUrl ? (
            <a
              href={mainWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <MessageCircleIcon className="h-4 w-4" />
              Join WhatsApp Channel
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/study-hub"
          className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-rose-300 hover:shadow-xs"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-800">
            <BookIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-rose-800">
            Study Hub
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Curated notes, PYQs, lab manuals &amp; shared 1st-year subjects across B.Tech branches.
          </p>
        </Link>

        <Link
          href="/internships"
          className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-rose-300 hover:shadow-xs"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
            <BriefcaseIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-rose-800">
            Internships Board
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Daily curated roles with direct apply links and device-local Saved / Applied tracking.
          </p>
        </Link>

        <Link
          href="/community"
          className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-rose-300 hover:shadow-xs"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
            <UsersIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-rose-800">
            Community Groups
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Admin-curated announcements, DSA roadmaps &amp; one-tap WhatsApp channel/group links.
          </p>
        </Link>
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
                <p className="mt-auto pt-4 text-xs text-slate-500">
                  Deadline: {formatDeadlineDisplay(item.deadline)}
                </p>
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
