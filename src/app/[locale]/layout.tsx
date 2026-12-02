import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { FirstVisitPopup } from '@/components/public/FirstVisitPopup';
import { fetchPublicApi } from '@/lib/api';
import { Locale } from '@/lib/i18n';
import { Category, SiteSettings } from '@/types/api';

export const dynamic = 'force-dynamic';

export default async function LocalePublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (params.locale !== 'en' && params.locale !== 'bn') {
    notFound();
  }

  const locale: Locale = params.locale;

  const [navbarCategories, settings] = await Promise.all([
    fetchPublicApi<Category[]>('/categories?navbar=true', []),
    fetchPublicApi<SiteSettings | null>('/settings', null),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F294A]">
      <Suspense fallback={<div className="h-16 border-b border-slate-200 bg-white" />}>
        <Navbar locale={locale} navbarCategories={navbarCategories} />
      </Suspense>
      <main className="flex-1 bg-white">{children}</main>
      <Footer locale={locale} footer={settings?.footer ?? null} />
      <FirstVisitPopup locale={locale} popup={settings?.popup ?? null} />
    </div>
  );
}
