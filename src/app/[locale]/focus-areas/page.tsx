import React from 'react';
import type { Metadata } from 'next';
import { FocusAreaCard } from '@/components/public/FocusAreaCard';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, t } from '@/lib/i18n';
import { Category } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: '/focus-areas',
    title_en: 'Focus Areas',
    title_bn: 'আমাদের কার্যক্ষেত্র',
    description_en:
      'Explore HDFB thematic focus areas including Education & Women Empowerment, Climate Change, Health & Hygiene, and seasonal relief.',
    description_bn:
      'শিক্ষা ও নারীর ক্ষমতায়ন, জলবায়ু পরিবর্তন, স্বাস্থ্য ও পরিচ্ছন্নতা এবং মানবিক সহায়তাসহ এইচডিএফবি-এর কার্যক্ষেত্রসমূহ দেখুন।',
  });
}

export default async function FocusAreasPage({ params }: { params: { locale: string } }) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);

  const categories = await fetchPublicApi<Category[]>('/categories', []);

  return (
    <div className="bg-white py-12">
      <div className="container mx-auto px-4">
        <div className="mb-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
            {dict.focusAreas.pageTitle}
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            {dict.focusAreas.pageSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <FocusAreaCard key={cat._id} locale={locale} category={cat} />
          ))}
        </div>
      </div>
    </div>
  );
}
