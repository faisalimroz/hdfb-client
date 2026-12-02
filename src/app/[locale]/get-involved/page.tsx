import React from 'react';
import type { Metadata } from 'next';
import { GetInvolvedTabs } from '@/components/public/GetInvolvedTabs';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, t } from '@/lib/i18n';
import { Career } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: '/get-involved',
    title_en: 'Get Involved',
    title_bn: 'আমাদের সাথে যুক্ত হোন',
    description_en:
      'Become a volunteer or explore career openings with Human Development Forum Bangladesh.',
    description_bn:
      'স্বেচ্ছাসেবক হিসেবে যুক্ত হোন অথবা হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশে ক্যারিয়ার গড়ুন।',
  });
}

export default async function GetInvolvedPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { tab?: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);
  const careers = await fetchPublicApi<Career[]>('/careers', []);

  return (
    <div className="bg-white py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
            {dict.getInvolved.pageTitle}
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            {dict.getInvolved.pageSubtitle}
          </p>
        </div>

        <GetInvolvedTabs locale={locale} careers={careers} initialTab={searchParams.tab} />
      </div>
    </div>
  );
}
