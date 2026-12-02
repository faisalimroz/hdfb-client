import type { MetadataRoute } from 'next';
import { fetchPublicApi } from '@/lib/api';
import { SITE_URL, SUPPORTED_LOCALES } from '@/lib/i18n';
import { Career, Category, ProjectInitiative, Story } from '@/types/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    '',
    '/our-initiative',
    '/stories',
    '/focus-areas',
    '/get-involved',
    '/donate',
    '/privacy-policy',
    '/terms-and-conditions',
  ];

  const [projects, stories, categories, careers] = await Promise.all([
    fetchPublicApi<ProjectInitiative[]>('/projects', []),
    fetchPublicApi<Story[]>('/stories?limit=50', []),
    fetchPublicApi<Category[]>('/categories', []),
    fetchPublicApi<Career[]>('/careers', []),
  ]);

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of SUPPORTED_LOCALES) {
    for (const p of staticPaths) {
      entries.push({
        url: `${SITE_URL}/${locale}${p}`,
        lastModified: new Date(),
        changeFrequency: p === '' ? 'daily' : 'weekly',
        priority: p === '' ? 1.0 : 0.8,
      });
    }

    for (const project of projects) {
      entries.push({
        url: `${SITE_URL}/${locale}/our-initiative/${project.slug}`,
        lastModified: project.createdAt ? new Date(project.createdAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.75,
      });
    }

    for (const story of stories) {
      entries.push({
        url: `${SITE_URL}/${locale}/stories/${story.slug}`,
        lastModified: story.publishedAt ? new Date(story.publishedAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }

    for (const category of categories) {
      entries.push({
        url: `${SITE_URL}/${locale}/focus-areas/${category.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }

    for (const career of careers) {
      entries.push({
        url: `${SITE_URL}/${locale}/get-involved/career/${career.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.65,
      });
    }
  }

  return entries;
}
