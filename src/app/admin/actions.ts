'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from '@/lib/supabase/public';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/constants';
import {
  changePasswordSchema,
  communityPostSchema,
  communitySchema,
  internshipSchema,
  siteSettingsSchema,
  studyResourceSchema,
  studySubjectSchema,
} from '@/lib/validation';

function refreshPaths(paths: string[]) {
  for (const p of paths) {
    revalidatePath(p);
  }
}

function refreshSite() {
  // Full layout refresh reserved for site-wide settings (navbar name / banner).
  revalidatePath('/', 'layout');
}

function redirectWithMessage(path: string, key: 'ok' | 'err', message: string): never {
  const sep = path.includes('?') ? '&' : '?';
  redirect(`${path}${sep}${key}=${encodeURIComponent(message)}`);
}

export async function loginAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirectWithMessage('/admin/login', 'err', 'Supabase env vars are not configured yet.');
  }

  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password) {
    redirectWithMessage('/admin/login', 'err', 'Email and password are required.');
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    redirectWithMessage('/admin/login', 'err', 'Invalid email or password.');
  }

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut();
    redirectWithMessage('/admin/login', 'err', 'This account is not authorized as an admin.');
  }

  redirect('/admin');
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}

export async function changePasswordAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.email) {
    redirectWithMessage('/admin', 'err', 'No email address associated with this admin account.');
  }

  const parsed = changePasswordSchema.safeParse({
    current_password: formData.get('current_password'),
    new_password: formData.get('new_password'),
    confirm_password: formData.get('confirm_password'),
  });

  if (!parsed.success) {
    redirectWithMessage('/admin', 'err', parsed.error.issues[0]?.message ?? 'Invalid password.');
  }

  const supabase = await createServerSupabaseClient();

  // Re-verify the current password before allowing a password change.
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: admin.email,
    password: parsed.data.current_password,
  });

  if (verifyError) {
    redirectWithMessage('/admin', 'err', 'Current password is incorrect.');
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.new_password,
  });

  if (updateError) {
    redirectWithMessage('/admin', 'err', updateError.message);
  }

  redirectWithMessage('/admin', 'ok', 'Password updated successfully.');
}

export async function changePasswordFromLoginAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirectWithMessage('/admin/login', 'err', 'Supabase env vars are not configured yet.');
  }

  const email = String(formData.get('email') ?? '').trim();
  if (!email) {
    redirectWithMessage('/admin/login', 'err', 'Admin email is required.');
  }

  const parsed = changePasswordSchema.safeParse({
    current_password: formData.get('current_password'),
    new_password: formData.get('new_password'),
    confirm_password: formData.get('confirm_password'),
  });

  if (!parsed.success) {
    redirectWithMessage('/admin/login', 'err', parsed.error.issues[0]?.message ?? 'Invalid password.');
  }

  const supabase = await createServerSupabaseClient();
  const { data, error: verifyError } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.current_password,
  });

  if (verifyError || !data.user) {
    redirectWithMessage('/admin/login', 'err', 'Invalid email or current password.');
  }

  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut();
    redirectWithMessage('/admin/login', 'err', 'This account is not authorized as an admin.');
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.new_password,
  });

  if (updateError) {
    await supabase.auth.signOut();
    redirectWithMessage('/admin/login', 'err', updateError.message);
  }

  await supabase.auth.signOut();
  redirectWithMessage('/admin/login', 'ok', 'Password updated. Sign in with your new password.');
}

export async function saveSiteSettingsAction(formData: FormData) {
  await requireAdmin();
  const parsed = siteSettingsSchema.safeParse({
    site_name: formData.get('site_name'),
    main_whatsapp_url: formData.get('main_whatsapp_url'),
    announcement_banner: formData.get('announcement_banner'),
  });

  if (!parsed.success) {
    redirectWithMessage('/admin', 'err', parsed.error.issues[0]?.message ?? 'Invalid settings.');
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('site_settings').upsert({
    id: 1,
    site_name: parsed.data.site_name,
    main_whatsapp_url: parsed.data.main_whatsapp_url,
    announcement_banner: parsed.data.announcement_banner,
  });

  if (error) {
    redirectWithMessage('/admin', 'err', error.message);
  }

  refreshSite();
  redirectWithMessage('/admin', 'ok', 'Site settings saved.');
}

export async function createSubjectAction(formData: FormData) {
  await requireAdmin();
  const parsed = studySubjectSchema.safeParse({
    name: formData.get('name'),
    code: formData.get('code'),
  });

  if (!parsed.success) {
    redirectWithMessage(
      '/admin/resources',
      'err',
      parsed.error.issues[0]?.message ?? 'Invalid subject.'
    );
  }

  const slug = slugify(parsed.data.name);
  if (!slug) {
    redirectWithMessage('/admin/resources', 'err', 'Subject name must contain letters or numbers.');
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('study_subjects').insert({
    name: parsed.data.name,
    code: parsed.data.code,
    slug,
  });

  if (error) {
    redirectWithMessage('/admin/resources', 'err', error.message);
  }

  refreshPaths(['/study-hub', '/admin/resources']);
  redirectWithMessage('/admin/resources', 'ok', 'Subject added.');
}

export async function createResourceAction(formData: FormData) {
  const admin = await requireAdmin();
  const branches = formData.getAll('branches').map(String);

  const parsed = studyResourceSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    branches,
    year: formData.get('year'),
    semester: formData.get('semester'),
    subject_id: formData.get('subject_id'),
    resource_type: formData.get('resource_type'),
    external_url: formData.get('external_url'),
    is_published: formData.get('is_published') === 'on',
  });

  if (!parsed.success) {
    redirectWithMessage(
      '/admin/resources',
      'err',
      parsed.error.issues[0]?.message ?? 'Invalid study resource.'
    );
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('study_resources').insert({
    ...parsed.data,
    created_by: admin.userId,
  });

  if (error) {
    redirectWithMessage('/admin/resources', 'err', error.message);
  }

  refreshPaths(['/', '/study-hub', '/admin', '/admin/resources']);
  redirectWithMessage('/admin/resources', 'ok', 'Study resource published.');
}

export async function toggleResourcePublishedAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const next = formData.get('next') === 'true';
  if (!id) redirectWithMessage('/admin/resources', 'err', 'Missing resource ID.');

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('study_resources')
    .update({ is_published: next })
    .eq('id', id);

  if (error) redirectWithMessage('/admin/resources', 'err', error.message);
  refreshPaths(['/', '/study-hub', '/admin', '/admin/resources']);
  redirectWithMessage('/admin/resources', 'ok', next ? 'Resource published.' : 'Resource hidden.');
}

export async function deleteResourceAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id) redirectWithMessage('/admin/resources', 'err', 'Missing resource ID.');

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('study_resources').delete().eq('id', id);
  if (error) redirectWithMessage('/admin/resources', 'err', error.message);

  refreshPaths(['/', '/study-hub', '/admin', '/admin/resources']);
  redirectWithMessage('/admin/resources', 'ok', 'Resource deleted.');
}

export async function createInternshipAction(formData: FormData) {
  const admin = await requireAdmin();
  const rawTags = String(formData.get('tags') ?? '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const eligibleYears = formData
    .getAll('eligible_years')
    .map((v) => Number(v))
    .filter((n) => n >= 1 && n <= 4);

  const parsed = internshipSchema.safeParse({
    company: formData.get('company'),
    role: formData.get('role'),
    description: formData.get('description'),
    work_mode: formData.get('work_mode'),
    location: formData.get('location'),
    stipend: formData.get('stipend'),
    duration: formData.get('duration'),
    tags: rawTags,
    eligible_years: eligibleYears,
    apply_url: formData.get('apply_url'),
    deadline: formData.get('deadline'),
    status: formData.get('status') ?? 'open',
    is_featured: formData.get('is_featured') === 'on',
    is_published: formData.get('is_published') === 'on',
    also_post_alert: formData.get('also_post_alert') === 'on',
  });

  if (!parsed.success) {
    redirectWithMessage(
      '/admin/internships',
      'err',
      parsed.error.issues[0]?.message ?? 'Invalid internship.'
    );
  }

  const { also_post_alert, ...internshipData } = parsed.data;
  const supabase = await createServerSupabaseClient();
  const { data: inserted, error } = await supabase
    .from('internships')
    .insert({ ...internshipData, created_by: admin.userId })
    .select('id, company, role, work_mode, stipend, deadline')
    .single();

  if (error || !inserted) {
    redirectWithMessage('/admin/internships', 'err', error?.message ?? 'Insert failed.');
  }

  if (also_post_alert && internshipData.is_published) {
    const { data: internshipsGroup } = await supabase
      .from('communities')
      .select('id')
      .eq('slug', 'internships')
      .maybeSingle();

    if (internshipsGroup) {
      await supabase.from('community_posts').insert({
        community_id: (internshipsGroup as { id: string }).id,
        internship_id: (inserted as { id: string }).id,
        title: `${internshipData.company} — ${internshipData.role}`,
        body: `New **${internshipData.work_mode}** internship posted${internshipData.stipend ? ` (${internshipData.stipend})` : ''}${internshipData.deadline ? ` · Deadline: ${internshipData.deadline}` : ''}.\n\nView details and apply using the linked card below.`,
        post_type: 'internship_alert',
        external_url: internshipData.apply_url,
        is_pinned: false,
        is_published: true,
        created_by: admin.userId,
      });
    }
  }

  refreshPaths([
    '/',
    '/internships',
    '/community',
    '/community/internships',
    '/admin',
    '/admin/internships',
    '/admin/community',
  ]);
  redirectWithMessage(
    '/admin/internships',
    'ok',
    also_post_alert ? 'Internship posted & alert added to Internships community.' : 'Internship posted.'
  );
}

export async function toggleInternshipStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const nextStatus = formData.get('status') === 'closed' ? 'closed' : 'open';
  if (!id) redirectWithMessage('/admin/internships', 'err', 'Missing internship ID.');

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('internships')
    .update({ status: nextStatus })
    .eq('id', id);

  if (error) redirectWithMessage('/admin/internships', 'err', error.message);
  refreshPaths(['/', '/internships', `/internships/${id}`, '/admin/internships']);
  redirectWithMessage('/admin/internships', 'ok', `Internship marked ${nextStatus}.`);
}

export async function markInternshipVerifiedAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id) redirectWithMessage('/admin/internships', 'err', 'Missing internship ID.');

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('internships')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) redirectWithMessage('/admin/internships', 'err', error.message);
  refreshPaths(['/', '/internships', `/internships/${id}`, '/admin/internships']);
  redirectWithMessage('/admin/internships', 'ok', 'Last verified date updated to today.');
}

export async function deleteInternshipAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id) redirectWithMessage('/admin/internships', 'err', 'Missing internship ID.');

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('internships').delete().eq('id', id);
  if (error) redirectWithMessage('/admin/internships', 'err', error.message);

  refreshPaths(['/', '/internships', '/community/internships', '/admin', '/admin/internships', '/admin/community']);
  revalidatePath('/internships/[id]', 'page');
  revalidatePath('/community/[slug]', 'page');
  redirectWithMessage('/admin/internships', 'ok', 'Internship deleted.');
}

export async function createCommunityAction(formData: FormData) {
  await requireAdmin();
  const rawName = String(formData.get('name') ?? '');
  const rawSlug = String(formData.get('slug') ?? '').trim() || slugify(rawName);

  const parsed = communitySchema.safeParse({
    name: rawName,
    slug: rawSlug,
    description: formData.get('description'),
    category: formData.get('category'),
    whatsapp_url: formData.get('whatsapp_url'),
    sort_order: formData.get('sort_order') ?? 10,
    is_featured: formData.get('is_featured') === 'on',
    is_published: formData.get('is_published') === 'on',
  });

  if (!parsed.success) {
    redirectWithMessage(
      '/admin/community',
      'err',
      parsed.error.issues[0]?.message ?? 'Invalid community group.'
    );
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('communities').insert(parsed.data);
  if (error) redirectWithMessage('/admin/community', 'err', error.message);

  refreshPaths(['/', '/community', `/community/${parsed.data.slug}`, '/admin', '/admin/community']);
  revalidatePath('/community/[slug]', 'page');
  redirectWithMessage('/admin/community', 'ok', 'Community group created.');
}

export async function toggleCommunityPublishedAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const next = formData.get('next') === 'true';
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('communities')
    .update({ is_published: next })
    .eq('id', id);
  if (error) redirectWithMessage('/admin/community', 'err', error.message);
  refreshPaths(['/', '/community', '/admin/community']);
  revalidatePath('/community/[slug]', 'page');
  redirectWithMessage('/admin/community', 'ok', next ? 'Group published.' : 'Group hidden.');
}

export async function createPostAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = communityPostSchema.safeParse({
    community_id: formData.get('community_id'),
    internship_id: formData.get('internship_id'),
    title: formData.get('title'),
    body: formData.get('body'),
    post_type: formData.get('post_type'),
    external_url: formData.get('external_url'),
    is_pinned: formData.get('is_pinned') === 'on',
    is_published: formData.get('is_published') === 'on',
  });

  if (!parsed.success) {
    redirectWithMessage(
      '/admin/community',
      'err',
      parsed.error.issues[0]?.message ?? 'Invalid post.'
    );
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('community_posts')
    .insert({ ...parsed.data, created_by: admin.userId });

  if (error) redirectWithMessage('/admin/community', 'err', error.message);
  refreshPaths(['/community', '/admin', '/admin/community']);
  revalidatePath('/community/[slug]', 'page');
  redirectWithMessage('/admin/community', 'ok', 'Post published.');
}

export async function togglePostPinnedAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const next = formData.get('next') === 'true';
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('community_posts')
    .update({ is_pinned: next })
    .eq('id', id);
  if (error) redirectWithMessage('/admin/community', 'err', error.message);
  refreshPaths(['/community', '/admin/community']);
  revalidatePath('/community/[slug]', 'page');
  redirectWithMessage('/admin/community', 'ok', next ? 'Post pinned.' : 'Post unpinned.');
}

export async function deletePostAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('community_posts').delete().eq('id', id);
  if (error) redirectWithMessage('/admin/community', 'err', error.message);
  refreshPaths(['/community', '/admin', '/admin/community']);
  revalidatePath('/community/[slug]', 'page');
  redirectWithMessage('/admin/community', 'ok', 'Post deleted.');
}
