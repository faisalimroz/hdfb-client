import React from 'react';
import Link from 'next/link';
import { CheckCircle2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { t } from '@/lib/i18n';

export default function DonateSuccessPage({
  searchParams,
}: {
  searchParams: { transactionId?: string };
}) {
  const dict = t('en');
  const txId = searchParams.transactionId || '';

  return (
    <div className="min-h-screen bg-[#f8fbff] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg border-slate-200 bg-white shadow-md">
        <CardContent className="p-8 text-center space-y-5">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            {dict.donate.paymentSuccessTitle}
          </h1>
          <p className="text-sm text-slate-600">{dict.donate.paymentSuccessDesc}</p>
          {txId && (
            <div className="rounded-lg bg-slate-50 px-4 py-2 font-mono text-sm font-bold text-[#0F294A]">
              {txId}
            </div>
          )}
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            {txId && (
              <Button asChild className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold">
                <Link href={`/en/donate/invoice/${encodeURIComponent(txId)}`}>
                  <FileText className="mr-2 h-4 w-4" />
                  {dict.donate.viewInvoice}
                </Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href="/en">{dict.nav.home}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
