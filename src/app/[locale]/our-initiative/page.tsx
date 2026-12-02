import React from 'react';
import type { Metadata } from 'next';
import { InitiativesExplorer } from '@/components/public/InitiativesExplorer';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, t } from '@/lib/i18n';
import { Category, ProjectInitiative } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: '/our-initiative',
    title_en: 'Our Initiatives',
    title_bn: 'আমাদের উদ্যোগসমূহ',
    description_en:
      'Browse ongoing, upcoming, and completed humanitarian projects by Human Development Forum Bangladesh.',
    description_bn:
      'হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশের চলমান, আসন্ন এবং সম্পন্ন মানবিক প্রকল্পসমূহ দেখুন।',
  });
}

export default async function OurInitiativePage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { type?: string; category?: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);

  const [projects, categories] = await Promise.all([
    fetchPublicApi<ProjectInitiative[]>('/projects', []),
    fetchPublicApi<Category[]>('/categories', []),
  ]);

  return (
    <div className="bg-white py-12">
      <div className="container mx-auto px-4">
        <div className="mb-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
            {dict.initiatives.pageTitle}
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            {dict.initiatives.pageSubtitle}
          </p>
        </div>

        <InitiativesExplorer
          locale={locale}
          projects={projects}
          categories={categories}
          initialType={searchParams.type}
          initialCategory={searchParams.category}
        />
      </div>
    </div>
  );
}
