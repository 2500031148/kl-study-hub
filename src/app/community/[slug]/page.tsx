import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCommunityWithPosts } from '@/lib/data';
import { POST_TYPE_LABELS } from '@/lib/constants';
import { safeHttpsUrlSchema, safeWhatsappUrlSchema } from '@/lib/validation';
import { SafeMarkdown } from '@/components/SafeMarkdown';
import { ArrowLeftIcon, ExternalLinkIcon, MessageCircleIcon, PinIcon } from '@/components/Icons';

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { community } = await getCommunityWithPosts(slug);
  if (!community) return { title: 'Community Not Found' };

  return {
    title: `${community.name} Community`,
    description: community.description,
    alternates: {
      canonical: `/community/${community.slug}`,
    },
  };
}

export default async function CommunityFeedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { community, posts } = await getCommunityWithPosts(slug);
  if (!community) notFound();

  const safeWa =
    community.whatsapp_url && safeWhatsappUrlSchema.safeParse(community.whatsapp_url).success
      ? community.whatsapp_url
      : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/community"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-rose-800"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        All Community Groups
      </Link>

      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
          {community.category}
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {community.name}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{community.description}</p>

        {safeWa ? (
          <a
            href={safeWa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <MessageCircleIcon className="h-4 w-4" />
            {safeWa.includes('/channel/')
              ? 'Follow WhatsApp Channel'
              : 'Join WhatsApp Group for Live Chat'}
            <ExternalLinkIcon className="h-4 w-4" />
          </a>
        ) : null}
      </header>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          No posts published in this group yet.
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const safeExt =
              post.external_url && safeHttpsUrlSchema.safeParse(post.external_url).success
                ? post.external_url
                : null;
            return (
              <article
                key={post.id}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                    {POST_TYPE_LABELS[post.post_type]}
                  </span>
                  {post.is_pinned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                      <PinIcon className="h-3.5 w-3.5" />
                      Pinned
                    </span>
                  ) : null}
                </div>

                <h2 className="text-lg font-semibold text-slate-900">{post.title}</h2>
                <SafeMarkdown content={post.body} />

                {post.internship ? (
                  <Link
                    href={`/internships/${post.internship.id}`}
                    className="block rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-rose-300"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Linked Internship · {post.internship.company}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {post.internship.role}
                    </p>
                    {post.internship.stipend ? (
                      <p className="text-xs text-slate-600">{post.internship.stipend}</p>
                    ) : null}
                  </Link>
                ) : null}

                {safeExt ? (
                  <a
                    href={safeExt}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800 hover:underline"
                  >
                    Open linked resource
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
