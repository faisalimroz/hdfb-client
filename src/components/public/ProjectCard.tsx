'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { resolveMediaUrl } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { Category, ProjectInitiative } from '@/types/api';

interface ProjectCardProps {
  locale: Locale;
  project: ProjectInitiative;
}

/**
 * Displays a public project/initiative card.
 * Clicking anywhere on the card navigates to its detail page; inner Donate/Details links stop propagation.
 * Strictly NEVER renders collected/raised amounts or progress bars.
 */
export function ProjectCard({ locale, project }: ProjectCardProps) {
  const dict = t(locale);
  const router = useRouter();
  const title = pickText(project as unknown as Record<string, unknown>, 'title', locale);
  const summary = pickText(project as unknown as Record<string, unknown>, 'summary', locale);

  const categoryObj =
    typeof project.category === 'object' && project.category !== null
      ? (project.category as Pick<Category, '_id' | 'name_en' | 'name_bn' | 'slug'>)
      : null;

  const categoryId = categoryObj ? categoryObj._id : String(project.category || '');
  const categoryName = categoryObj
    ? pickText(categoryObj as unknown as Record<string, unknown>, 'name', locale)
    : '';

  const detailHref = `/${locale}/our-initiative/${project.slug}`;
  const donateHref = `/${locale}/donate?category=${encodeURIComponent(
    categoryId
  )}&project=${encodeURIComponent(project._id)}`;

  return (
    <Card
      role="link"
      tabIndex={0}
      onClick={() => router.push(detailHref)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          router.push(detailHref);
        }
      }}
      className="flex h-full cursor-pointer flex-col overflow-hidden border-slate-200 bg-white transition hover:border-[#3399ff]/60 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#3399ff]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {project.coverImage ? (
          <img
            src={resolveMediaUrl(project.coverImage)}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#eaf4ff] text-[#3399ff] font-semibold text-sm">
            {dict.orgShort}
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {categoryName && <Badge variant="primary">{categoryName}</Badge>}
        </div>
      </div>

      <CardHeader className="pb-2">
        <CardTitle className="line-clamp-2 text-lg text-[#0F294A]">{title}</CardTitle>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{summary}</p>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <Link
          href={detailHref}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center text-sm font-semibold text-[#0F294A] hover:text-[#3399ff]"
        >
          {dict.home.viewDetails}
          <ArrowRight className="ml-1 h-4 w-4" />
        </Link>

        <Button
          asChild
          size="sm"
          className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-semibold"
        >
          <Link href={donateHref} onClick={(e) => e.stopPropagation()}>
            <Heart className="mr-1.5 h-3.5 w-3.5 fill-current" />
            {dict.nav.donate}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
