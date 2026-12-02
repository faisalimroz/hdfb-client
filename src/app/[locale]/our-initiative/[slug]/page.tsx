import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, CheckCircle2, Heart, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchPublicApi, resolveMediaUrl } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, pickText, t } from '@/lib/i18n';
import { Category, ProjectInitiative } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  const project = await fetchPublicApi<ProjectInitiative | null>(
    `/projects/${params.slug}`,
    null
  );
  if (!project) {
    return buildLocaleMetadata({
      locale,
      path: `/our-initiative/${params.slug}`,
      title_en: 'Initiative Not Found',
      title_bn: 'উদ্যোগ পাওয়া যায়নি',
      description_en: 'Humanitarian initiative details',
      description_bn: 'মানবিক উদ্যোগের বিবরণ',
    });
  }

  return buildLocaleMetadata({
    locale,
    path: `/our-initiative/${project.slug}`,
    title_en: project.title_en,
    title_bn: project.title_bn,
    description_en: project.summary_en,
    description_bn: project.summary_bn,
  });
}

export default async function InitiativeDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);

  const project = await fetchPublicApi<ProjectInitiative | null>(
    `/projects/${params.slug}`,
    null
  );

  if (!project) {
    notFound();
  }

  const title = pickText(project as unknown as Record<string, unknown>, 'title', locale);
  const summary = pickText(project as unknown as Record<string, unknown>, 'summary', locale);
  const content = pickText(project as unknown as Record<string, unknown>, 'content', locale);

  const categoryObj =
    typeof project.category === 'object' && project.category !== null
      ? (project.category as Pick<Category, '_id' | 'name_en' | 'name_bn' | 'slug'>)
      : null;
  const categoryId = categoryObj ? categoryObj._id : String(project.category || '');
  const categoryName = categoryObj
    ? pickText(categoryObj as unknown as Record<string, unknown>, 'name', locale)
    : '';

  const donateHref = `/${locale}/donate?category=${encodeURIComponent(
    categoryId
  )}&project=${encodeURIComponent(project._id)}`;

  return (
    <div className="bg-white py-10">
      <div className="container mx-auto px-4">
        <Link
          href={`/${locale}/our-initiative`}
          className="mb-6 inline-flex items-center text-sm font-semibold text-[#3399ff] hover:underline"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          {dict.initiatives.backToList}
        </Link>

        {/* Split Two-Column Layout: Left = Static Cover Image + Description + Expenses; Right = Donate CTA */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column (Static media only — no video embed, no share widget, no raised amount) */}
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {categoryName && <Badge variant="primary">{categoryName}</Badge>}
                <Badge variant="outline">
                  {project.type === 'previous'
                    ? dict.initiatives.filterPrevious
                    : dict.initiatives.filterUpcoming}
                </Badge>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A] leading-tight">
                {title}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">{summary}</p>
            </div>

            {/* Static Cover Image Only */}
            {project.coverImage && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src={resolveMediaUrl(project.coverImage)}
                  alt={title}
                  className="w-full max-h-[480px] object-cover"
                />
              </div>
            )}

            {/* Full Bilingual Description */}
            <div className="space-y-4 text-base leading-relaxed text-[#0F294A] whitespace-pre-line">
              {content}
            </div>

            {/* Expense Breakdown Points */}
            {project.expenseCategories && project.expenseCategories.length > 0 && (
              <Card className="border-slate-200 bg-[#f8fbff]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg text-[#0F294A]">
                    <Layers className="h-5 w-5 text-[#3399ff]" />
                    {dict.initiatives.expenseTitle}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {project.expenseCategories.map((exp, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3.5 text-sm font-semibold text-[#0F294A]"
                      >
                        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#3399ff]" />
                        <span>
                          {pickText(exp as unknown as Record<string, unknown>, 'label', locale)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Prominent Donate CTA Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <Card className="border-2 border-[#3399ff]/30 bg-[#f8fbff] shadow-md">
                <CardHeader>
                  <CardTitle className="text-xl font-extrabold text-[#0F294A]">
                    {dict.initiatives.supportTitle}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="text-sm leading-relaxed text-slate-600">
                    {dict.initiatives.supportDesc}
                  </p>

                  <Button
                    asChild
                    size="lg"
                    className="w-full bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold shadow"
                  >
                    <Link href={donateHref}>
                      <Heart className="mr-2 h-5 w-5 fill-current" />
                      {dict.initiatives.donateToProject}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
