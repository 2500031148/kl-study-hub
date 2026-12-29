-- KL Study Hub v1 — Optional Starter Seed Data (idempotent)
-- Run AFTER 20261226000001_initial_schema.sql in Supabase SQL Editor.
-- Replace example Drive / WhatsApp URLs with your real links inside /admin.

insert into public.site_settings (id, site_name, main_whatsapp_url, announcement_banner)
values (
  1,
  'KL Study Hub',
  'https://whatsapp.com/channel/0029VaExampleKLStudyHub',
  'New: Internships group is live — updated weekly! Bookmark roles you like and track applications on this device.'
)
on conflict (id) do update
set main_whatsapp_url = coalesce(public.site_settings.main_whatsapp_url, excluded.main_whatsapp_url);

-- Seed starter communities (Internships featured first)
insert into public.communities (name, slug, description, category, whatsapp_url, sort_order, is_featured, is_published)
values
  (
    'Internships',
    'internships',
    'Daily verified software, data, AI, and core B.Tech internships with direct apply links and tips.',
    'career',
    'https://whatsapp.com/channel/0029VaExampleKLInternships',
    1,
    true,
    true
  ),
  (
    'DSA & Placements',
    'dsa-placements',
    'Curated DSA sheets, interview prep roadmaps, and placement experiences for KL University students.',
    'career',
    'https://chat.whatsapp.com/ExampleKLDSAGroupLink',
    2,
    true,
    true
  ),
  (
    'Web Development',
    'web-development',
    'Frontend, full-stack, Next.js, and project-building guides shared by seniors and admins.',
    'tech',
    'https://chat.whatsapp.com/ExampleKLWebDevGroup',
    3,
    false,
    true
  )
on conflict (slug) do nothing;

-- Seed B.Tech subjects (including shared 1st-year subjects)
insert into public.study_subjects (name, code, slug)
values
  ('Computational Thinking for Structured Design', '22SC1101', 'computational-thinking-for-structured-design'),
  ('Mathematics for Engineers', '22MT1001', 'mathematics-for-engineers'),
  ('Data Structures', '22CS1202', 'data-structures'),
  ('Operating Systems', '22CS2205', 'operating-systems'),
  ('Database Management Systems', '22CS2104', 'database-management-systems'),
  ('Artificial Intelligence & Machine Learning', '22AI2101', 'artificial-intelligence-machine-learning'),
  ('Digital System Design', '22EC2102', 'digital-system-design')
on conflict (slug) do nothing;

-- Seed sample study resources (replace URLs with "Anyone with the link" Drive PDFs)
insert into public.study_resources (title, description, branches, year, semester, subject_id, resource_type, external_url, is_published)
select
  r.title, r.description, r.branches, r.year, r.semester, s.id, r.resource_type, r.external_url, true
from (
  values
    (
      'CTSD Complete Unit 1-4 Notes (Shared 1st Year)',
      'Handwritten notes and solved C programming problems covering all 4 units.',
      array['all']::text[], 1::smallint, 1::smallint,
      'computational-thinking-for-structured-design', 'notes',
      'https://drive.google.com/file/d/example-ctsd-notes/view'
    ),
    (
      'MFE Semester End PYQs (2023-2025)',
      'Previous question papers with important theorem checklist.',
      array['all']::text[], 1::smallint, 2::smallint,
      'mathematics-for-engineers', 'pyq',
      'https://drive.google.com/file/d/example-mfe-pyqs/view'
    ),
    (
      'Data Structures Lab Manual & Viva Questions',
      'Linked lists, trees, graphs, and sorting implementations.',
      array['cse', 'csit', 'aids']::text[], 1::smallint, 2::smallint,
      'data-structures', 'lab',
      'https://drive.google.com/file/d/example-ds-lab/view'
    ),
    (
      'Operating Systems Unit 3 Important Questions',
      'Deadlocks, scheduling algorithms, and paging problems.',
      array['cse', 'csit']::text[], 2::smallint, 4::smallint,
      'operating-systems', 'notes',
      'https://drive.google.com/file/d/example-os-unit3/view'
    ),
    (
      'DBMS SQL & Normalization Quick Revision Sheet',
      'Joins, indexing, BCNF, and transaction isolation levels.',
      array['cse', 'csit', 'aids']::text[], 2::smallint, 3::smallint,
      'database-management-systems', 'notes',
      'https://drive.google.com/file/d/example-dbms-sheet/view'
    ),
    (
      'AI & ML Roadmap for 2nd & 3rd Year B.Tech',
      'Step-by-step Python, numpy, sklearn, and mini-project plan.',
      array['aids', 'cse']::text[], 2::smallint, 3::smallint,
      'artificial-intelligence-machine-learning', 'roadmap',
      'https://drive.google.com/file/d/example-aiml-roadmap/view'
    ),
    (
      'Digital System Design Syllabus & Lab Record Template',
      'Combinational and sequential circuit lab overview.',
      array['ece', 'eee']::text[], 2::smallint, 3::smallint,
      'digital-system-design', 'syllabus',
      'https://drive.google.com/file/d/example-dsd-syllabus/view'
    )
) as r (title, description, branches, year, semester, subject_slug, resource_type, external_url)
join public.study_subjects s on s.slug = r.subject_slug
on conflict (title, external_url) do nothing;

-- Seed sample internships (one open future, one open past-deadline for testing, one closed)
insert into public.internships (
  company, role, description, work_mode, location, stipend, duration,
  tags, eligible_years, apply_url, deadline, status, is_featured, is_published
)
values
  (
    'Razorpay (Sample Listing)',
    'Frontend Engineering Intern',
    '### Highlights\n- Work on React / TypeScript checkout experiences\n- Strong fundamentals in HTML, CSS, and JavaScript\n\n### Who should apply\nPre-final and final year B.Tech students with 2+ deployed web projects.\n\n*Replace this sample listing from `/admin/internships`.*',
    'remote',
    'Remote (India)',
    '₹25,000 / month',
    '3 months',
    array['frontend', 'react', '2027-batch']::text[],
    array[3, 4]::smallint[],
    'https://razorpay.com/jobs/',
    (current_date + 20),
    'open',
    true,
    true
  ),
  (
    'Atlassian (Sample Listing)',
    'Software Development Intern',
    '### Role Overview\nBuild backend APIs and collaborative tools alongside senior mentors.\n\n- DSA proficiency in Java, C++, or Python\n- Basic SQL and REST API understanding',
    'hybrid',
    'Bengaluru',
    '₹60,000 / month',
    '2 months',
    array['backend', 'dsa', '2027-batch']::text[],
    array[3]::smallint[],
    'https://www.atlassian.com/company/careers/students',
    (current_date + 35),
    'open',
    true,
    true
  ),
  (
    'Expired Demo Corp (Sample)',
    'Data Analyst Intern',
    'Sample listing whose deadline has already passed in IST to verify expired CTA locking.',
    'remote',
    'Remote',
    '₹12,000 / month',
    '2 months',
    array['data', 'sql', '2026-batch']::text[],
    array[]::smallint[],
    'https://example.com/expired-internship',
    (current_date - 2),
    'open',
    false,
    true
  );

-- Seed starter community posts
insert into public.community_posts (community_id, title, body, post_type, is_pinned, is_published)
select
  c.id,
  'Welcome to the KL Study Hub Internships Feed',
  'We post verified B.Tech internships here daily.\n\n- Filter by **Open**, **Remote**, **Year**, or **Tag** on the [Internships](/internships) page.\n- Tap **Save** or **Mark Applied** to track roles on your phone with zero login.\n- Follow the WhatsApp Channel above for instant daily alerts.',
  'announcement',
  true,
  true
from public.communities c
where c.slug = 'internships'
and not exists (
  select 1 from public.community_posts p
  where p.community_id = c.id and p.title = 'Welcome to the KL Study Hub Internships Feed'
);

insert into public.community_posts (community_id, title, body, post_type, is_pinned, is_published)
select
  c.id,
  '90-Day Placement DSA Roadmap for B.Tech',
  'Start with consistency over volume:\n\n1. **Days 1–30:** Arrays, Strings, Hashing, Two Pointers, Sliding Window\n2. **Days 31–60:** Linked Lists, Stacks, Queues, Trees, Binary Search\n3. **Days 61–90:** Graphs, DP basics, SQL queries, and mock interviews',
  'roadmap',
  true,
  true
from public.communities c
where c.slug = 'dsa-placements'
and not exists (
  select 1 from public.community_posts p
  where p.community_id = c.id and p.title = '90-Day Placement DSA Roadmap for B.Tech'
);
