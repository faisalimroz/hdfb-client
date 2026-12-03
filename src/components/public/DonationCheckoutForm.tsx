'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Heart, QrCode, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { cn, formatBdt } from '@/lib/utils';
import { Category, PaymentMethod } from '@/types/api';

interface DonationCheckoutFormProps {
  locale: Locale;
  categories: Category[];
  initialCategoryId?: string;
  initialProjectId?: string;
}

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000];

const PAYMENT_GATEWAYS: Array<{
  id: PaymentMethod;
  label: string;
  subtitle: string;
  svgSrc?: string;
}> = [
  {
    id: 'bkash',
    label: 'bKash',
    subtitle: 'Mobile Wallet',
    svgSrc: '/images/bkash.svg',
  },
  {
    id: 'nagad',
    label: 'Nagad',
    subtitle: 'Digital Financial Service',
    svgSrc: '/images/nagad.svg',
  },
  {
    id: 'bangla_qr',
    label: 'Bangla QR',
    subtitle: 'Scan & Pay Interoperable QR',
    svgSrc: '/images/bangla-qr.webp',
  },
  {
    id: 'sslcommerz',
    label: 'SSLCommerz',
    subtitle: 'Cards, NetBanking & Wallets',
    svgSrc: '/images/ssl.svg',
  },
];

export function DonationCheckoutForm({
  locale,
  categories,
  initialCategoryId,
  initialProjectId,
}: DonationCheckoutFormProps) {
  const dict = t(locale);
  const router = useRouter();

  const [category, setCategory] = useState<string>(
    initialCategoryId && categories.some((c) => c._id === initialCategoryId)
      ? initialCategoryId
      : categories[0]?._id ?? ''
  );
  const [amount, setAmount] = useState<string>('1000');
  const [donorName, setDonorName] = useState('');
  const [mobile, setMobile] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('sslcommerz');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [banglaQrModalOpen, setBanglaQrModalOpen] = useState(false);
  const [banglaQrSubmitted, setBanglaQrSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const numericAmount = Number(amount);
    if (!category) {
      setError('Please select a donation category.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid donation amount in BDT.');
      return;
    }

    if (paymentMethod === 'bangla_qr') {
      setBanglaQrSubmitted(false);
      setBanglaQrModalOpen(true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post<{
        success: boolean;
        data: {
          transactionId: string;
          redirectUrl: string | null;
          qrPayload: string | null;
        };
      }>('/donations/initiate', {
        donorName,
        mobile,
        isAnonymous,
        category,
        ...(initialProjectId ? { projectId: initialProjectId } : {}),
        amount: numericAmount,
        paymentMethod,
      });

      const { redirectUrl, transactionId } = res.data.data;

      if (redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }

      router.push(`/${locale}/donate/invoice/${transactionId}`);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const numericAmount = Number(amount) || 0;

  return (
    <>
      <Card className="mx-auto max-w-3xl border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 bg-[#f8fbff]">
          <CardTitle className="flex items-center gap-2 text-2xl font-extrabold text-[#0F294A]">
            <Heart className="h-6 w-6 fill-current text-[#3399ff]" />
            {dict.donate.pageTitle}
          </CardTitle>
          <p className="text-sm text-slate-600">{dict.donate.pageSubtitle}</p>
        </CardHeader>

        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* 1. Category Selector */}
            <div className="space-y-2">
              <Label htmlFor="donate-category" className="text-base font-bold">
                {dict.donate.selectCategory} *
              </Label>
              <select
                id="donate-category"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-[#0F294A] focus:outline-none focus:ring-2 focus:ring-[#3399ff]"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {pickText(cat as unknown as Record<string, unknown>, 'name', locale)}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Preset Amount Buttons + Custom BDT Input */}
            <div className="space-y-3">
              <Label className="text-base font-bold">{dict.donate.selectAmount} *</Label>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {PRESET_AMOUNTS.map((preset) => {
                  const isSelected = Number(amount) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(String(preset))}
                      className={cn(
                        'rounded-lg border py-2.5 text-sm font-bold transition-all',
                        isSelected
                          ? 'border-[#3399ff] bg-[#3399ff] text-white shadow-sm'
                          : 'border-slate-200 bg-white text-[#0F294A] hover:border-[#3399ff]'
                      )}
                    >
                      {formatBdt(preset)}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1">
                <Label htmlFor="donate-amount" className="text-xs text-slate-500">
                  {dict.donate.customAmount}
                </Label>
                <Input
                  id="donate-amount"
                  type="number"
                  min={1}
                  step="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1.5 h-11 text-base font-bold"
                />
              </div>
            </div>

            {/* 3. Donor Name, Mobile & Anonymity Flag */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="donor-name">{dict.donate.donorName} *</Label>
                <Input
                  id="donor-name"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="donor-mobile">{dict.donate.mobile} *</Label>
                <Input
                  id="donor-mobile"
                  required
                  placeholder="01XXXXXXXXX"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2.5 rounded-lg border border-slate-200 bg-[#f8fbff] p-3.5">
              <Checkbox
                id="donate-anon"
                checked={isAnonymous}
                onCheckedChange={(checked) => setIsAnonymous(checked === true)}
              />
              <Label htmlFor="donate-anon" className="cursor-pointer text-sm font-medium">
                {dict.donate.anonymousLabel}
              </Label>
            </div>

            {/* 4. Payment Gateway Selector */}
            <div className="space-y-3">
              <Label className="text-base font-bold">{dict.donate.paymentMethod} *</Label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PAYMENT_GATEWAYS.map((gw) => {
                  const selected = paymentMethod === gw.id;
                  return (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => setPaymentMethod(gw.id)}
                      className={cn(
                        'flex items-center justify-between rounded-xl border p-3.5 text-left transition-all',
                        selected
                          ? 'border-2 border-[#3399ff] bg-[#eaf4ff]/50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white ">
                          {gw.svgSrc ? (
                            <img
                              src={gw.svgSrc}
                              alt={`${gw.label} logo`}
                              className="max-h-11 w-auto object-contain"
                            />
                          ) : (
                            <QrCode className="h-6 w-6 text-[#0F294A]" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-[#0F294A]">{gw.label}</div>
                          <div className="text-xs text-slate-500">{gw.subtitle}</div>
                        </div>
                      </div>
                      {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#3399ff]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="h-12 w-full bg-[#3399ff] text-base font-bold text-white shadow hover:bg-[#1a80e6]"
            >
              <ShieldCheck className="mr-2 h-5 w-5" />
              {submitting ? dict.donate.processing : dict.donate.proceedBtn}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Bangla QR Payment Modal */}
      <Dialog
        open={banglaQrModalOpen}
        onOpenChange={(open) => {
          setBanglaQrModalOpen(open);
          if (!open) setBanglaQrSubmitted(false);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto bg-white">
          {!banglaQrSubmitted ? (
            <div className="space-y-4 text-center">
              <DialogHeader className="text-center sm:text-center">
                <DialogTitle className="flex items-center justify-center gap-2 text-xl font-extrabold text-[#0F294A]">
                  <QrCode className="h-5 w-5 text-[#3399ff]" />
                  {locale === 'bn' ? 'বাংলা কিউআর পেমেন্ট' : 'Bangla QR Payment'}
                </DialogTitle>
                <DialogDescription className="text-sm text-slate-600">
                  {locale === 'bn'
                    ? 'অনুগ্রহ করে নিচের বাংলা কিউআর কোড স্ক্যান করে আপনার অনুদান প্রদান করুন।'
                    : 'Please scan the Bangla QR code below using your banking or MFS app.'}
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl border border-[#3399ff]/30 bg-[#f8fbff] px-4 py-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {dict.donate.amount}
                </div>
                <div className="text-2xl font-extrabold text-[#3399ff]">
                  {formatBdt(numericAmount)}
                </div>
              </div>

              <div className="mx-auto max-w-[260px] overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
                <img
                  src="/images/bangla-qr-hdfb.png"
                  alt="Bangla QR - HDFB FOUNDATION (Premier Bank)"
                  className="mx-auto max-h-72 w-auto object-contain"
                />
              </div>

              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs text-[#0F294A]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Merchant Name:</span>
                  <span className="font-bold">HDFB FOUNDATION</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <span className="font-semibold">MIRPUR, DHAKA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Merchant ID:</span>
                  <span className="font-mono font-bold">SR102670</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Bank:</span>
                  <span className="font-semibold">Premier Bank</span>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                onClick={() => setBanglaQrSubmitted(true)}
                className="w-full bg-[#3399ff] font-bold text-white hover:bg-[#1a80e6]"
              >
                {locale === 'bn' ? 'জমা দিন (Submit)' : 'Submit'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4 py-4 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <DialogHeader className="space-y-2 text-center sm:text-center">
                <DialogTitle className="text-2xl font-extrabold text-[#0F294A]">
                  {locale === 'bn' ? 'আন্তরিক ধন্যবাদ!' : 'Thank You!'}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-slate-600">
                  {locale === 'bn'
                    ? `Human Development Forum Bangladesh-এর পক্ষ থেকে আপনার ${formatBdt(
                        numericAmount
                      )} অনুদানের জন্য আন্তরিক কৃতজ্ঞতা ও ধন্যবাদ। আপনার সহায়তা বাংলাদেশের মানুষের কল্যাণে ব্যয় হবে।`
                    : `Thank you from Human Development Forum Bangladesh for your generous contribution of ${formatBdt(
                        numericAmount
                      )}. Your support directly empowers communities across Bangladesh.`}
                </DialogDescription>
              </DialogHeader>
              <Button
                type="button"
                onClick={() => {
                  setBanglaQrModalOpen(false);
                  setBanglaQrSubmitted(false);
                }}
                className="w-full bg-[#3399ff] font-bold text-white hover:bg-[#1a80e6]"
              >
                {dict.common.close}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}