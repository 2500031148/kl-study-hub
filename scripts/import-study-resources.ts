import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { parseAndValidateResourceRows } from '../src/lib/import';

/**
 * Local CLI bulk import script for Study Hub CSV catalogs.
 * Authenticates as an admin via email/password using the publishable key —
 * NO service_role / secret key is ever required or stored.
 *
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='...' npm run import:resources -- ./materials.csv
 */
async function main() {
  const csvArg = process.argv[2];
  if (!csvArg) {
    console.error('Usage: npm run import:resources -- <path-to-csv>');
    process.exit(1);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!supabaseUrl || !publishableKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    process.exit(1);
  }
  if (!adminEmail || !adminPassword) {
    console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables');
    process.exit(1);
  }

  const resolved = path.resolve(csvArg);
  const csvText = fs.readFileSync(resolved, 'utf8');
  const parsed = parseAndValidateResourceRows(csvText);

  if (parsed.errors.length > 0) {
    console.log(`Found ${parsed.errors.length} invalid row(s):`);
    for (const err of parsed.errors) {
      console.log(`  Line ${err.line}: ${err.reason}`);
    }
  }

  if (parsed.valid.length === 0) {
    console.log('No valid rows to import.');
    process.exit(parsed.errors.length > 0 ? 1 : 0);
  }

  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });

  if (authError || !authData.user) {
    console.error(`Admin sign-in failed: ${authError?.message ?? 'Unknown error'}`);
    process.exit(1);
  }

  // Upsert unique subjects
  const subjectMap = new Map<string, { name: string; code: string | null; slug: string }>();
  for (const row of parsed.valid) {
    if (!subjectMap.has(row.subjectSlug)) {
      subjectMap.set(row.subjectSlug, {
        name: row.subjectName,
        code: row.subjectCode,
        slug: row.subjectSlug,
      });
    }
  }

  const subjectRecords = Array.from(subjectMap.values());
  const { error: subjUpsertErr } = await supabase
    .from('study_subjects')
    .upsert(subjectRecords, { onConflict: 'slug', ignoreDuplicates: true });

  if (subjUpsertErr) {
    console.error(`Subject upsert failed: ${subjUpsertErr.message}`);
    process.exit(1);
  }

  const { data: allSubjects, error: subjFetchErr } = await supabase
    .from('study_subjects')
    .select('id, slug');

  if (subjFetchErr || !allSubjects) {
    console.error(`Subject lookup failed: ${subjFetchErr?.message ?? 'Unknown error'}`);
    process.exit(1);
  }

  const slugToId = new Map<string, string>();
  for (const subj of allSubjects as Array<{ id: string; slug: string }>) {
    slugToId.set(subj.slug, subj.id);
  }

  let inserted = 0;
  let skippedExisting = 0;
  let failed = 0;

  for (const row of parsed.valid) {
    const subjectId = slugToId.get(row.subjectSlug);
    if (!subjectId) {
      failed += 1;
      console.error(`  Line ${row.line}: subject slug "${row.subjectSlug}" missing after upsert`);
      continue;
    }

    const { error: insertErr } = await supabase.from('study_resources').insert({
      title: row.title,
      description: row.description,
      branches: row.branches,
      year: row.year,
      semester: row.semester,
      subject_id: subjectId,
      resource_type: row.resourceType,
      external_url: row.externalUrl,
      is_published: true,
      created_by: authData.user.id,
    });

    if (insertErr) {
      if (insertErr.code === '23505') {
        skippedExisting += 1;
      } else {
        failed += 1;
        console.error(`  Line ${row.line}: ${insertErr.message}`);
      }
    } else {
      inserted += 1;
    }
  }

  await supabase.auth.signOut();

  console.log('\nImport summary:');
  console.log(`  Inserted:           ${inserted}`);
  console.log(`  Skipped (CSV dup):  ${parsed.duplicatesSkipped}`);
  console.log(`  Skipped (DB dup):   ${skippedExisting}`);
  console.log(`  Invalid CSV rows:   ${parsed.errors.length}`);
  console.log(`  Insert failures:    ${failed}`);

  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
