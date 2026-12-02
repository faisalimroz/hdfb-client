import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, pickText, t } from '@/lib/i18n';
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
          {categories.map((cat) => {
            const name = pickText(cat as unknown as Record<string, unknown>, 'name', locale);
            const description = pickText(
              cat as unknown as Record<string, unknown>,
              'description',
              locale
            );

            return (
              <Card
                key={cat._id}
                className="flex h-full flex-col border-slate-200 bg-white transition hover:border-[#3399ff]/60 hover:shadow-md"
              >
                <CardHeader>
                  <div className="mb-2 h-1.5 w-12 rounded-full bg-[#3399ff]" />
                  <CardTitle className="text-xl text-[#0F294A]">{name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm leading-relaxed text-slate-600">{description}</p>
                </CardContent>
                <CardFooter className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <Link
                    href={`/${locale}/focus-areas/${cat.slug}`}
                    className="inline-flex items-center text-sm font-semibold text-[#0F294A] hover:text-[#3399ff]"
                  >
                    {dict.focusAreas.exploreProjects}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                  <Button
                    asChild
                    size="sm"
                    className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
                  >
                    <Link href={`/${locale}/donate?category=${encodeURIComponent(cat._id)}`}>
                      <Heart className="mr-1.5 h-3.5 w-3.5 fill-current" />
                      {dict.nav.donate}
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
