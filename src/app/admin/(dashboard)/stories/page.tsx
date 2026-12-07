'use client';

import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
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
import { Story, StoryType } from '@/types/api';

const EMPTY_FORM = {
  title_en: '',
  title_bn: '',
  slug: '',
  summary_en: '',
  summary_bn: '',
  content_en: '',
  content_bn: '',
  storyType: 'blog' as StoryType,
  coverImage: '',
  isPublished: true,
};

export default function AdminStoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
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
      const res = await apiClient.get<{ success: boolean; data: Story[] }>(
        '/admin/stories?limit=100'
      );
      setStories(res.data.data);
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

  const openEdit = (s: Story) => {
    setEditingId(s._id);
    setForm({
      title_en: s.title_en,
      title_bn: s.title_bn,
      slug: s.slug,
      summary_en: s.summary_en,
      summary_bn: s.summary_bn,
      content_en: s.content_en,
      content_bn: s.content_bn,
      storyType: s.storyType,
      coverImage: s.coverImage,
      isPublished: s.isPublished,
    });
    setError(null);
    setModalOpen(true);
  };

  const invalid =
    hasBlankBilingualFields([
      form.title_en,
      form.title_bn,
      form.summary_en,
      form.summary_bn,
      form.content_en,
      form.content_bn,
    ]) || !form.coverImage.trim();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form };
      if (!payload.slug.trim()) delete (payload as { slug?: string }).slug;

      if (editingId) {
        await apiClient.put(`/admin/stories/${editingId}`, payload);
        showSuccessToast('Story updated successfully!');
      } else {
        await apiClient.post('/admin/stories', payload);
        showSuccessToast('Story created successfully!');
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
      await apiClient.delete(`/admin/stories/${deleteTargetId}`);
      showSuccessToast('Story deleted successfully!');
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
          <h1 className="text-2xl font-extrabold text-[#0F294A]">Stories Manager</h1>
          <p className="text-sm text-slate-500">
            Manage Blogs, Our Milestone, Media & News, and Awards & Global Recognition.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
          <Plus className="mr-2 h-4 w-4" />
          New Story
        </Button>
      </div>

      <Card className="border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title (EN / BN)</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Loading stories...
                  </td>
                </tr>
              ) : (
                stories.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0F294A]">{s.title_en}</div>
                      <div className="text-xs text-slate-500">{s.title_bn}</div>
                    </td>
                    <td className="px-4 py-3 uppercase text-xs font-semibold">{s.storyType}</td>
                    <td className="px-4 py-3">
                      <Badge variant={s.isPublished ? 'success' : 'warning'}>
                        {s.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => setDeleteTargetId(s._id)}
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
        <DialogContent className="max-w-4xl bg-white">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Story' : 'Create Story'}</DialogTitle>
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
              label="Content"
              enValue={form.content_en}
              bnValue={form.content_bn}
              onEnChange={(v) => setForm({ ...form, content_en: v })}
              onBnChange={(v) => setForm({ ...form, content_bn: v })}
              multiline
              rows={4}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Story Type *</Label>
                <select
                  value={form.storyType}
                  onChange={(e) => setForm({ ...form, storyType: e.target.value as StoryType })}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="blog">Blogs</option>
                  <option value="milestone">Our Milestone</option>
                  <option value="media_news">Media & News</option>
                  <option value="award">Awards & Global Recognition</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Slug (Optional)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border px-3 pt-4 pb-2">
                <Label>Publish</Label>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => setForm({ ...form, isPublished: v })}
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

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || invalid}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                {saving ? 'Saving...' : 'Save Story'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => !open && setDeleteTargetId(null)}
        title="Delete Story"
        description="Are you sure you want to delete this story?"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
