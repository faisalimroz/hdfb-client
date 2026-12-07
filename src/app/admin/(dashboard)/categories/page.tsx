'use client';

import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  BilingualFieldPair,
  hasBlankBilingualFields,
} from '@/components/admin/BilingualFieldPair';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Category } from '@/types/api';

const EMPTY_FORM = {
  name_en: '',
  name_bn: '',
  slug: '',
  description_en: '',
  description_bn: '',
  showInNavbar: true,
  showInDonation: true,
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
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
      const res = await apiClient.get<{ success: boolean; data: Category[] }>(
        '/admin/categories?limit=100'
      );
      setItems(res.data.data);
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
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat._id);
    setForm({
      name_en: cat.name_en,
      name_bn: cat.name_bn,
      slug: cat.slug,
      description_en: cat.description_en,
      description_bn: cat.description_bn,
      showInNavbar: cat.showInNavbar,
      showInDonation: cat.showInDonation,
      isActive: cat.isActive,
    });
    setError(null);
    setModalOpen(true);
  };

  const bilingualInvalid = hasBlankBilingualFields([
    form.name_en,
    form.name_bn,
    form.description_en,
    form.description_bn,
  ]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bilingualInvalid) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      };
      if (!form.slug.trim()) delete (payload as { slug?: string }).slug;

      if (editingId) {
        await apiClient.put(`/admin/categories/${editingId}`, payload);
        showSuccessToast('Category updated successfully!');
      } else {
        await apiClient.post('/admin/categories', payload);
        showSuccessToast('Category created successfully!');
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
      await apiClient.delete(`/admin/categories/${deleteTargetId}`);
      showSuccessToast('Category deleted successfully!');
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">Categories Manager</h1>
          <p className="text-sm text-slate-500">
            Categories automatically populate the Navbar Focus Areas dropdown and Donation form.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      <Card className="border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name (EN / BN)</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Navbar</th>
                <th className="px-4 py-3">Donation</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading categories...
                  </td>
                </tr>
              ) : (
                items.map((cat) => (
                  <tr key={cat._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0F294A]">{cat.name_en}</div>
                      <div className="text-xs text-slate-500">{cat.name_bn}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{cat.slug}</td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.showInNavbar ? 'default' : 'outline'}>
                        {cat.showInNavbar ? 'Shown' : 'Hidden'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.showInDonation ? 'default' : 'outline'}>
                        {cat.showInDonation ? 'Shown' : 'Hidden'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.isActive ? 'success' : 'destructive'}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(cat)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => setDeleteTargetId(cat._id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl bg-white">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Category' : 'Create Category'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <BilingualFieldPair
              label="Category Name"
              enValue={form.name_en}
              bnValue={form.name_bn}
              onEnChange={(v) => setForm({ ...form, name_en: v })}
              onBnChange={(v) => setForm({ ...form, name_bn: v })}
            />

            <BilingualFieldPair
              label="Description"
              enValue={form.description_en}
              bnValue={form.description_bn}
              onEnChange={(v) => setForm({ ...form, description_en: v })}
              onBnChange={(v) => setForm({ ...form, description_bn: v })}
              multiline
            />

            <div className="space-y-1.5">
              <Label>Custom Slug (Optional — auto-generated from English name if empty)</Label>
              <Input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="education-women-empowerment"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label>Show in Navbar</Label>
                <Switch
                  checked={form.showInNavbar}
                  onCheckedChange={(v) => setForm({ ...form, showInNavbar: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label>Show in Donation</Label>
                <Switch
                  checked={form.showInDonation}
                  onCheckedChange={(v) => setForm({ ...form, showInDonation: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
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
                disabled={saving || bilingualInvalid}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                {saving ? 'Saving...' : 'Save & Publish'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => !open && setDeleteTargetId(null)}
        title="Delete Category"
        description="Are you sure you want to delete this category?"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
