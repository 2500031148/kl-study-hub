import { cache } from 'react';
import { createPublicSupabaseClient } from './supabase/public';
import {
  DEMO_COMMUNITIES,
  DEMO_INTERNSHIPS,
  DEMO_POSTS,
  DEMO_RESOURCES,
  DEMO_SITE_SETTINGS,
  DEMO_SUBJECTS,
} from './demo-data';
import type {
  Community,
  CommunityPost,
  Internship,
  SiteSettings,
  StudyResource,
  StudySubject,
} from './types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface CatalogResult {
  resources: StudyResource[];
  subjects: StudySubject[];
  isDemoMode: boolean;
}

export const getSiteSettings = cache(
  async (): Promise<{ settings: SiteSettings; isDemoMode: boolean }> => {
  const client = createPublicSupabaseClient();
  if (!client) {
    return { settings: DEMO_SITE_SETTINGS, isDemoMode: true };
  }

  const { data, error } = await client
    .from('site_settings')
    .select('id, site_name, main_whatsapp_url, announcement_banner, updated_at')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load site settings: ${error.message}`);
  }

  return {
    settings: (data as SiteSettings | null) ?? DEMO_SITE_SETTINGS,
    isDemoMode: false,
  };
});

export const getStudyCatalog = cache(async (): Promise<CatalogResult> => {
  const client = createPublicSupabaseClient();
  if (!client) {
    return {
      resources: DEMO_RESOURCES,
      subjects: DEMO_SUBJECTS,
      isDemoMode: true,
    };
  }

  const [subjectsRes, resourcesRes] = await Promise.all([
    client
      .from('study_subjects')
      .select('id, name, code, slug, created_at')
      .order('name', { ascending: true }),
    client
      .from('study_resources')
      .select(
        'id, title, description, branches, year, semester, subject_id, resource_type, external_url, is_published, created_at, updated_at, subject:study_subjects(id, name, code, slug)'
      )
      .eq('is_published', true)
      .order('created_at', { ascending: false }),
  ]);

  if (subjectsRes.error) {
    throw new Error(`Failed to load subjects: ${subjectsRes.error.message}`);
  }
  if (resourcesRes.error) {
    throw new Error(`Failed to load study resources: ${resourcesRes.error.message}`);
  }

  const normalizedResources = ((resourcesRes.data ?? []) as Array<Record<string, unknown>>).map(
    (row) => {
      const subj = Array.isArray(row.subject) ? row.subject[0] : row.subject;
      return {
        ...row,
        subject: subj ?? null,
      } as StudyResource;
    }
  );

  return {
    subjects: (subjectsRes.data ?? []) as StudySubject[],
    resources: normalizedResources,
    isDemoMode: false,
  };
});

export const getCommunities = cache(
  async (): Promise<{ communities: Community[]; isDemoMode: boolean }> => {
  const client = createPublicSupabaseClient();
  if (!client) {
    return { communities: DEMO_COMMUNITIES, isDemoMode: true };
  }

  const { data, error } = await client
    .from('communities')
    .select('id, name, slug, description, category, whatsapp_url, sort_order, is_featured, is_published, created_at')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) {
    throw new Error(`Failed to load communities: ${error.message}`);
  }

  return { communities: (data ?? []) as Community[], isDemoMode: false };
});

export interface UrgentNotice {
  id: string;
  title: string;
  post_type: CommunityPost['post_type'];
  external_url: string | null;
  created_at: string;
  community: { name: string; slug: string };
}

export const getUrgentNotices = cache(async (limit = 3): Promise<UrgentNotice[]> => {
  const client = createPublicSupabaseClient();
  if (!client) {
    return DEMO_POSTS.filter((p) => p.is_pinned && p.is_published)
      .slice(0, limit)
      .map((p) => {
        const com = DEMO_COMMUNITIES.find((c) => c.id === p.community_id);
        return {
          id: p.id,
          title: p.title,
          post_type: p.post_type,
          external_url: p.external_url,
          created_at: p.created_at,
          community: { name: com?.name ?? 'Community', slug: com?.slug ?? 'internships' },
        };
      });
  }

  const { data, error } = await client
    .from('community_posts')
    .select(
      'id, title, post_type, external_url, created_at, community:communities!inner(name, slug, is_published)'
    )
    .eq('is_pinned', true)
    .eq('is_published', true)
    .eq('communities.is_published', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    return [];
  }

  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => {
    const com = Array.isArray(row.community) ? row.community[0] : row.community;
    const c = (com ?? { name: 'Community', slug: 'internships' }) as {
      name: string;
      slug: string;
    };
    return {
      id: String(row.id),
      title: String(row.title),
      post_type: row.post_type as CommunityPost['post_type'],
      external_url: (row.external_url as string | null) ?? null,
      created_at: String(row.created_at),
      community: { name: c.name, slug: c.slug },
    };
  });
});

export const getCommunityWithPosts = cache(
  async (
    slug: string
  ): Promise<{
    community: Community | null;
    posts: CommunityPost[];
    isDemoMode: boolean;
  }> => {
  const client = createPublicSupabaseClient();
  if (!client) {
    const community = DEMO_COMMUNITIES.find((c) => c.slug === slug && c.is_published) ?? null;
    if (!community) return { community: null, posts: [], isDemoMode: true };
    const posts = DEMO_POSTS.filter((p) => p.community_id === community.id && p.is_published).sort(
      (a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.created_at.localeCompare(a.created_at)
    );
    return { community, posts, isDemoMode: true };
  }

  const { data: community, error: comError } = await client
    .from('communities')
    .select('id, name, slug, description, category, whatsapp_url, sort_order, is_featured, is_published, created_at')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (comError) {
    throw new Error(`Failed to load community: ${comError.message}`);
  }
  if (!community) {
    return { community: null, posts: [], isDemoMode: false };
  }

  const { data: posts, error: postsError } = await client
    .from('community_posts')
    .select(
      'id, community_id, internship_id, title, body, post_type, external_url, is_pinned, is_published, created_at, updated_at, internship:internships(id, company, role, work_mode, stipend, deadline, status)'
    )
    .eq('community_id', community.id)
    .eq('is_published', true)
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false });

  if (postsError) {
    throw new Error(`Failed to load community posts: ${postsError.message}`);
  }

  const normalizedPosts = ((posts ?? []) as Array<Record<string, unknown>>).map((row) => {
    const intern = Array.isArray(row.internship) ? row.internship[0] : row.internship;
    return {
      ...row,
      internship: intern ?? null,
    } as CommunityPost;
  });

  return {
    community: community as Community,
    posts: normalizedPosts,
    isDemoMode: false,
  };
});

export const getInternships = cache(
  async (): Promise<{ internships: Internship[]; isDemoMode: boolean }> => {
  const client = createPublicSupabaseClient();
  if (!client) {
    return { internships: DEMO_INTERNSHIPS, isDemoMode: true };
  }

  const { data, error } = await client
    .from('internships')
    .select(
      'id, company, role, description, work_mode, location, stipend, duration, tags, eligible_years, apply_url, deadline, status, is_featured, is_published, created_at, updated_at'
    )
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to load internships: ${error.message}`);
  }

  return { internships: (data ?? []) as Internship[], isDemoMode: false };
});

export const getInternshipById = cache(
  async (id: string): Promise<{ internship: Internship | null; isDemoMode: boolean }> => {
    const client = createPublicSupabaseClient();
    if (!client) {
      return {
        internship: DEMO_INTERNSHIPS.find((item) => item.id === id && item.is_published) ?? null,
        isDemoMode: true,
      };
    }

    if (!UUID_REGEX.test(id)) {
      return { internship: null, isDemoMode: false };
    }

    const { data, error } = await client
      .from('internships')
      .select(
        'id, company, role, description, work_mode, location, stipend, duration, tags, eligible_years, apply_url, deadline, status, is_featured, is_published, created_at, updated_at'
      )
      .eq('id', id)
      .eq('is_published', true)
      .maybeSingle();

    if (error) {
      return { internship: null, isDemoMode: false };
    }

    return { internship: (data as Internship | null) ?? null, isDemoMode: false };
  }
);
