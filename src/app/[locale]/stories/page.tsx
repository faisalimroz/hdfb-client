import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchPublicApi, resolveMediaUrl } from '@/lib/api';
import {
  buildLocaleMetadata,
  getStoryTypeLabel,
  normalizeLocale,
  pickText,
  t,
} from '@/lib/i18n';
import { cn, formatDateLocalized } from '@/lib/utils';
import { Story, StoryType } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: '/stories',
    title_en: 'Stories & Recognition',
    title_bn: 'গল্প ও স্বীকৃতি',
    description_en:
      'Read blogs, milestones, media coverage, and global awards of Human Development Forum Bangladesh.',
    description_bn:
      'হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশের ব্লগ, মাইলফলক, গণমাধ্যমের সংবাদ এবং পুরস্কারসমূহ পড়ুন।',
  });
}

export default async function StoriesPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { type?: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);
  const activeType =
    searchParams.type && ['blog', 'milestone', 'media_news', 'award'].includes(searchParams.type)
      ? (searchParams.type as StoryType)
      : null;

  const query = activeType ? `/stories?storyType=${activeType}&limit=50` : '/stories?limit=50';
  const stories = await fetchPublicApi<Story[]>(query, []);

  const tabs: Array<{ key: StoryType | 'all'; label: string; href: string }> = [
    { key: 'all', label: dict.nav.allStories, href: `/${locale}/stories` },
    { key: 'blog', label: dict.nav.blogs, href: `/${locale}/stories?type=blog` },
    { key: 'milestone', label: dict.nav.milestone, href: `/${locale}/stories?type=milestone` },
    { key: 'media_news', label: dict.nav.mediaNews, href: `/${locale}/stories?type=media_news` },
    { key: 'award', label: dict.nav.awards, href: `/${locale}/stories?type=award` },
  ];

  return (
    <div className="bg-white py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
            {dict.stories.pageTitle}
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            {dict.stories.pageSubtitle}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const isSelected = (activeType ?? 'all') === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={cn(
                  'rounded-lg px-4 py-2 text-sm font-semibold border transition-colors',
                  isSelected
                    ? 'bg-[#3399ff] text-white border-[#3399ff]'
                    : 'bg-white text-[#0F294A] border-slate-200 hover:border-[#3399ff]'
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        {stories.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((story) => {
              const title = pickText(story as unknown as Record<string, unknown>, 'title', locale);
              const summary = pickText(
                story as unknown as Record<string, unknown>,
                'summary',
                locale
              );

              return (
                <Card
                  key={story._id}
                  className="flex h-full flex-col overflow-hidden border-slate-200 bg-white transition hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    {story.coverImage && (
                      <img
                        src={resolveMediaUrl(story.coverImage)}
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute left-3 top-3">
                      <Badge variant="primary">
                        {getStoryTypeLabel(story.storyType, locale)}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-2 text-lg text-[#0F294A]">{title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-3">
                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {summary}
                    </p>
                    {story.publishedAt && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-[#3399ff]" />
                        <span>{formatDateLocalized(story.publishedAt, locale)}</span>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="border-t border-slate-100 pt-4">
                    <Link
                      href={`/${locale}/stories/${story.slug}`}
                      className="inline-flex items-center text-sm font-semibold text-[#3399ff] hover:underline"
                    >
                      {dict.stories.readMore}
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 p-12 text-center text-slate-500">
            {dict.stories.empty}
          </div>
        )}
      </div>
    </div>
  );
}
