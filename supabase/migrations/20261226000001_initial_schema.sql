-- KL Study Hub v1 — Initial Schema, Explicit Grants, Constraints & RLS
-- Target: Supabase PostgreSQL (current Data API explicit-grant behavior)

create extension if not exists pgcrypto;

-- 1. Non-exposed private schema for SECURITY DEFINER helpers
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- 2. Admin allowlist (provisioned manually via Supabase Dashboard + SQL Editor)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) > 0),
  created_at timestamptz not null default now()
);

-- Helper: true iff current JWT user is listed in public.admin_users.
-- Kept in non-exposed `private` schema so anon callers cannot invoke it directly.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.admin_users au
      where au.user_id = (select auth.uid())
    );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- 3. Single-row site settings (main WhatsApp Channel CTA + optional Home banner)
create table if not exists public.site_settings (
  id smallint primary key check (id = 1),
  site_name text not null default 'KL Study Hub' check (char_length(trim(site_name)) > 0),
  main_whatsapp_url text check (
    main_whatsapp_url is null
    or main_whatsapp_url ~* '^https://(chat\.whatsapp\.com/|whatsapp\.com/channel/)'
  ),
  announcement_banner text,
  updated_at timestamptz not null default now()
);

-- 4. Normalized B.Tech subjects catalog (prevents filter-splitting typos)
create table if not exists public.study_subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) > 0),
  code text,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);

-- 5. Curated B.Tech Study Hub resources
-- URL-safe branch codes: all, cse, csit, aids, ece, eee, me, ce, bt
-- Year: 0 = All Years, 1..4 = B.Tech year
-- Semester: 0 = All Semesters, 1..8 = Odd/Even semester
create table if not exists public.study_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  description text,
  branches text[] not null default array['all']::text[],
  year smallint not null default 0 check (year between 0 and 4),
  semester smallint not null default 0 check (semester between 0 and 8),
  subject_id uuid not null references public.study_subjects (id) on delete restrict,
  resource_type text not null check (
    resource_type in ('notes', 'pyq', 'lab', 'syllabus', 'roadmap')
  ),
  external_url text not null check (external_url ~* '^https://'),
  is_published boolean not null default true,
  created_by uuid references public.admin_users (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint study_resources_branches_valid check (
    cardinality(branches) > 0
    and branches <@ array['all', 'cse', 'csit', 'aids', 'ece', 'eee', 'me', 'ce', 'bt']::text[]
  ),
  constraint study_resources_year_semester_match check (
    (year = 0 and semester = 0)
    or (year = 0 and semester between 1 and 8)
    or (year between 1 and 4 and (semester = 0 or semester in (year * 2 - 1, year * 2)))
  ),
  constraint study_resources_title_url_unique unique (title, external_url)
);

-- 6. Curated Community topic groups (with WhatsApp Channel/Group invite links)
create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null check (char_length(trim(description)) > 0),
  category text not null default 'general' check (
    category in ('career', 'academics', 'tech', 'general')
  ),
  whatsapp_url text check (
    whatsapp_url is null
    or whatsapp_url ~* '^https://(chat\.whatsapp\.com/|whatsapp\.com/channel/)'
  ),
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Curated Internships board (external apply links; deadlines evaluated in IST)
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  company text not null check (char_length(trim(company)) > 0),
  role text not null check (char_length(trim(role)) > 0),
  description text not null check (char_length(trim(description)) > 0),
  work_mode text not null check (work_mode in ('remote', 'onsite', 'hybrid')),
  location text,
  stipend text,
  duration text,
  tags text[] not null default array[]::text[],
  eligible_years smallint[] not null default array[]::smallint[],
  apply_url text not null check (apply_url ~* '^https://'),
  deadline date,
  status text not null default 'open' check (status in ('open', 'closed')),
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_by uuid references public.admin_users (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint internships_eligible_years_valid check (
    eligible_years <@ array[1, 2, 3, 4]::smallint[]
  )
);

-- 8. Curated Community posts (optionally linked to an internship)
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  internship_id uuid references public.internships (id) on delete set null,
  title text not null check (char_length(trim(title)) > 0),
  body text not null check (char_length(trim(body)) > 0),
  post_type text not null check (
    post_type in ('announcement', 'resource', 'roadmap', 'internship_alert')
  ),
  external_url text check (external_url is null or external_url ~* '^https://'),
  is_pinned boolean not null default false,
  is_published boolean not null default true,
  created_by uuid references public.admin_users (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Updated-at triggers
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_study_resources_updated_at on public.study_resources;
create trigger trg_study_resources_updated_at
  before update on public.study_resources
  for each row execute function public.set_updated_at();

drop trigger if exists trg_internships_updated_at on public.internships;
create trigger trg_internships_updated_at
  before update on public.internships
  for each row execute function public.set_updated_at();

drop trigger if exists trg_community_posts_updated_at on public.community_posts;
create trigger trg_community_posts_updated_at
  before update on public.community_posts
  for each row execute function public.set_updated_at();

-- 10. Indexes
create index if not exists idx_study_resources_branches_gin
  on public.study_resources using gin (branches);
create index if not exists idx_study_resources_pub_year_sem
  on public.study_resources (is_published, year, semester);
create index if not exists idx_study_resources_subject
  on public.study_resources (subject_id);
create index if not exists idx_study_resources_type
  on public.study_resources (resource_type);

create index if not exists idx_internships_pub_status_deadline
  on public.internships (is_published, status, deadline asc nulls last);
create index if not exists idx_internships_tags_gin
  on public.internships using gin (tags);
create index if not exists idx_internships_years_gin
  on public.internships using gin (eligible_years);

create index if not exists idx_community_posts_feed
  on public.community_posts (community_id, is_published, is_pinned desc, created_at desc);

-- 11. Explicit Data API Grants (required on current Supabase; RLS still governs rows)
grant usage on schema public to anon, authenticated;

grant select on public.site_settings to anon, authenticated;
grant select on public.study_subjects to anon, authenticated;
grant select on public.study_resources to anon, authenticated;
grant select on public.communities to anon, authenticated;
grant select on public.internships to anon, authenticated;
grant select on public.community_posts to anon, authenticated;
grant select on public.admin_users to authenticated;

grant insert, update, delete on public.site_settings to authenticated;
grant insert, update, delete on public.study_subjects to authenticated;
grant insert, update, delete on public.study_resources to authenticated;
grant insert, update, delete on public.communities to authenticated;
grant insert, update, delete on public.internships to authenticated;
grant insert, update, delete on public.community_posts to authenticated;

-- Ensure anon has zero write privileges even if defaults change
revoke insert, update, delete on public.admin_users from anon, authenticated;
revoke insert, update, delete on public.site_settings from anon;
revoke insert, update, delete on public.study_subjects from anon;
revoke insert, update, delete on public.study_resources from anon;
revoke insert, update, delete on public.communities from anon;
revoke insert, update, delete on public.internships from anon;
revoke insert, update, delete on public.community_posts from anon;

-- 12. Enable RLS on every table
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.study_subjects enable row level security;
alter table public.study_resources enable row level security;
alter table public.communities enable row level security;
alter table public.internships enable row level security;
alter table public.community_posts enable row level security;

-- 13. RLS Policies (TO anon / TO authenticated — never deprecated auth.role())

-- admin_users
create policy "admin_users_select_self_or_admin"
  on public.admin_users for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_admin());

-- site_settings
create policy "site_settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "site_settings_admin_insert"
  on public.site_settings for insert
  to authenticated
  with check (private.is_admin());

create policy "site_settings_admin_update"
  on public.site_settings for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "site_settings_admin_delete"
  on public.site_settings for delete
  to authenticated
  using (private.is_admin());

-- study_subjects
create policy "study_subjects_public_read"
  on public.study_subjects for select
  to anon, authenticated
  using (true);

create policy "study_subjects_admin_insert"
  on public.study_subjects for insert
  to authenticated
  with check (private.is_admin());

create policy "study_subjects_admin_update"
  on public.study_subjects for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "study_subjects_admin_delete"
  on public.study_subjects for delete
  to authenticated
  using (private.is_admin());

-- study_resources
create policy "study_resources_public_read_published"
  on public.study_resources for select
  to anon, authenticated
  using (is_published = true);

create policy "study_resources_admin_read_all"
  on public.study_resources for select
  to authenticated
  using (private.is_admin());

create policy "study_resources_admin_insert"
  on public.study_resources for insert
  to authenticated
  with check (private.is_admin());

create policy "study_resources_admin_update"
  on public.study_resources for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "study_resources_admin_delete"
  on public.study_resources for delete
  to authenticated
  using (private.is_admin());

-- communities
create policy "communities_public_read_published"
  on public.communities for select
  to anon, authenticated
  using (is_published = true);

create policy "communities_admin_read_all"
  on public.communities for select
  to authenticated
  using (private.is_admin());

create policy "communities_admin_insert"
  on public.communities for insert
  to authenticated
  with check (private.is_admin());

create policy "communities_admin_update"
  on public.communities for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "communities_admin_delete"
  on public.communities for delete
  to authenticated
  using (private.is_admin());

-- internships
create policy "internships_public_read_published"
  on public.internships for select
  to anon, authenticated
  using (is_published = true);

create policy "internships_admin_read_all"
  on public.internships for select
  to authenticated
  using (private.is_admin());

create policy "internships_admin_insert"
  on public.internships for insert
  to authenticated
  with check (private.is_admin());

create policy "internships_admin_update"
  on public.internships for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "internships_admin_delete"
  on public.internships for delete
  to authenticated
  using (private.is_admin());

-- community_posts (MUST also verify parent community is published for public reads)
create policy "community_posts_public_read_published_in_published_community"
  on public.community_posts for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1
      from public.communities c
      where c.id = community_posts.community_id
        and c.is_published = true
    )
  );

create policy "community_posts_admin_read_all"
  on public.community_posts for select
  to authenticated
  using (private.is_admin());

create policy "community_posts_admin_insert"
  on public.community_posts for insert
  to authenticated
  with check (private.is_admin());

create policy "community_posts_admin_update"
  on public.community_posts for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "community_posts_admin_delete"
  on public.community_posts for delete
  to authenticated
  using (private.is_admin());

-- Default site settings row
insert into public.site_settings (id, site_name, announcement_banner)
values (
  1,
  'KL Study Hub',
  'Welcome B.Tech students! Browse curated notes, community roadmaps, and weekly internships — no login required.'
)
on conflict (id) do nothing;
