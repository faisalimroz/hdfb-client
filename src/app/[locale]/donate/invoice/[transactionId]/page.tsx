import React from 'react';
import type { Metadata } from 'next';
import { InvoiceReceiptView } from '@/components/public/InvoiceReceiptView';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale } from '@/lib/i18n';
import { DonationRecord } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string; transactionId: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  return buildLocaleMetadata({
    locale,
    path: `/donate/invoice/${params.transactionId}`,
    title_en: 'Donation Receipt',
    title_bn: 'অনুদানের রশিদ',
    description_en: 'Official donation receipt from Human Development Forum Bangladesh.',
    description_bn: 'হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশের আনুষ্ঠানিক অনুদানের রশিদ।',
  });
}

export default async function LocalizedInvoicePage({
  params,
}: {
  params: { locale: string; transactionId: string };
}) {
  const locale = normalizeLocale(params.locale);
  const donation = await fetchPublicApi<DonationRecord | null>(
    `/donations/${encodeURIComponent(params.transactionId)}/status`,
    null
  );

  return (
    <div className="bg-[#f8fbff] py-12">
      <div className="container mx-auto px-4">
        <InvoiceReceiptView locale={locale} donation={donation} />
      </div>
    </div>
  );
}
