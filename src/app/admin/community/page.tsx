import { requireAdmin } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { COMMUNITY_CATEGORIES, POST_TYPES, POST_TYPE_LABELS } from '@/lib/constants';
import {
  createCommunityAction,
  createPostAction,
  deletePostAction,
  toggleCommunityPublishedAction,
  togglePostPinnedAction,
} from '../actions';
import type { Community, CommunityPost, Internship } from '@/lib/types';
import { SubmitButton } from '@/components/SubmitButton';

export default async function AdminCommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  await requireAdmin();
  const { ok, err } = await searchParams;
  const supabase = await createServerSupabaseClient();

  const [comRes, postRes, intRes] = await Promise.all([
    supabase
      .from('communities')
      .select('id, name, slug, description, category, whatsapp_url, sort_order, is_featured, is_published, created_at')
      .order('sort_order', { ascending: true }),
    supabase
      .from('community_posts')
      .select('id, community_id, internship_id, title, body, post_type, external_url, is_pinned, is_published, created_at, updated_at')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(100),
    supabase
      .from('internships')
      .select('id, company, role')
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  const communities = (comRes.data ?? []) as Community[];
  const posts = (postRes.data ?? []) as CommunityPost[];
  const internships = (intRes.data ?? []) as Array<Pick<Internship, 'id' | 'company' | 'role'>>;
  const communityNames = new Map(communities.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Manage Community</h1>

      {ok ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {ok}
        </div>
      ) : null}
      {err ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-900">
          {err}
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Create Community Group</h2>
        <form action={createCommunityAction} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Group Name
              <input
                type="text"
                name="name"
                required
                placeholder="e.g., AI & Data"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              URL Slug (auto if blank)
              <input
                type="text"
                name="slug"
                placeholder="e.g., ai-data"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Category
              <select
                name="category"
                defaultValue="tech"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm capitalize"
              >
                {COMMUNITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Description (1–2 lines)
            <input
              type="text"
              name="description"
              required
              placeholder="Short 1-2 line description"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs font-medium text-slate-700 sm:col-span-2">
              WhatsApp Channel / Group URL (optional)
              <input
                type="url"
                name="whatsapp_url"
                placeholder="https://whatsapp.com/channel/... or https://chat.whatsapp.com/..."
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Display order (1 = first)
              <input
                type="number"
                name="sort_order"
                defaultValue="10"
                min="0"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_featured" />
              Featured
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_published" defaultChecked />
              Published
            </label>
          </div>
          <SubmitButton
            pendingLabel="Creating…"
            className="min-h-[44px] rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Create Group
          </SubmitButton>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Publish Community Post</h2>
        <form action={createPostAction} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              name="community_id"
              required
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">Select group…</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              name="post_type"
              defaultValue="announcement"
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              {POST_TYPES.map((pt) => (
                <option key={pt} value={pt}>
                  {POST_TYPE_LABELS[pt]}
                </option>
              ))}
            </select>
            <select
              name="internship_id"
              defaultValue=""
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">No linked internship</option>
              {internships.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.company} — {i.role}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            name="title"
            required
            placeholder="Post headline"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
          <textarea
            name="body"
            required
            rows={4}
            placeholder="Safe Markdown supported (no raw HTML; https:// links only)"
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
          <input
            type="url"
            name="external_url"
            placeholder="Optional external https:// link"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_pinned" />
              Pin to top (also shows under Urgent Notices on Home)
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_published" defaultChecked />
              Publish immediately
            </label>
          </div>
          <SubmitButton
            pendingLabel="Publishing…"
            className="min-h-[44px] rounded-xl bg-rose-800 px-5 text-sm font-semibold text-white hover:bg-rose-900"
          >
            Publish Post
          </SubmitButton>
        </form>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900">Groups ({communities.length})</h2>
        {communities.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {c.name} <span className="text-xs font-normal text-slate-500">/{c.slug}</span>
                {!c.is_published ? (
                  <span className="ml-2 rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                    Hidden (posts also hidden)
                  </span>
                ) : null}
              </p>
            </div>
            <form action={toggleCommunityPublishedAction}>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="next" value={String(!c.is_published)} />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {c.is_published ? 'Hide Group' : 'Publish Group'}
              </button>
            </form>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900">Recent Posts ({posts.length})</h2>
        {posts.map((p) => (
          <div
            key={p.id}
            className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {p.title}{' '}
                {p.is_pinned ? (
                  <span className="ml-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                    Pinned
                  </span>
                ) : null}
              </p>
              <p className="text-xs text-slate-500">
                {communityNames.get(p.community_id) ?? 'Unknown group'} ·{' '}
                {POST_TYPE_LABELS[p.post_type]}
              </p>
            </div>
            <div className="flex gap-2">
              <form action={togglePostPinnedAction}>
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="next" value={String(!p.is_pinned)} />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {p.is_pinned ? 'Unpin' : 'Pin'}
                </button>
              </form>
              <form action={deletePostAction}>
                <input type="hidden" name="id" value={p.id} />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl border border-rose-200 px-3.5 text-xs font-semibold text-rose-800 hover:bg-rose-50"
                >
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
