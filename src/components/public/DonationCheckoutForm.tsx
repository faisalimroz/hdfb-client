'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, CreditCard, Heart, QrCode, ShieldCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
  accent: string;
}> = [
  { id: 'bkash', label: 'bKash', subtitle: 'Mobile Wallet', accent: '#E2136E' },
  { id: 'nagad', label: 'Nagad', subtitle: 'Digital Financial Service', accent: '#F7941D' },
  { id: 'bangla_qr', label: 'Bangla QR', subtitle: 'Scan & Pay Interoperable QR', accent: '#0F294A' },
  {
    id: 'sslcommerz',
    label: 'SSLCommerz',
    subtitle: 'Cards, NetBanking & Wallets',
    accent: '#3399ff',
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

  const [qrState, setQrState] = useState<{
    transactionId: string;
    qrPayload: string;
  } | null>(null);

  // Poll status if direct Bangla QR modal is active
  useEffect(() => {
    if (!qrState) return;
    const interval = window.setInterval(async () => {
      try {
        const res = await apiClient.get<{
          success: boolean;
          data: { status: string; transactionId: string };
        }>(`/donations/${qrState.transactionId}/status`);
        if (res.data.data.status === 'COMPLETED') {
          window.clearInterval(interval);
          router.push(`/${locale}/donate/invoice/${qrState.transactionId}`);
        }
      } catch {
        // Ignore transient polling error
      }
    }, 3000);

    return () => window.clearInterval(interval);
  }, [qrState, locale, router]);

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

      const { redirectUrl, qrPayload, transactionId } = res.data.data;

      if (redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }

      if (qrPayload) {
        setQrState({ transactionId, qrPayload });
        return;
      }

      router.push(`/${locale}/donate/invoice/${transactionId}`);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (qrState) {
    return (
      <Card className="mx-auto max-w-lg border-2 border-[#3399ff]/40 bg-white shadow-md">
        <CardHeader className="text-center">
          <QrCode className="mx-auto h-12 w-12 text-[#3399ff]" />
          <CardTitle className="text-xl text-[#0F294A]">Bangla QR Payment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-slate-600">
            Scan or pay using your Bangla QR app for transaction{' '}
            <strong className="text-[#0F294A]">{qrState.transactionId}</strong>.
          </p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs break-all text-[#0F294A]">
            {qrState.qrPayload}
          </div>
          <p className="text-xs text-slate-500">
            Waiting for payment confirmation...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-3xl border-slate-200 bg-white shadow-sm">
      <CardHeader className="border-b border-slate-100 bg-[#f8fbff]">
        <CardTitle className="flex items-center gap-2 text-2xl font-extrabold text-[#0F294A]">
          <Heart className="h-6 w-6 text-[#3399ff] fill-current" />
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
                      'flex items-center justify-between rounded-xl border p-4 text-left transition-all',
                      selected
                        ? 'border-2 border-[#3399ff] bg-[#eaf4ff]/50 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-white font-bold"
                        style={{ backgroundColor: gw.accent }}
                      >
                        {gw.id === 'bangla_qr' ? (
                          <QrCode className="h-5 w-5" />
                        ) : gw.id === 'sslcommerz' ? (
                          <CreditCard className="h-5 w-5" />
                        ) : (
                          <Smartphone className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-[#0F294A]">{gw.label}</div>
                        <div className="text-xs text-slate-500">{gw.subtitle}</div>
                      </div>
                    </div>
                    {selected && <CheckCircle2 className="h-5 w-5 text-[#3399ff]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full h-12 bg-[#3399ff] hover:bg-[#1a80e6] text-white text-base font-bold shadow"
          >
            <ShieldCheck className="mr-2 h-5 w-5" />
            {submitting ? dict.donate.processing : dict.donate.proceedBtn}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
