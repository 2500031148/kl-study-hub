import { requireAdmin } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { changePasswordAction, saveSiteSettingsAction } from './actions';
import { SubmitButton } from '@/components/SubmitButton';

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  await requireAdmin();
  const { ok, err } = await searchParams;
  const supabase = await createServerSupabaseClient();

  const [resCount, intCount, comCount, postCount, settingsRes] = await Promise.all([
    supabase.from('study_resources').select('id', { count: 'exact', head: true }),
    supabase.from('internships').select('id', { count: 'exact', head: true }),
    supabase.from('communities').select('id', { count: 'exact', head: true }),
    supabase.from('community_posts').select('id', { count: 'exact', head: true }),
    supabase
      .from('site_settings')
      .select('site_name, main_whatsapp_url, announcement_banner')
      .eq('id', 1)
      .maybeSingle(),
  ]);

  const settings = (settingsRes.data ?? {
    site_name: 'KL Study Hub',
    main_whatsapp_url: '',
    announcement_banner: '',
  }) as {
    site_name: string;
    main_whatsapp_url: string | null;
    announcement_banner: string | null;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>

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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Study Resources</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{resCount.count ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Internships</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{intCount.count ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Communities</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{comCount.count ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Community Posts</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{postCount.count ?? 0}</p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Site Settings</h2>
        <p className="mt-1 text-xs text-slate-500">
          With 1,000+ students, use a WhatsApp Channel link (<code>https://whatsapp.com/channel/...</code>) for the main Home CTA.
        </p>

        <form action={saveSiteSettingsAction} className="mt-4 space-y-4">
          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Site Name
            <input
              type="text"
              name="site_name"
              defaultValue={settings.site_name}
              required
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Main WhatsApp Channel / Group URL
            <input
              type="url"
              name="main_whatsapp_url"
              defaultValue={settings.main_whatsapp_url ?? ''}
              placeholder="https://whatsapp.com/channel/..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Home Announcement Banner (optional)
            <input
              type="text"
              name="announcement_banner"
              defaultValue={settings.announcement_banner ?? ''}
              maxLength={240}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <SubmitButton
            pendingLabel="Saving…"
            className="min-h-[44px] rounded-xl bg-rose-800 px-5 text-sm font-semibold text-white hover:bg-rose-900"
          >
            Save Settings
          </SubmitButton>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Change My Password</h2>
        <p className="mt-1 text-xs text-slate-500">
          Updates the password for your currently signed-in admin account only. Requires your current password.
        </p>

        <form action={changePasswordAction} className="mt-4 max-w-md space-y-3">
          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Current Password
            <input
              type="password"
              name="current_password"
              required
              autoComplete="current-password"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            New Password (at least 8 characters)
            <input
              type="password"
              name="new_password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Confirm New Password
            <input
              type="password"
              name="confirm_password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <SubmitButton
            pendingLabel="Updating…"
            className="min-h-[44px] rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Update Password
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}
