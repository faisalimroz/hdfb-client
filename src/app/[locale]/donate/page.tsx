import React from 'react';
import type { Metadata } from 'next';
import { DonationCheckoutForm } from '@/components/public/DonationCheckoutForm';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale } from '@/lib/i18n';
import { Category } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: '/donate',
    title_en: 'Donate',
    title_bn: 'দান করুন',
    description_en:
      'Support Human Development Forum Bangladesh through secure bKash, Nagad, Bangla QR, or SSLCommerz checkout.',
    description_bn:
      'বিকাশ, নগদ, বাংলা কিউআর অথবা এসএসএলকমার্জ-এর মাধ্যমে হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশে নিরাপদে অনুদান দিন।',
  });
}

export default async function DonatePage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { category?: string; project?: string };
}) {
  const locale = normalizeLocale(params.locale);
  const categories = await fetchPublicApi<Category[]>('/categories?donation=true', []);

  return (
    <div className="bg-[#f8fbff] py-12">
      <div className="container mx-auto px-4">
        <DonationCheckoutForm
          locale={locale}
          categories={categories}
          initialCategoryId={searchParams.category}
          initialProjectId={searchParams.project}
        />
      </div>
    </div>
  );
}
