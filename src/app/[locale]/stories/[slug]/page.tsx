import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { fetchPublicApi, resolveMediaUrl } from '@/lib/api';
import {
  buildLocaleMetadata,
  getStoryTypeLabel,
  normalizeLocale,
  pickText,
  t,
} from '@/lib/i18n';
import { formatDateLocalized } from '@/lib/utils';
import { Story } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  const story = await fetchPublicApi<Story | null>(`/stories/${params.slug}`, null);
  if (!story) {
    return buildLocaleMetadata({
      locale,
      path: `/stories/${params.slug}`,
      title_en: 'Story Not Found',
      title_bn: 'গল্প পাওয়া যায়নি',
      description_en: 'Story details',
      description_bn: 'গল্পের বিবরণ',
    });
  }

  return buildLocaleMetadata({
    locale,
    path: `/stories/${story.slug}`,
    title_en: story.title_en,
    title_bn: story.title_bn,
    description_en: story.summary_en,
    description_bn: story.summary_bn,
  });
}

export default async function StoryDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);

  const story = await fetchPublicApi<Story | null>(`/stories/${params.slug}`, null);
  if (!story) {
    notFound();
  }

  const title = pickText(story as unknown as Record<string, unknown>, 'title', locale);
  const summary = pickText(story as unknown as Record<string, unknown>, 'summary', locale);
  const content = pickText(story as unknown as Record<string, unknown>, 'content', locale);

  return (
    <article className="bg-white py-12">
      <div className="container mx-auto max-w-4xl px-4 space-y-8">
        <Link
          href={`/${locale}/stories`}
          className="inline-flex items-center text-sm font-semibold text-[#3399ff] hover:underline"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          {dict.stories.backToStories}
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="primary">{getStoryTypeLabel(story.storyType, locale)}</Badge>
            {story.publishedAt && (
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                <Calendar className="h-4 w-4 text-[#3399ff]" />
                {formatDateLocalized(story.publishedAt, locale)}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A] leading-tight">
            {title}
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">{summary}</p>
        </header>

        {story.coverImage && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src={resolveMediaUrl(story.coverImage)}
              alt={title}
              className="w-full max-h-[500px] object-cover"
            />
          </div>
        )}

        <div className="text-base leading-relaxed text-[#0F294A] whitespace-pre-line">
          {content}
        </div>
      </div>
    </article>
  );
}
