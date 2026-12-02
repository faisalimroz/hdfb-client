import React from 'react';
import type { Metadata } from 'next';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, pickText, t } from '@/lib/i18n';
import { SiteSettings } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: '/privacy-policy',
    title_en: 'Privacy Policy',
    title_bn: 'গোপনীয়তা নীতি',
    description_en: 'Privacy policy of Human Development Forum Bangladesh.',
    description_bn: 'হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশের গোপনীয়তা নীতি।',
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);
  const settings = await fetchPublicApi<SiteSettings | null>('/settings', null);

  const body = settings?.legalPages
    ? pickText(
        settings.legalPages as unknown as Record<string, unknown>,
        'privacyPolicy',
        locale
      )
    : '';

  return (
    <div className="bg-white py-12">
      <div className="container mx-auto max-w-4xl px-4 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#0F294A]">
          {dict.footer.privacyPolicy}
        </h1>
        <div className="rounded-2xl border border-slate-200 bg-[#f8fbff] p-6 sm:p-8 text-base leading-relaxed text-[#0F294A] whitespace-pre-line">
          {body || dict.common.error}
        </div>
      </div>
    </div>
  );
}
