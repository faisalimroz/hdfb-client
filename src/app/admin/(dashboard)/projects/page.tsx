'use client';

import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  BilingualFieldPair,
  hasBlankBilingualFields,
} from '@/components/admin/BilingualFieldPair';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { ImageCropUploadField } from '@/components/admin/ImageCropUploadField';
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
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/toast';
import { Category, ExpenseCategory, ProjectInitiative } from '@/types/api';

const EMPTY_FORM = {
  title_en: '',
  title_bn: '',
  slug: '',
  summary_en: '',
  summary_bn: '',
  content_en: '',
  content_bn: '',
  category: '',
  type: 'upcoming' as 'previous' | 'upcoming',
  showInOurInitiative: true,
  coverImage: '',
  expenseCategories: [] as ExpenseCategory[],
  isPublished: true,
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectInitiative[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [projRes, catRes] = await Promise.all([
        apiClient.get<{ success: boolean; data: ProjectInitiative[] }>(
          '/admin/projects?limit=100'
        ),
        apiClient.get<{ success: boolean; data: Category[] }>('/admin/categories?limit=100'),
      ]);
      setProjects(projRes.data.data);
      setCategories(catRes.data.data);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id ?? '' });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: ProjectInitiative) => {
    setEditingId(p._id);
    const catId =
      typeof p.category === 'object' && p.category !== null ? p.category._id : String(p.category);
    setForm({
      title_en: p.title_en,
      title_bn: p.title_bn,
      slug: p.slug,
      summary_en: p.summary_en,
      summary_bn: p.summary_bn,
      content_en: p.content_en,
      content_bn: p.content_bn,
      category: catId,
      type: p.type,
      showInOurInitiative: p.showInOurInitiative,
      coverImage: p.coverImage,
      expenseCategories: p.expenseCategories ?? [],
      isPublished: p.isPublished,
    });
    setError(null);
    setModalOpen(true);
  };

  const expenseInvalid = form.expenseCategories.some(
    (e) => !e.label_en.trim() || !e.label_bn.trim()
  );

  const invalid =
    hasBlankBilingualFields([
      form.title_en,
      form.title_bn,
      form.summary_en,
      form.summary_bn,
      form.content_en,
      form.content_bn,
    ]) ||
    !form.category ||
    !form.coverImage.trim() ||
    expenseInvalid;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form };
      if (!payload.slug.trim()) delete (payload as { slug?: string }).slug;

      if (editingId) {
        await apiClient.put(`/admin/projects/${editingId}`, payload);
        showSuccessToast('Initiative updated successfully!');
      } else {
        await apiClient.post('/admin/projects', payload);
        showSuccessToast('Initiative created successfully!');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setError(msg);
      showErrorToast(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/admin/projects/${deleteTargetId}`);
      showSuccessToast('Initiative deleted successfully!');
      setDeleteTargetId(null);
      await load();
    } catch (err) {
      showErrorToast(extractApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Projects & Initiatives Manager
          </h1>
          <p className="text-sm text-slate-500">
            Manage Previous & Upcoming initiatives with 16:10 cover cropper and bilingual expense
            breakdown items.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
          <Plus className="mr-2 h-4 w-4" />
          New Initiative
        </Button>
      </div>

      <Card className="border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title (EN / BN)</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Our Initiative</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading initiatives...
                  </td>
                </tr>
              ) : (
                projects.map((p) => {
                  const catName =
                    typeof p.category === 'object' && p.category ? p.category.name_en : 'N/A';
                  return (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#0F294A]">{p.title_en}</div>
                        <div className="text-xs text-slate-500">{p.title_bn}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{catName}</td>
                      <td className="px-4 py-3 uppercase text-xs font-semibold">{p.type}</td>
                      <td className="px-4 py-3">
                        <Badge variant={p.showInOurInitiative ? 'default' : 'outline'}>
                          {p.showInOurInitiative ? 'Yes' : 'No'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.isPublished ? 'success' : 'warning'}>
                          {p.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600"
                          onClick={() => setDeleteTargetId(p._id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl bg-white">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Initiative' : 'Create Initiative'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <BilingualFieldPair
              label="Title"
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
              label="Detailed Content"
              enValue={form.content_en}
              bnValue={form.content_bn}
              onEnChange={(v) => setForm({ ...form, content_en: v })}
              onBnChange={(v) => setForm({ ...form, content_bn: v })}
              multiline
              rows={4}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name_en}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Project Type *</Label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value as 'previous' | 'upcoming' })
                  }
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="previous">Previous</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Slug (Optional)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>
            </div>

            <ImageCropUploadField
              label="Cover Image (16:10)"
              value={form.coverImage}
              onChange={(url) => setForm({ ...form, coverImage: url })}
              aspect={16 / 10}
              required
            />

            {/* Expense Categories (Bilingual) */}
            <div className="space-y-2 rounded-lg border border-slate-200 p-3.5">
              <div className="flex items-center justify-between">
                <Label>Expense Breakdown Items (Bilingual)</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setForm({
                      ...form,
                      expenseCategories: [
                        ...form.expenseCategories,
                        { label_en: '', label_bn: '' },
                      ],
                    })
                  }
                >
                  <Plus className="mr-1 h-3.5 w-3.5" /> Add Row
                </Button>
              </div>
              {form.expenseCategories.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    placeholder="English label"
                    value={item.label_en}
                    onChange={(e) => {
                      const next = [...form.expenseCategories];
                      next[idx] = { ...next[idx], label_en: e.target.value };
                      setForm({ ...form, expenseCategories: next });
                    }}
                  />
                  <Input
                    placeholder="বাংলা লেবেল"
                    value={item.label_bn}
                    onChange={(e) => {
                      const next = [...form.expenseCategories];
                      next[idx] = { ...next[idx], label_bn: e.target.value };
                      setForm({ ...form, expenseCategories: next });
                    }}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      setForm({
                        ...form,
                        expenseCategories: form.expenseCategories.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <X className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label>Show in Our Initiative</Label>
                <Switch
                  checked={form.showInOurInitiative}
                  onCheckedChange={(v) => setForm({ ...form, showInOurInitiative: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label>Publish Publicly</Label>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => setForm({ ...form, isPublished: v })}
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
                {saving ? 'Saving...' : form.isPublished ? 'Save & Publish' : 'Save Draft'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => !open && setDeleteTargetId(null)}
        title="Delete Initiative"
        description="Are you sure you want to delete this project/initiative?"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
