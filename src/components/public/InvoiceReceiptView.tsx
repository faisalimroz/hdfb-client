import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { API_BASE_URL } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { formatBdt, formatDateLocalized } from '@/lib/utils';
import { Category, DonationRecord } from '@/types/api';

interface InvoiceReceiptViewProps {
  locale: Locale;
  donation: DonationRecord | null;
}

const GATEWAY_NAMES: Record<string, string> = {
  bkash: 'bKash',
  nagad: 'Nagad',
  bangla_qr: 'Bangla QR',
  sslcommerz: 'SSLCommerz',
};

export function InvoiceReceiptView({ locale, donation }: InvoiceReceiptViewProps) {
  const dict = t(locale);

  if (!donation) {
    return (
      <Card className="mx-auto max-w-xl border-slate-200 bg-white">
        <CardContent className="p-10 text-center space-y-4">
          <FileText className="mx-auto h-12 w-12 text-slate-400" />
          <p className="text-base font-semibold text-[#0F294A]">{dict.common.error}</p>
          <Button asChild>
            <Link href={`/${locale}/donate`}>{dict.donate.tryAgain}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const categoryObj =
    typeof donation.category === 'object' && donation.category !== null
      ? (donation.category as Pick<Category, '_id' | 'name_en' | 'name_bn' | 'slug'>)
      : null;

  const categoryName = categoryObj
    ? pickText(categoryObj as unknown as Record<string, unknown>, 'name', locale)
    : 'General Fund';

  const receiptDate = formatDateLocalized(donation.paidAt || donation.createdAt, locale);
  const displayDonor = donation.isAnonymous ? dict.donate.anonymousDonor : donation.donorName;
  const pdfDownloadUrl = `${API_BASE_URL}/api/donations/${encodeURIComponent(
    donation.transactionId
  )}/invoice`;

  return (
    <Card className="mx-auto max-w-2xl overflow-hidden border-slate-200 bg-white shadow-md">
      {/* #3399ff Branded Header */}
      <CardHeader className="bg-[#3399ff] text-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">
              {dict.orgName}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold">{dict.donate.invoiceTitle}</h1>
          </div>
          <Badge className="w-fit bg-white text-[#0F294A] font-bold">
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
            {donation.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 space-y-6">
        <div className="divide-y divide-slate-100 text-sm">
          <div className="flex justify-between py-3 gap-4">
            <span className="font-medium text-slate-500">{dict.donate.transactionId}</span>
            <span className="font-mono font-bold text-[#0F294A]">{donation.transactionId}</span>
          </div>
          <div className="flex justify-between py-3 gap-4">
            <span className="font-medium text-slate-500">{dict.donate.date}</span>
            <span className="font-semibold text-[#0F294A]">{receiptDate}</span>
          </div>
          <div className="flex justify-between py-3 gap-4">
            <span className="font-medium text-slate-500">{dict.donate.donor}</span>
            <span className="font-semibold text-[#0F294A]">{displayDonor}</span>
          </div>
          <div className="flex justify-between py-3 gap-4">
            <span className="font-medium text-slate-500">{dict.donate.category}</span>
            <span className="font-semibold text-[#0F294A]">{categoryName}</span>
          </div>
          <div className="flex justify-between py-3 gap-4">
            <span className="font-medium text-slate-500">{dict.donate.gateway}</span>
            <span className="font-semibold text-[#0F294A]">
              {GATEWAY_NAMES[donation.paymentMethod] || donation.paymentMethod}
            </span>
          </div>
          <div className="flex justify-between py-4 gap-4 bg-[#f8fbff] px-4 rounded-lg mt-2">
            <span className="font-bold text-[#0F294A]">{dict.donate.amount}</span>
            <span className="text-xl font-extrabold text-[#3399ff]">
              {formatBdt(donation.amount)}
            </span>
          </div>
        </div>

        {donation.status === 'COMPLETED' && (
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="flex-1 bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold"
            >
              <a href={pdfDownloadUrl} target="_blank" rel="noopener noreferrer">
                <Download className="mr-2 h-5 w-5" />
                {dict.donate.downloadPdf}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={`/${locale}`}>{dict.nav.home}</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
