import type { MetadataRoute } from 'next';
import { getCommunities, getInternships } from '@/lib/data';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://kl-study-hub-ssa1.vercel.app').replace(
  /\/$/,
  ''
);

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ communities }, { internships }] = await Promise.all([
    getCommunities(),
    getInternships(),
  ]);

  const now = new Date();

  const safeDate = (value: string): Date => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? now : parsed;
  };

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/study-hub`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/internships`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/community`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
  ];

  const communityRoutes: MetadataRoute.Sitemap = communities.map((c) => ({
    url: `${siteUrl}/community/${c.slug}`,
    lastModified: safeDate(c.created_at),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const internshipRoutes: MetadataRoute.Sitemap = internships.map((i) => ({
    url: `${siteUrl}/internships/${i.id}`,
    lastModified: safeDate(i.updated_at),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...communityRoutes, ...internshipRoutes];
}
