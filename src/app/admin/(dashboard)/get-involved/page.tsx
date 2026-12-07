'use client';

import React, { useEffect, useState } from 'react';
import { Download, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  BilingualFieldPair,
  hasBlankBilingualFields,
} from '@/components/admin/BilingualFieldPair';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiClient, extractApiErrorMessage, resolveMediaUrl } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/toast';
import { formatDateLocalized } from '@/lib/utils';
import { Career, JobApplication, VolunteerApplication } from '@/types/api';

const EMPTY_CAREER = {
  title_en: '',
  title_bn: '',
  slug: '',
  summary_en: '',
  summary_bn: '',
  description_en: '',
  description_bn: '',
  location_en: '',
  location_bn: '',
  experience_en: '',
  experience_bn: '',
  salary_en: '',
  salary_bn: '',
  deadline: '',
  responsibilities_en_text: '',
  responsibilities_bn_text: '',
  notes_en_text: '',
  notes_bn_text: '',
  isActive: true,
};

export default function AdminGetInvolvedPage() {
  const [careers, setCareers] = useState<Career[]>([]);
  const [jobApps, setJobApps] = useState<JobApplication[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerApplication[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_CAREER);
  const [saving, setSaving] = useState(false);
  const [deleteCareerId, setDeleteCareerId] = useState<string | null>(null);
  const [deletingCareer, setDeletingCareer] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [cRes, jRes, vRes] = await Promise.all([
        apiClient.get<{ data: Career[] }>('/admin/careers?limit=100'),
        apiClient.get<{ data: JobApplication[] }>('/admin/job-applications?limit=100'),
        apiClient.get<{ data: VolunteerApplication[] }>('/admin/volunteers?limit=100'),
      ]);
      setCareers(cRes.data.data);
      setJobApps(jRes.data.data);
      setVolunteers(vRes.data.data);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CAREER);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (c: Career) => {
    setEditingId(c._id);
    setForm({
      title_en: c.title_en,
      title_bn: c.title_bn,
      slug: c.slug,
      summary_en: c.summary_en,
      summary_bn: c.summary_bn,
      description_en: c.description_en,
      description_bn: c.description_bn,
      location_en: c.location_en,
      location_bn: c.location_bn,
      experience_en: c.experience_en,
      experience_bn: c.experience_bn,
      salary_en: c.salary_en,
      salary_bn: c.salary_bn,
      deadline: c.deadline ? String(c.deadline).split('T')[0] : '',
      responsibilities_en_text: (c.responsibilities_en ?? []).join('\n'),
      responsibilities_bn_text: (c.responsibilities_bn ?? []).join('\n'),
      notes_en_text: (c.notes_en ?? []).join('\n'),
      notes_bn_text: (c.notes_bn ?? []).join('\n'),
      isActive: c.isActive,
    });
    setError(null);
    setModalOpen(true);
  };

  const splitLines = (txt: string) =>
    txt
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const respEn = splitLines(form.responsibilities_en_text);
  const respBn = splitLines(form.responsibilities_bn_text);

  const invalid =
    hasBlankBilingualFields([
      form.title_en,
      form.title_bn,
      form.summary_en,
      form.summary_bn,
      form.description_en,
      form.description_bn,
      form.location_en,
      form.location_bn,
      form.experience_en,
      form.experience_bn,
      form.salary_en,
      form.salary_bn,
    ]) ||
    !form.deadline ||
    respEn.length === 0 ||
    respBn.length === 0;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title_en: form.title_en,
        title_bn: form.title_bn,
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
        summary_en: form.summary_en,
        summary_bn: form.summary_bn,
        description_en: form.description_en,
        description_bn: form.description_bn,
        location_en: form.location_en,
        location_bn: form.location_bn,
        experience_en: form.experience_en,
        experience_bn: form.experience_bn,
        salary_en: form.salary_en,
        salary_bn: form.salary_bn,
        deadline: form.deadline,
        responsibilities_en: respEn,
        responsibilities_bn: respBn,
        notes_en: splitLines(form.notes_en_text),
        notes_bn: splitLines(form.notes_bn_text),
        isActive: form.isActive,
      };

      if (editingId) {
        await apiClient.put(`/admin/careers/${editingId}`, payload);
        showSuccessToast('Career posting updated successfully!');
      } else {
        await apiClient.post('/admin/careers', payload);
        showSuccessToast('Career posting created successfully!');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setError(msg);
      showErrorToast(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">Get Involved Manager</h1>
          <p className="text-sm text-slate-500">
            Manage Career postings, review Job Applications with CVs, and view Volunteer
            submissions.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
          <Plus className="mr-2 h-4 w-4" /> Post Career
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <Tabs defaultValue="careers">
        <TabsList>
          <TabsTrigger value="careers">Careers ({careers.length})</TabsTrigger>
          <TabsTrigger value="job-apps">Job Applications ({jobApps.length})</TabsTrigger>
          <TabsTrigger value="volunteers">Volunteers ({volunteers.length})</TabsTrigger>
        </TabsList>

        {/* Careers List */}
        <TabsContent value="careers">
          <Card className="border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Position (EN / BN)</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Deadline</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {careers.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#0F294A]">{c.title_en}</div>
                        <div className="text-xs text-slate-500">{c.title_bn}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.location_en}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDateLocalized(c.deadline, 'en')}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={c.isActive ? 'success' : 'destructive'}>
                          {c.isActive ? 'Active' : 'Closed'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(c)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600"
                          onClick={() => setDeleteCareerId(c._id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* Job Applications */}
        <TabsContent value="job-apps">
          <Card className="border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Applicant</th>
                    <th className="px-4 py-3">Position</th>
                    <th className="px-4 py-3">Education</th>
                    <th className="px-4 py-3">Applied</th>
                    <th className="px-4 py-3 text-right">CV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobApps.map((app) => {
                    const posTitle =
                      typeof app.careerId === 'object' && app.careerId
                        ? app.careerId.title_en
                        : 'N/A';
                    return (
                      <tr key={app._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#0F294A]">{app.name}</div>
                          <div className="text-xs text-slate-500">
                            {app.email} · {app.mobile}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{posTitle}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <div>{app.institutionName}</div>
                          <div>{app.department}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {formatDateLocalized(app.appliedAt, 'en')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <a
                              href={resolveMediaUrl(app.cvUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Download className="mr-1.5 h-3.5 w-3.5 text-[#3399ff]" />
                              Download CV
                            </a>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* Volunteers */}
        <TabsContent value="volunteers">
          <Card className="border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name & Father</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3">Skills / Interest</th>
                    <th className="px-4 py-3">Applied</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {volunteers.map((v) => (
                    <tr key={v._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#0F294A]">{v.name}</div>
                        <div className="text-xs text-slate-500">S/O: {v.fatherName}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div>{v.mobile}</div>
                        <div>{v.email}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{v.address}</td>
                      <td className="px-4 py-3 text-xs text-slate-700">{v.skillsOrInterest}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDateLocalized(v.appliedAt, 'en')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl bg-white">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Career Posting' : 'Post Career Opening'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <BilingualFieldPair
              label="Job Title"
              enValue={form.title_en}
              bnValue={form.title_bn}
              onEnChange={(v) => setForm({ ...form, title_en: v })}
              onBnChange={(v) => setForm({ ...form, title_bn: v })}
            />
            <BilingualFieldPair
              label="Summary"
              enValue={form.summary_en}
              bnValue={form.summary_bn}
              onEnChange={(v) => setForm({ ...form, summary_en: v })}
              onBnChange={(v) => setForm({ ...form, summary_bn: v })}
              multiline
              rows={2}
            />
            <BilingualFieldPair
              label="Full Description"
              enValue={form.description_en}
              bnValue={form.description_bn}
              onEnChange={(v) => setForm({ ...form, description_en: v })}
              onBnChange={(v) => setForm({ ...form, description_bn: v })}
              multiline
              rows={3}
            />
            <BilingualFieldPair
              label="Location"
              enValue={form.location_en}
              bnValue={form.location_bn}
              onEnChange={(v) => setForm({ ...form, location_en: v })}
              onBnChange={(v) => setForm({ ...form, location_bn: v })}
            />
            <BilingualFieldPair
              label="Experience"
              enValue={form.experience_en}
              bnValue={form.experience_bn}
              onEnChange={(v) => setForm({ ...form, experience_en: v })}
              onBnChange={(v) => setForm({ ...form, experience_bn: v })}
            />
            <BilingualFieldPair
              label="Salary"
              enValue={form.salary_en}
              bnValue={form.salary_bn}
              onEnChange={(v) => setForm({ ...form, salary_en: v })}
              onBnChange={(v) => setForm({ ...form, salary_bn: v })}
            />
            <BilingualFieldPair
              label="Responsibilities (One per line)"
              enValue={form.responsibilities_en_text}
              bnValue={form.responsibilities_bn_text}
              onEnChange={(v) => setForm({ ...form, responsibilities_en_text: v })}
              onBnChange={(v) => setForm({ ...form, responsibilities_bn_text: v })}
              multiline
              rows={3}
            />
            <BilingualFieldPair
              label="Notes (One per line, optional)"
              enValue={form.notes_en_text}
              bnValue={form.notes_bn_text}
              onEnChange={(v) => setForm({ ...form, notes_en_text: v })}
              onBnChange={(v) => setForm({ ...form, notes_bn_text: v })}
              multiline
              rows={2}
              required={false}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Deadline *</Label>
                <Input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Slug (Optional)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border px-3 pt-4 pb-2">
                <Label>Active</Label>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || invalid}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                {saving ? 'Saving...' : 'Save Career'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteCareerId)}
        onOpenChange={(open) => !open && setDeleteCareerId(null)}
        title="Delete Career Posting"
        description="Are you sure you want to delete this career posting?"
        loading={deletingCareer}
        onConfirm={async () => {
          if (!deleteCareerId) return;
          setDeletingCareer(true);
          try {
            await apiClient.delete(`/admin/careers/${deleteCareerId}`);
            showSuccessToast('Career posting deleted.');
            setDeleteCareerId(null);
            await loadAll();
          } catch (err) {
            showErrorToast(extractApiErrorMessage(err));
          } finally {
            setDeletingCareer(false);
          }
        }}
      />
    </div>
  );
}
