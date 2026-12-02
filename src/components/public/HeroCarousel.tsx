'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { resolveMediaUrl } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { HeroSlide } from '@/types/api';

interface HeroCarouselProps {
  locale: Locale;
  slides: HeroSlide[];
}

export function HeroCarousel({ locale, slides }: HeroCarouselProps) {
  const dict = t(locale);

  const effectiveSlides: HeroSlide[] =
    slides.length > 0
      ? slides
      : [
          {
            _id: 'default-hero',
            title_en: 'Empowering Communities Across Bangladesh',
            title_bn: 'বাংলাদেশজুড়ে মানবিক ও সামাজিক ক্ষমতায়ন',
            subtitle_en:
              'Join Human Development Forum Bangladesh in advancing education, climate resilience, healthcare, and emergency relief.',
            subtitle_bn:
              'শিক্ষা, জলবায়ু সহনশীলতা, স্বাস্থ্যসেবা এবং জরুরি মানবিক সহায়তায় আমাদের সাথে যুক্ত হোন।',
            mediaType: 'image',
            mediaUrl: '',
            order: 0,
            isActive: true,
          },
        ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % effectiveSlides.length);
  }, [effectiveSlides.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + effectiveSlides.length) % effectiveSlides.length);
  }, [effectiveSlides.length]);

  const activeSlide = effectiveSlides[currentIndex] ?? effectiveSlides[0];

  // Auto-advance images strictly after 3 seconds; videos advance via onEnded
  useEffect(() => {
    if (effectiveSlides.length <= 1) return;
    if (activeSlide.mediaType !== 'image') return;

    const timer = window.setTimeout(() => {
      goNext();
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [activeSlide, currentIndex, effectiveSlides.length, goNext]);

  const title = pickText(activeSlide as unknown as Record<string, unknown>, 'title', locale);
  const subtitle = pickText(
    activeSlide as unknown as Record<string, unknown>,
    'subtitle',
    locale
  );

  return (
    <section className="relative w-full overflow-hidden bg-[#0F294A]">
      <div className="relative h-[460px] sm:h-[520px] lg:h-[600px] w-full">
        {/* Media Layer */}
        {activeSlide.mediaType === 'video' && activeSlide.mediaUrl ? (
          <video
            key={activeSlide._id}
            src={resolveMediaUrl(activeSlide.mediaUrl)}
            autoPlay
            muted
            playsInline
            onEnded={goNext}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : activeSlide.mediaUrl ? (
          <img
            key={activeSlide._id}
            src={resolveMediaUrl(activeSlide.mediaUrl)}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F294A] via-[#173a66] to-[#3399ff]" />
        )}

        {/* Dark readability gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F294A]/85 via-[#0F294A]/55 to-[#0F294A]/25" />

        {/* Content Overlay with #3399ff Donate CTA on every slide */}
        <div className="relative z-10 container mx-auto flex h-full flex-col justify-center px-4">
          <div className="max-w-2xl space-y-5 text-white">
            <span className="inline-block rounded-full bg-[#3399ff]/25 border border-[#3399ff]/50 px-3.5 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
              {dict.orgName}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              {title}
            </h1>
            <p className="text-base sm:text-lg text-slate-100 leading-relaxed max-w-xl">
              {subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                asChild
                size="lg"
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold shadow-lg"
              >
                <Link href={`/${locale}/donate`}>
                  <Heart className="mr-2 h-5 w-5 fill-current" />
                  {dict.home.donateNow}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white/40 hover:bg-white hover:text-[#0F294A]"
              >
                <Link href={`/${locale}/our-initiative`}>{dict.nav.initiatives}</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Carousel Navigation Arrows & Indicators */}
        {effectiveSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white backdrop-blur-sm transition hover:bg-[#3399ff]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white backdrop-blur-sm transition hover:bg-[#3399ff]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
              {effectiveSlides.map((slide, idx) => (
                <button
                  key={slide._id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === currentIndex ? 'w-8 bg-[#3399ff]' : 'w-2.5 bg-white/50 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
