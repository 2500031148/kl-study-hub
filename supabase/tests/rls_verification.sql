-- KL Study Hub — RLS & Constraint Verification Script
-- Run inside Supabase SQL Editor (or local psql) AFTER applying initial_schema.sql.
-- Everything executes inside a transaction that ROLLS BACK so no test rows persist.

begin;

-- Setup temporary fixtures as superuser/owner
insert into public.communities (id, name, slug, description, is_published)
values ('00000000-0000-4000-8000-000000000001', 'Hidden Test Group', 'hidden-test-group', 'Unpublished', false);

insert into public.community_posts (id, community_id, title, body, post_type, is_published)
values ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'Should Not Leak', 'Secret draft body', 'announcement', true);

insert into public.study_subjects (id, name, slug)
values ('00000000-0000-4000-8000-000000000003', 'RLS Test Subject', 'rls-test-subject');

-- Test 1: Public anon role MUST NOT read posts inside an unpublished community
set local role anon;
do $$
declare
  leaked_count integer;
begin
  select count(*) into leaked_count
  from public.community_posts
  where id = '00000000-0000-4000-8000-000000000002';

  if leaked_count <> 0 then
    raise exception 'FAIL: Published post inside unpublished community leaked to anon (% rows)', leaked_count;
  end if;
  raise notice 'PASS: Test 1 — posts in hidden communities do not leak to anon';
end $$;

-- Test 2: Public anon role MUST NOT insert into study_resources
do $$
begin
  begin
    insert into public.study_resources (title, branches, year, semester, subject_id, resource_type, external_url)
    values ('Evil', array['cse'], 1, 1, '00000000-0000-4000-8000-000000000003', 'notes', 'https://example.com/evil');
    raise exception 'FAIL: anon was allowed to insert into study_resources';
  exception when insufficient_privilege then
    raise notice 'PASS: Test 2 — anon blocked from inserting into study_resources';
  end;
end $$;

reset role;

-- Test 3: Invalid branch typo rejected by CHECK constraint
do $$
begin
  begin
    insert into public.study_resources (title, branches, year, semester, subject_id, resource_type, external_url)
    values ('Bad Branch', array['cs&it'], 1, 1, '00000000-0000-4000-8000-000000000003', 'notes', 'https://example.com/b');
    raise exception 'FAIL: invalid branch code cs&it was accepted';
  exception when check_violation then
    raise notice 'PASS: Test 3 — invalid branch code rejected';
  end;
end $$;

-- Test 4: Year 1 + Semester 7 mismatch rejected by CHECK constraint
do $$
begin
  begin
    insert into public.study_resources (title, branches, year, semester, subject_id, resource_type, external_url)
    values ('Bad Sem', array['cse'], 1, 7, '00000000-0000-4000-8000-000000000003', 'notes', 'https://example.com/s');
    raise exception 'FAIL: mismatched year=1 semester=7 was accepted';
  exception when check_violation then
    raise notice 'PASS: Test 4 — mismatched year/semester rejected';
  end;
end $$;

-- Test 5: Duplicate (title, external_url) rejected by UNIQUE constraint
do $$
begin
  insert into public.study_resources (title, branches, year, semester, subject_id, resource_type, external_url)
  values ('Dup Note', array['cse'], 1, 1, '00000000-0000-4000-8000-000000000003', 'notes', 'https://example.com/dup');
  begin
    insert into public.study_resources (title, branches, year, semester, subject_id, resource_type, external_url)
    values ('Dup Note', array['cse'], 1, 1, '00000000-0000-4000-8000-000000000003', 'notes', 'https://example.com/dup');
    raise exception 'FAIL: duplicate (title, external_url) was accepted';
  exception when unique_violation then
    raise notice 'PASS: Test 5 — duplicate (title, external_url) rejected';
  end;
end $$;

-- Test 6: Unsafe http:// URL rejected by CHECK constraint
do $$
begin
  begin
    insert into public.study_resources (title, branches, year, semester, subject_id, resource_type, external_url)
    values ('Insecure', array['cse'], 1, 1, '00000000-0000-4000-8000-000000000003', 'notes', 'http://example.com/insecure');
    raise exception 'FAIL: http:// URL was accepted';
  exception when check_violation then
    raise notice 'PASS: Test 6 — http:// URL rejected';
  end;
end $$;

rollback;
