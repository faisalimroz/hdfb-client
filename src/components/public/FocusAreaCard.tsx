'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Locale, pickText, t } from '@/lib/i18n';
import { Category } from '@/types/api';

interface FocusAreaCardProps {
  locale: Locale;
  category: Category;
}

export function FocusAreaCard({ locale, category }: FocusAreaCardProps) {
  const dict = t(locale);
  const router = useRouter();
  const name = pickText(category as unknown as Record<string, unknown>, 'name', locale);
  const description = pickText(
    category as unknown as Record<string, unknown>,
    'description',
    locale
  );

  const detailHref = `/${locale}/focus-areas/${category.slug}`;
  const donateHref = `/${locale}/donate?category=${encodeURIComponent(category._id)}`;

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
      className="flex h-full cursor-pointer flex-col border-slate-200 bg-white transition hover:border-[#3399ff]/60 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#3399ff]"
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
          href={detailHref}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center text-sm font-semibold text-[#0F294A] hover:text-[#3399ff]"
        >
          {dict.focusAreas.exploreProjects}
          <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
        <Button asChild size="sm" className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
          <Link href={donateHref} onClick={(e) => e.stopPropagation()}>
            <Heart className="mr-1.5 h-3.5 w-3.5 fill-current" />
            {dict.nav.donate}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
