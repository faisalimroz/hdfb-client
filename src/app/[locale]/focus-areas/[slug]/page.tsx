import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Heart } from 'lucide-react';
import { ProjectCard } from '@/components/public/ProjectCard';
import { Button } from '@/components/ui/button';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, pickText, t } from '@/lib/i18n';
import { Category, ProjectInitiative } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  const categories = await fetchPublicApi<Category[]>('/categories', []);
  const category = categories.find((c) => c.slug === params.slug.toLowerCase());

  if (!category) {
    return buildLocaleMetadata({
      locale,
      path: `/focus-areas/${params.slug}`,
      title_en: 'Focus Area',
      title_bn: 'কার্যক্ষেত্র',
      description_en: 'HDFB focus area initiatives',
      description_bn: 'এইচডিএফবি কার্যক্ষেত্রের উদ্যোগ',
    });
  }

  return buildLocaleMetadata({
    locale,
    path: `/focus-areas/${category.slug}`,
    title_en: category.name_en,
    title_bn: category.name_bn,
    description_en: category.description_en,
    description_bn: category.description_bn,
  });
}

export default async function FocusAreaDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);

  const [categories, projects] = await Promise.all([
    fetchPublicApi<Category[]>('/categories', []),
    fetchPublicApi<ProjectInitiative[]>(
      `/projects?category=${encodeURIComponent(params.slug)}`,
      []
    ),
  ]);

  const category = categories.find((c) => c.slug === params.slug.toLowerCase());
  if (!category) {
    notFound();
  }

  const name = pickText(category as unknown as Record<string, unknown>, 'name', locale);
  const description = pickText(
    category as unknown as Record<string, unknown>,
    'description',
    locale
  );

  return (
    <div className="bg-white py-12">
      <div className="container mx-auto px-4 space-y-10">
        <div>
          <Link
            href={`/${locale}/focus-areas`}
            className="mb-5 inline-flex items-center text-sm font-semibold text-[#3399ff] hover:underline"
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            {dict.focusAreas.pageTitle}
          </Link>

          <div className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-[#f8fbff] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">{name}</h1>
              <p className="text-base leading-relaxed text-slate-600">{description}</p>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold shrink-0"
            >
              <Link href={`/${locale}/donate?category=${encodeURIComponent(category._id)}`}>
                <Heart className="mr-2 h-5 w-5 fill-current" />
                {dict.focusAreas.donateToArea}
              </Link>
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-[#0F294A]">{dict.initiatives.pageTitle}</h2>
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project._id} locale={locale} project={project} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-slate-500">
              {dict.initiatives.empty}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
