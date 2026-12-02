import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Briefcase, Calendar, CheckCircle2, DollarSign, MapPin } from 'lucide-react';
import { CareerApplyForm } from '@/components/public/CareerApplyForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchPublicApi } from '@/lib/api';
import { buildLocaleMetadata, normalizeLocale, pickArray, pickText, t } from '@/lib/i18n';
import { formatDateLocalized } from '@/lib/utils';
import { Career } from '@/types/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  const career = await fetchPublicApi<Career | null>(`/careers/${params.slug}`, null);
  if (!career) {
    return buildLocaleMetadata({
      locale,
      path: `/get-involved/career/${params.slug}`,
      title_en: 'Career Opportunity',
      title_bn: 'নিয়োগ বিজ্ঞপ্তি',
      description_en: 'Career opportunity at HDFB',
      description_bn: 'এইচডিএফবি-তে চাকরির সুযোগ',
    });
  }
  return buildLocaleMetadata({
    locale,
    path: `/get-involved/career/${career.slug}`,
    title_en: career.title_en,
    title_bn: career.title_bn,
    description_en: career.summary_en,
    description_bn: career.summary_bn,
  });
}

export default async function CareerDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = normalizeLocale(params.locale);
  const dict = t(locale);

  const career = await fetchPublicApi<Career | null>(`/careers/${params.slug}`, null);
  if (!career) {
    notFound();
  }

  const title = pickText(career as unknown as Record<string, unknown>, 'title', locale);
  const description = pickText(
    career as unknown as Record<string, unknown>,
    'description',
    locale
  );
  const location = pickText(career as unknown as Record<string, unknown>, 'location', locale);
  const experience = pickText(career as unknown as Record<string, unknown>, 'experience', locale);
  const salary = pickText(career as unknown as Record<string, unknown>, 'salary', locale);
  const responsibilities = pickArray(
    career as unknown as Record<string, unknown>,
    'responsibilities',
    locale
  );
  const notes = pickArray(career as unknown as Record<string, unknown>, 'notes', locale);

  return (
    <div className="bg-white py-12">
      <div className="container mx-auto px-4">
        <Link
          href={`/${locale}/get-involved?tab=career`}
          className="mb-6 inline-flex items-center text-sm font-semibold text-[#3399ff] hover:underline"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          {dict.getInvolved.backToCareers}
        </Link>

        {/* Two-column Job Details & Application Page */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Job Metadata, Description, Responsibilities, Notes */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold text-[#0F294A]">{title}</h1>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-slate-200 bg-[#f8fbff] p-4 text-sm">
                <div className="flex items-center gap-2 text-[#0F294A]">
                  <MapPin className="h-4 w-4 text-[#3399ff]" />
                  <span>
                    <strong>{dict.getInvolved.location}:</strong> {location}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#0F294A]">
                  <Briefcase className="h-4 w-4 text-[#3399ff]" />
                  <span>
                    <strong>{dict.getInvolved.experience}:</strong> {experience}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#0F294A]">
                  <DollarSign className="h-4 w-4 text-[#3399ff]" />
                  <span>
                    <strong>{dict.getInvolved.salary}:</strong> {salary}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#0F294A]">
                  <Calendar className="h-4 w-4 text-[#3399ff]" />
                  <span>
                    <strong>{dict.getInvolved.deadline}:</strong>{' '}
                    {formatDateLocalized(career.deadline, locale)}
                  </span>
                </div>
              </div>
            </div>

            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">{dict.getInvolved.jobDetails}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {description}
              </CardContent>
            </Card>

            {responsibilities.length > 0 && (
              <Card className="border-slate-200">
                <CardHeader>
                  <CardTitle className="text-lg">{dict.getInvolved.responsibilities}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {responsibilities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#3399ff]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {notes.length > 0 && (
              <Card className="border-slate-200 bg-[#f8fbff]">
                <CardHeader>
                  <CardTitle className="text-lg">{dict.getInvolved.notes}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                    {notes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Job Application Form */}
          <div className="lg:col-span-6">
            <CareerApplyForm locale={locale} careerId={career._id} />
          </div>
        </div>
      </div>
    </div>
  );
}
