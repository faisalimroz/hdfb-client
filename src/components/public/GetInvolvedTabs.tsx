'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Briefcase, Calendar, CheckCircle2, HeartHandshake, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { formatDateLocalized } from '@/lib/utils';
import { Career } from '@/types/api';

interface GetInvolvedTabsProps {
  locale: Locale;
  careers: Career[];
  initialTab?: string;
}

export function GetInvolvedTabs({ locale, careers, initialTab }: GetInvolvedTabsProps) {
  const dict = t(locale);
  const router = useRouter();
  const defaultTab = initialTab === 'career' ? 'career' : 'volunteer';

  const [form, setForm] = useState({
    name: '',
    fatherName: '',
    mobile: '',
    email: '',
    address: '',
    skillsOrInterest: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiClient.post('/volunteers', form);
      setSubmitted(true);
      setForm({
        name: '',
        fatherName: '',
        mobile: '',
        email: '',
        address: '',
        skillsOrInterest: '',
      });
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Tabs defaultValue={defaultTab} className="w-full">
      {/* Strictly Two Tabs Only: Volunteer and Career */}
      <TabsList className="grid w-full max-w-md grid-cols-2">
        <TabsTrigger value="volunteer">
          <HeartHandshake className="mr-2 h-4 w-4" />
          {dict.getInvolved.volunteerTab}
        </TabsTrigger>
        <TabsTrigger value="career">
          <Briefcase className="mr-2 h-4 w-4" />
          {dict.getInvolved.careerTab}
        </TabsTrigger>
      </TabsList>

      {/* Volunteer Tab */}
      <TabsContent value="volunteer" className="mt-8 space-y-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Intro + Guidelines + Visual */}
          <div className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-[#0F294A] to-[#3399ff] p-8 text-white shadow-sm">
              <HeartHandshake className="h-12 w-12 mb-4 text-white/90" />
              <h2 className="text-2xl font-extrabold">{dict.getInvolved.volunteerIntroTitle}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-100">
                {dict.getInvolved.volunteerIntroDesc}
              </p>
            </div>

            <Card className="border-slate-200 bg-[#f8fbff]">
              <CardHeader>
                <CardTitle className="text-lg text-[#0F294A]">
                  {dict.getInvolved.guidelinesTitle}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {dict.getInvolved.guidelines.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#0F294A]">
                      <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#3399ff]" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Right: Volunteer Application Form */}
          <Card className="lg:col-span-7 border-slate-200 bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-[#0F294A]">
                {dict.getInvolved.volunteerFormTitle}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <p className="font-semibold text-emerald-900">
                    {dict.getInvolved.volunteerSuccess}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSubmitted(false)}
                  >
                    {dict.getInvolved.submitVolunteer}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleVolunteerSubmit} className="space-y-4">
                  {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="vol-name">{dict.getInvolved.fullName} *</Label>
                      <Input
                        id="vol-name"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="vol-father">{dict.getInvolved.fatherName} *</Label>
                      <Input
                        id="vol-father"
                        required
                        value={form.fatherName}
                        onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="vol-mobile">{dict.getInvolved.mobile} *</Label>
                      <Input
                        id="vol-mobile"
                        required
                        value={form.mobile}
                        onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="vol-email">{dict.getInvolved.email} *</Label>
                      <Input
                        id="vol-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="vol-address">{dict.getInvolved.address} *</Label>
                    <Input
                      id="vol-address"
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="vol-skills">{dict.getInvolved.skillsOrInterest} *</Label>
                    <Textarea
                      id="vol-skills"
                      required
                      rows={3}
                      value={form.skillsOrInterest}
                      onChange={(e) => setForm({ ...form, skillsOrInterest: e.target.value })}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#3399ff] hover:bg-[#1a80e6] text-white font-semibold"
                  >
                    {submitting ? dict.common.loading : dict.getInvolved.submitVolunteer}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* Career Tab */}
      <TabsContent value="career" className="mt-8">
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-[#0F294A]">{dict.getInvolved.openPositions}</h2>

          {careers.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {careers.map((career) => {
                const title = pickText(career as unknown as Record<string, unknown>, 'title', locale);
                const summary = pickText(
                  career as unknown as Record<string, unknown>,
                  'summary',
                  locale
                );
                const location = pickText(
                  career as unknown as Record<string, unknown>,
                  'location',
                  locale
                );

                const careerHref = `/${locale}/get-involved/career/${career.slug}`;

                return (
                  <Card
                    key={career._id}
                    role="link"
                    tabIndex={0}
                    onClick={() => router.push(careerHref)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(careerHref);
                      }
                    }}
                    className="flex cursor-pointer flex-col border-slate-200 bg-white transition hover:border-[#3399ff] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#3399ff]"
                  >
                    <CardHeader>
                      <CardTitle className="text-xl text-[#0F294A]">{title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 space-y-4">
                      <p className="text-sm leading-relaxed text-slate-600">{summary}</p>
                      <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#3399ff]" />
                          {location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#3399ff]" />
                          {dict.getInvolved.deadline}: {formatDateLocalized(career.deadline, locale)}
                        </span>
                      </div>
                    </CardContent>
                    <CardFooter className="border-t border-slate-100 pt-4">
                      <Button
                        asChild
                        className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-semibold"
                      >
                        <Link href={careerHref} onClick={(e) => e.stopPropagation()}>
                          {dict.getInvolved.applyBtn}
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 p-12 text-center text-slate-500">
              {dict.getInvolved.noCareers}
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
