import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function getSupabaseConfig(): { url: string; publishableKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey: string | null = null;

/**
 * Stateless public client using the Supabase publishable key.
 * No cookies are read, allowing Next.js ISR (`revalidate = 120`) to cache public pages.
 * Reuses the client instance per config key to avoid reallocating auth/realtime objects per query.
 */
export function createPublicSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config) return null;

  const configKey = `${config.url}|${config.publishableKey}`;
  if (cachedClient && cachedConfigKey === configKey) {
    return cachedClient;
  }

  cachedClient = createClient(config.url, config.publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  cachedConfigKey = configKey;
  return cachedClient;
}
