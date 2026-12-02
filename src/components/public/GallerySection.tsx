'use client';

import React, { useMemo, useState } from 'react';
import { Expand } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { resolveMediaUrl } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { GalleryPhoto } from '@/types/api';

interface GallerySectionProps {
  locale: Locale;
  photos: GalleryPhoto[];
}

export function GallerySection({ locale, photos }: GallerySectionProps) {
  const dict = t(locale);
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);

  const tags = useMemo(() => {
    const unique = Array.from(new Set(photos.map((p) => p.categoryTag).filter(Boolean)));
    return unique;
  }, [photos]);

  const filtered = useMemo(() => {
    if (selectedTag === 'ALL') return photos;
    return photos.filter((p) => p.categoryTag === selectedTag);
  }, [photos, selectedTag]);

  if (!photos || photos.length === 0) return null;

  return (
    <section className="bg-[#f8fbff] py-16 border-t border-slate-100">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
            {dict.home.galleryTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {dict.home.gallerySubtitle}
          </p>
        </div>

        {tags.length > 0 && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTag('ALL')}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors border',
                selectedTag === 'ALL'
                  ? 'bg-[#3399ff] text-white border-[#3399ff]'
                  : 'bg-white text-[#0F294A] border-slate-200 hover:border-[#3399ff]'
              )}
            >
              {dict.home.allPhotos}
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors border',
                  selectedTag === tag
                    ? 'bg-[#3399ff] text-white border-[#3399ff]'
                    : 'bg-white text-[#0F294A] border-slate-200 hover:border-[#3399ff]'
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((photo) => {
            const caption = pickText(
              photo as unknown as Record<string, unknown>,
              'caption',
              locale
            );
            return (
              <button
                key={photo._id}
                type="button"
                onClick={() => setActivePhoto(photo)}
                className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-[#3399ff]"
              >
                <img
                  src={resolveMediaUrl(photo.imageUrl)}
                  alt={caption}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#0F294A]/80 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <div className="self-end rounded-full bg-white/90 p-1.5 text-[#0F294A]">
                    <Expand className="h-4 w-4" />
                  </div>
                  <p className="line-clamp-2 text-xs font-semibold text-white">{caption}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Preview Dialog */}
      <Dialog open={Boolean(activePhoto)} onOpenChange={(open) => !open && setActivePhoto(null)}>
        <DialogContent className="max-w-3xl bg-white p-4">
          {activePhoto && (
            <>
              <div className="overflow-hidden rounded-lg bg-slate-100">
                <img
                  src={resolveMediaUrl(activePhoto.imageUrl)}
                  alt={pickText(
                    activePhoto as unknown as Record<string, unknown>,
                    'caption',
                    locale
                  )}
                  className="max-h-[70vh] w-full object-contain mx-auto"
                />
              </div>
              <DialogHeader className="pt-2">
                <DialogTitle className="text-base text-[#0F294A]">
                  {pickText(activePhoto as unknown as Record<string, unknown>, 'caption', locale)}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#3399ff] font-semibold">
                  {activePhoto.categoryTag}
                </DialogDescription>
              </DialogHeader>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
