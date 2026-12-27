import type { Metadata } from 'next';
import Link from 'next/link';
import { loginAction } from '../actions';
import { isSupabaseConfigured } from '@/lib/supabase/public';
import { SubmitButton } from '@/components/SubmitButton';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string }>;
}) {
  const { err } = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <div className="mx-auto max-w-md space-y-5 py-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">Admin Console Login</h1>
        <p className="mt-1 text-sm text-slate-600">
          Students never need to log in. Only the two KL Study Hub admins sign in here.
        </p>

        {!configured ? (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Supabase is not configured yet. Set{' '}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in{' '}
            <code className="font-mono">.env.local</code>, then follow{' '}
            <code className="font-mono">docs/supabase-setup.md</code>.
          </div>
        ) : null}

        {err ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900">
            {err}
          </div>
        ) : null}

        <form action={loginAction} className="mt-5 space-y-4">
          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Admin Email
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-rose-700 focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-rose-700 focus:outline-none"
            />
          </label>

          <SubmitButton
            pendingLabel="Signing in…"
            disabled={!configured}
            className="min-h-[44px] w-full rounded-xl bg-rose-800 px-4 text-sm font-semibold text-white transition hover:bg-rose-900 disabled:bg-slate-300"
          >
            Sign in
          </SubmitButton>
        </form>
      </div>

      <p className="text-center text-xs text-slate-500">
        <Link href="/" className="hover:text-rose-800">
          ← Back to KL Study Hub
        </Link>
      </p>
    </div>
  );
}
