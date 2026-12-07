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
import { apiClient, extractApiErrorMessage, resolveMediaUrl } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/toast';
import { HeroSlide } from '@/types/api';

const EMPTY_FORM = {
  title_en: '',
  title_bn: '',
  subtitle_en: '',
  subtitle_bn: '',
  mediaType: 'image' as 'image' | 'video',
  mediaUrl: '',
  order: 0,
  isActive: true,
};

export default function AdminHeroSlidesPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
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
      const res = await apiClient.get<{ success: boolean; data: HeroSlide[] }>(
        '/admin/hero-slides?limit=100'
      );
      setSlides(res.data.data);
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

  const openEdit = (slide: HeroSlide) => {
    setEditingId(slide._id);
    setForm({
      title_en: slide.title_en,
      title_bn: slide.title_bn,
      subtitle_en: slide.subtitle_en,
      subtitle_bn: slide.subtitle_bn,
      mediaType: slide.mediaType,
      mediaUrl: slide.mediaUrl,
      order: slide.order,
      isActive: slide.isActive,
    });
    setError(null);
    setModalOpen(true);
  };

  const invalid =
    hasBlankBilingualFields([
      form.title_en,
      form.title_bn,
      form.subtitle_en,
      form.subtitle_bn,
    ]) || !form.mediaUrl.trim();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await apiClient.put(`/admin/hero-slides/${editingId}`, form);
        showSuccessToast('Hero slide updated successfully!');
      } else {
        await apiClient.post('/admin/hero-slides', form);
        showSuccessToast('Hero slide created successfully!');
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
      await apiClient.delete(`/admin/hero-slides/${deleteTargetId}`);
      showSuccessToast('Hero slide deleted successfully!');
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
          <h1 className="text-2xl font-extrabold text-[#0F294A]">Hero Carousel Manager</h1>
          <p className="text-sm text-slate-500">
            Crop 16:9 images or upload MP4/WebM videos. Images auto-advance in 3s; videos play to
            completion.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
          <Plus className="mr-2 h-4 w-4" />
          Add Slide
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {loading ? (
          <p className="text-sm text-slate-500">Loading slides...</p>
        ) : (
          slides.map((slide) => (
            <Card key={slide._id} className="overflow-hidden border-slate-200">
              <div className="aspect-video w-full bg-slate-900 overflow-hidden">
                {slide.mediaType === 'video' ? (
                  <video src={resolveMediaUrl(slide.mediaUrl)} controls className="h-full w-full object-cover" />
                ) : (
                  <img
                    src={resolveMediaUrl(slide.mediaUrl)}
                    alt={slide.title_en}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <Badge>{slide.mediaType.toUpperCase()}</Badge>
                    <Badge variant={slide.isActive ? 'success' : 'destructive'}>
                      {slide.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant="outline">Order: {slide.order}</Badge>
                  </div>
                  <div className="space-x-1.5">
                    <Button size="sm" variant="outline" onClick={() => openEdit(slide)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600"
                      onClick={() => setDeleteTargetId(slide._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="font-bold text-[#0F294A]">{slide.title_en}</div>
                <div className="text-xs text-slate-500">{slide.title_bn}</div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl bg-white">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Hero Slide' : 'Create Hero Slide'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <BilingualFieldPair
              label="Slide Title"
              enValue={form.title_en}
              bnValue={form.title_bn}
              onEnChange={(v) => setForm({ ...form, title_en: v })}
              onBnChange={(v) => setForm({ ...form, title_bn: v })}
            />

            <BilingualFieldPair
              label="Slide Subtitle"
              enValue={form.subtitle_en}
              bnValue={form.subtitle_bn}
              onEnChange={(v) => setForm({ ...form, subtitle_en: v })}
              onBnChange={(v) => setForm({ ...form, subtitle_bn: v })}
              multiline
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Media Type</Label>
                <select
                  value={form.mediaType}
                  onChange={(e) =>
                    setForm({ ...form, mediaType: e.target.value as 'image' | 'video' })
                  }
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="image">Image (16:9 Cropper)</option>
                  <option value="video">Video (MP4/WebM)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Display Order</Label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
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

            <ImageCropUploadField
              label="Slide Media"
              value={form.mediaUrl}
              onChange={(url) => setForm({ ...form, mediaUrl: url })}
              aspect={16 / 9}
              allowVideo
              mediaType={form.mediaType}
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
                {saving ? 'Saving...' : 'Save & Publish'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => !open && setDeleteTargetId(null)}
        title="Delete Hero Slide"
        description="Are you sure you want to delete this hero slide?"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
