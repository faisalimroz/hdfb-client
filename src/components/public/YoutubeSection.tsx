import React from 'react';
import { Locale, t } from '@/lib/i18n';
import { extractYoutubeEmbedUrl } from '@/lib/utils';

interface YoutubeSectionProps {
  locale: Locale;
  youtubeVideoUrl: string;
}

export function YoutubeSection({ locale, youtubeVideoUrl }: YoutubeSectionProps) {
  const dict = t(locale);
  const embedUrl = extractYoutubeEmbedUrl(youtubeVideoUrl);
  if (!embedUrl) return null;

  return (
    <section className="bg-[#f8fbff] py-16 border-y border-slate-100">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
            {dict.home.videoTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">{dict.home.videoSubtitle}</p>
        </div>

        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-lg">
          <div className="relative aspect-video w-full">
            <iframe
              src={embedUrl}
              title={dict.home.videoTitle}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
