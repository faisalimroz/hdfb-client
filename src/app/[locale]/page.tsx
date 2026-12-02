import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { GallerySection } from '@/components/public/GallerySection';
import { HeroCarousel } from '@/components/public/HeroCarousel';
import { ImpactCounters } from '@/components/public/ImpactCounters';
import { MouSection } from '@/components/public/MouSection';
import { PartnersMarquee } from '@/components/public/PartnersMarquee';
import { ProjectCard } from '@/components/public/ProjectCard';
import { YoutubeSection } from '@/components/public/YoutubeSection';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, t } from '@/lib/i18n';
import {
  GalleryPhoto,
  HomePageData,
  MoU,
  ProjectInitiative,
} from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: '/',
    title_en: 'Home',
    title_bn: 'হোম',
    description_en:
      'Human Development Forum Bangladesh (HDFB) empowers communities through education, climate action, healthcare, and humanitarian relief.',
    description_bn:
      'হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশ (HDFB) শিক্ষা, জলবায়ু কার্যক্রম, স্বাস্থ্যসেবা এবং মানবিক সহায়তার মাধ্যমে সমাজের ক্ষমতায়নে কাজ করে।',
  });
}

export default async function HomePage({ params }: { params: { locale: string } }) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);

  const [homeData, previousProjects, upcomingProjects, mous, galleryPhotos] =
    await Promise.all([
      fetchPublicApi<HomePageData>('/home', {
        heroSlides: [],
        impactStats: [],
        navbarCategories: [],
        donationCategories: [],
        ourInitiatives: [],
        latestStories: [],
        partners: [],
        youtubeVideoUrl: '',
        popup: null,
        footer: null,
      }),
      fetchPublicApi<ProjectInitiative[]>('/projects?type=previous', []),
      fetchPublicApi<ProjectInitiative[]>('/projects?type=upcoming', []),
      fetchPublicApi<MoU[]>('/mous', []),
      fetchPublicApi<GalleryPhoto[]>('/gallery', []),
    ]);

  return (
    <div className="bg-white">
      {/* 1. Mixed-Media Hero Carousel */}
      <HeroCarousel locale={locale} slides={homeData.heroSlides} />

      {/* 2. Dynamic Impact Counters Strip */}
      <ImpactCounters locale={locale} stats={homeData.impactStats} />

      {/* 3. Previous Projects Grid */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
                {dict.home.previousProjectsTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                {dict.home.previousProjectsSubtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/our-initiative?type=previous`}
              className="inline-flex items-center text-sm font-bold text-[#3399ff] hover:underline shrink-0"
            >
              {dict.home.viewAllInitiatives}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </div>

          {previousProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {previousProjects.slice(0, 6).map((project) => (
                <ProjectCard key={project._id} locale={locale} project={project} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              {dict.initiatives.empty}
            </p>
          )}
        </div>
      </section>

      {/* 4. Partners Marquee (Left-to-Right) */}
      <PartnersMarquee locale={locale} partners={homeData.partners} />

      {/* 5. Upcoming Projects Grid */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
                {dict.home.upcomingProjectsTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                {dict.home.upcomingProjectsSubtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/our-initiative?type=upcoming`}
              className="inline-flex items-center text-sm font-bold text-[#3399ff] hover:underline shrink-0"
            >
              {dict.home.viewAllInitiatives}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </div>

          {upcomingProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingProjects.slice(0, 6).map((project) => (
                <ProjectCard key={project._id} locale={locale} project={project} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              {dict.initiatives.empty}
            </p>
          )}
        </div>
      </section>

      {/* 6. Admin-Controlled YouTube Video Section */}
      <YoutubeSection locale={locale} youtubeVideoUrl={homeData.youtubeVideoUrl} />

      {/* 7. MoU Signing Section */}
      <MouSection locale={locale} mous={mous} />

      {/* 8. Photo Gallery Section */}
      <GallerySection locale={locale} photos={galleryPhotos} />
    </div>
  );
}
