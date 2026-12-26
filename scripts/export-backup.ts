import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

/**
 * Exports all public tables to a timestamped JSON snapshot in ./backups/
 * AND performs read activity that helps keep Supabase Free Tier from pausing.
 *
 * Uses the publishable key (public published rows only by default).
 * Optionally pass ADMIN_EMAIL + ADMIN_PASSWORD to include unpublished drafts too.
 */
async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!supabaseUrl || !publishableKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const { error } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword,
    });
    if (error) {
      console.error(`Admin sign-in failed (aborting backup): ${error.message}`);
      process.exit(1);
    }
  }

  const tables = [
    'site_settings',
    'study_subjects',
    'study_resources',
    'communities',
    'internships',
    'community_posts',
  ] as const;

  const snapshot: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    tables: {},
  };

  const outTables = snapshot.tables as Record<string, unknown[]>;

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*');
    if (error) {
      console.error(`Failed exporting ${table}: ${error.message}`);
      process.exit(1);
    }
    outTables[table] = data ?? [];
    console.log(`  ${table}: ${outTables[table].length} row(s)`);
  }

  if (adminEmail && adminPassword) {
    await supabase.auth.signOut();
  }

  const backupDir = path.resolve('backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outFile = path.join(backupDir, `kl-study-hub-backup-${stamp}.json`);
  fs.writeFileSync(outFile, JSON.stringify(snapshot, null, 2), 'utf8');
  console.log(`\nBackup saved to ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
