import { cache } from 'react';
import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from './supabase/public';
import { createServerSupabaseClient } from './supabase/server';

export interface AdminSession {
  userId: string;
  email: string | null;
  displayName: string;
}

/**
 * Verifies current request has a valid Supabase Auth session AND exists in `public.admin_users`.
 * Memoized per request with React `cache()` so AdminLayout + child page share a single lookup
 * instead of doubling auth/database round-trips on every admin click.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createServerSupabaseClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return null;

  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id, display_name')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (adminError || !adminRow) return null;

  return {
    userId: userData.user.id,
    email: userData.user.email ?? null,
    displayName: (adminRow as { display_name: string }).display_name,
  };
});

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  return session;
}
