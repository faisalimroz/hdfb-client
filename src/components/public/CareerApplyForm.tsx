'use client';

import React, { useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { Locale, t } from '@/lib/i18n';
import { showUploadToast } from '@/lib/toast';

interface CareerApplyFormProps {
  locale: Locale;
  careerId: string;
}

export function CareerApplyForm({ locale, careerId }: CareerApplyFormProps) {
  const dict = t(locale);
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    dob: '',
    nid: '',
    currentAddress: '',
    permanentAddress: '',
    institutionType: '',
    institutionName: '',
    department: '',
    bachelorCgpa: '',
    mastersCgpa: '',
    facebookUrl: '',
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!cvFile) {
      setError(
        locale === 'bn'
          ? 'অনুগ্রহ করে আপনার সিভি (PDF/DOC) আপলোড করুন।'
          : 'Please attach your CV file (PDF or DOC/DOCX).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '') fd.append(k, v);
      });
      fd.append('careerId', careerId);
      fd.append('cv', cvFile);

      await apiClient.post(`/careers/${careerId}/apply`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showUploadToast(
        locale === 'bn'
          ? 'সিভি আপলোড এবং আবেদন জমা হয়েছে!'
          : 'CV uploaded & application submitted!'
      );
      setSuccess(true);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <Card className="border-emerald-200 bg-emerald-50">
        <CardContent className="p-8 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h3 className="text-lg font-bold text-emerald-900">
            {dict.getInvolved.applicationSuccess}
          </h3>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl text-[#0F294A]">
          {dict.getInvolved.applyFormTitle}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="job-name">{dict.getInvolved.fullName} *</Label>
              <Input
                id="job-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-email">{dict.getInvolved.email} *</Label>
              <Input
                id="job-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="job-mobile">{dict.getInvolved.mobile} *</Label>
              <Input
                id="job-mobile"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-dob">{dict.getInvolved.dob} *</Label>
              <Input
                id="job-dob"
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-nid">{dict.getInvolved.nid} *</Label>
            <Input
              id="job-nid"
              required
              value={form.nid}
              onChange={(e) => setForm({ ...form, nid: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="job-curr-addr">{dict.getInvolved.currentAddress} *</Label>
              <Input
                id="job-curr-addr"
                required
                value={form.currentAddress}
                onChange={(e) => setForm({ ...form, currentAddress: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-perm-addr">{dict.getInvolved.permanentAddress} *</Label>
              <Input
                id="job-perm-addr"
                required
                value={form.permanentAddress}
                onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="job-inst-type">{dict.getInvolved.institutionType} *</Label>
              <Input
                id="job-inst-type"
                placeholder="e.g. Public University / Private University"
                required
                value={form.institutionType}
                onChange={(e) => setForm({ ...form, institutionType: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-inst-name">{dict.getInvolved.institutionName} *</Label>
              <Input
                id="job-inst-name"
                required
                value={form.institutionName}
                onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="job-dept">{dict.getInvolved.department} *</Label>
              <Input
                id="job-dept"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-bcgpa">{dict.getInvolved.bachelorCgpa}</Label>
              <Input
                id="job-bcgpa"
                value={form.bachelorCgpa}
                onChange={(e) => setForm({ ...form, bachelorCgpa: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-mcgpa">{dict.getInvolved.mastersCgpa}</Label>
              <Input
                id="job-mcgpa"
                value={form.mastersCgpa}
                onChange={(e) => setForm({ ...form, mastersCgpa: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-fb">{dict.getInvolved.facebookUrl}</Label>
            <Input
              id="job-fb"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-cv">{dict.getInvolved.cvUpload} *</Label>
            <label
              htmlFor="job-cv"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 bg-[#f8fbff] p-4 text-sm font-medium text-[#0F294A] hover:border-[#3399ff]"
            >
              <Upload className="h-4 w-4 text-[#3399ff]" />
              <span>{cvFile ? cvFile.name : dict.getInvolved.cvUpload}</span>
              <input
                id="job-cv"
                type="file"
                accept=".pdf,.doc,.docx"
                className="sr-only"
                onChange={(e) => {
                  const selected = e.target.files?.[0] ?? null;
                  setCvFile(selected);
                  if (selected) {
                    showUploadToast(
                      locale === 'bn'
                        ? `সিভি নির্বাচিত হয়েছে: ${selected.name}`
                        : `CV selected: ${selected.name}`
                    );
                  }
                }}
              />
            </label>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#3399ff] hover:bg-[#1a80e6] text-white font-semibold"
          >
            {submitting ? dict.common.loading : dict.getInvolved.submitApplication}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
