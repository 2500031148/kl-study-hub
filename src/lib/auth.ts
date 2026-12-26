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
 * Returns null if unauthenticated, not in admin_users, or Supabase is not configured.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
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
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  return session;
}
