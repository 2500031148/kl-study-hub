import type {
  BranchCode,
  CommunityCategory,
  PostType,
  ResourceType,
  WorkMode,
} from './constants';

export interface SiteSettings {
  id: number;
  site_name: string;
  main_whatsapp_url: string | null;
  announcement_banner: string | null;
  updated_at: string;
}

export interface StudySubject {
  id: string;
  name: string;
  code: string | null;
  slug: string;
  created_at: string;
}

export interface StudyResource {
  id: string;
  title: string;
  description: string | null;
  branches: BranchCode[];
  year: number;
  semester: number;
  subject_id: string;
  subject?: Pick<StudySubject, 'id' | 'name' | 'code' | 'slug'> | null;
  resource_type: ResourceType;
  external_url: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: CommunityCategory;
  whatsapp_url: string | null;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
}

export interface Internship {
  id: string;
  company: string;
  role: string;
  description: string;
  work_mode: WorkMode;
  location: string | null;
  stipend: string | null;
  duration: string | null;
  tags: string[];
  eligible_years: number[];
  apply_url: string;
  deadline: string | null;
  status: 'open' | 'closed';
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CommunityPost {
  id: string;
  community_id: string;
  internship_id: string | null;
  internship?: Pick<Internship, 'id' | 'company' | 'role' | 'work_mode' | 'stipend' | 'deadline' | 'status'> | null;
  title: string;
  body: string;
  post_type: PostType;
  external_url: string | null;
  is_pinned: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
