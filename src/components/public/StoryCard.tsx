'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { resolveMediaUrl } from '@/lib/api';
import { getStoryTypeLabel, Locale, pickText, t } from '@/lib/i18n';
import { formatDateLocalized } from '@/lib/utils';
import { Story } from '@/types/api';

interface StoryCardProps {
  locale: Locale;
  story: Story;
}

export function StoryCard({ locale, story }: StoryCardProps) {
  const dict = t(locale);
  const router = useRouter();
  const title = pickText(story as unknown as Record<string, unknown>, 'title', locale);
  const summary = pickText(story as unknown as Record<string, unknown>, 'summary', locale);
  const detailHref = `/${locale}/stories/${story.slug}`;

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
        {story.coverImage && (
          <img
            src={resolveMediaUrl(story.coverImage)}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        )}
        <div className="absolute left-3 top-3">
          <Badge variant="primary">{getStoryTypeLabel(story.storyType, locale)}</Badge>
        </div>
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="line-clamp-2 text-lg text-[#0F294A]">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{summary}</p>
        {story.publishedAt && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5 text-[#3399ff]" />
            <span>{formatDateLocalized(story.publishedAt, locale)}</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t border-slate-100 pt-4">
        <Link
          href={detailHref}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center text-sm font-semibold text-[#3399ff] hover:underline"
        >
          {dict.stories.readMore}
          <ArrowRight className="ml-1.5 h-4 w-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}
