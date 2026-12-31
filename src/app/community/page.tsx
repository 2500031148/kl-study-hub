import Link from 'next/link';
import type { Metadata } from 'next';
import { getCommunities } from '@/lib/data';
import { safeWhatsappUrlSchema } from '@/lib/validation';
import { ExternalLinkIcon, MessageCircleIcon } from '@/components/Icons';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Community',
  description:
    'Curated KL University topic feeds for Internships, DSA & Placements, and Web Development with WhatsApp channel/group links.',
  alternates: {
    canonical: '/community',
  },
};

export default async function CommunityPage() {
  const { communities } = await getCommunities();

  return (
    <div className="space-y-6">
      <header>
        <span className="editorial-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold">
          COMMUNITY
        </span>
        <h1 className="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">
          Community Groups
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Spam-free, admin-curated updates and roadmaps. Tap into each topic&apos;s WhatsApp channel or group for live chat.
        </p>
      </header>

      {communities.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          No community groups published yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {communities.map((community) => {
            const safeWa =
              community.whatsapp_url &&
              safeWhatsappUrlSchema.safeParse(community.whatsapp_url).success
                ? community.whatsapp_url
                : null;
            return (
              <article
                key={community.id}
                className="ui-card card-lift flex flex-col hover:border-rose-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                    {community.category}
                  </span>
                  {community.is_featured ? (
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                      Featured
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-3 text-lg font-semibold text-slate-900">{community.name}</h2>
                <p className="mt-1.5 text-sm text-slate-600">{community.description}</p>

                <div className="mt-auto flex flex-col gap-2 pt-5">
                  <Link href={`/community/${community.slug}`} className="ui-btn-primary w-full">
                    View Feed
                  </Link>
                  {safeWa ? (
                    <a
                      href={safeWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-btn-accent w-full"
                    >
                      <MessageCircleIcon className="h-4 w-4" />
                      {safeWa.includes('/channel/') ? 'Join WhatsApp Channel' : 'Join WhatsApp Group'}
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
