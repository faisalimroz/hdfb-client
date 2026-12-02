import React from 'react';
import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { t } from '@/lib/i18n';

export default function DonateFailPage({
  searchParams,
}: {
  searchParams: { transactionId?: string };
}) {
  const dict = t('en');
  return (
    <div className="min-h-screen bg-[#f8fbff] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg border-slate-200 bg-white shadow-md">
        <CardContent className="p-8 text-center space-y-5">
          <XCircle className="mx-auto h-14 w-14 text-red-500" />
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            {dict.donate.paymentFailedTitle}
          </h1>
          <p className="text-sm text-slate-600">{dict.donate.paymentFailedDesc}</p>
          {searchParams.transactionId && (
            <div className="rounded-lg bg-slate-50 px-4 py-2 font-mono text-xs text-slate-500">
              {searchParams.transactionId}
            </div>
          )}
          <div className="flex justify-center gap-3 pt-2">
            <Button asChild className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold">
              <Link href="/en/donate">{dict.donate.tryAgain}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/en">{dict.nav.home}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
