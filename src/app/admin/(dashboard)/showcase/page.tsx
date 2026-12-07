'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import {
  BilingualFieldPair,
  hasBlankBilingualFields,
} from '@/components/admin/BilingualFieldPair';
import { ConfirmDeleteDialog } from '@/components/admin/ConfirmDeleteDialog';
import { ImageCropUploadField } from '@/components/admin/ImageCropUploadField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiClient, extractApiErrorMessage, resolveMediaUrl } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/toast';
import { formatDateLocalized } from '@/lib/utils';
import { GalleryPhoto, ImpactStat, MoU, Partner } from '@/types/api';

interface StagedPartner {
  tempId: string;
  logoUrl: string;
  order: number;
  isActive: boolean;
}

const EMPTY_MOU_FORM = {
  title_en: '',
  title_bn: '',
  partnerName_en: '',
  partnerName_bn: '',
  description_en: '',
  description_bn: '',
  imageUrl: '',
  signedDate: new Date().toISOString().split('T')[0],
};

const EMPTY_PHOTO_FORM = {
  caption_en: '',
  caption_bn: '',
  imageUrl: '',
  categoryTag: '',
  categoryTag_bn: '',
};

export default function AdminShowcasePage() {
  const [stagedPartners, setStagedPartners] = useState<StagedPartner[]>([]);
  const [partnersSaving, setPartnersSaving] = useState(false);

  const [mous, setMous] = useState<MoU[]>([]);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [stats, setStats] = useState<ImpactStat[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [mouForm, setMouForm] = useState(EMPTY_MOU_FORM);
  const [editingMouId, setEditingMouId] = useState<string | null>(null);
  const [mouEditForm, setMouEditForm] = useState(EMPTY_MOU_FORM);
  const [mouEditSaving, setMouEditSaving] = useState(false);

  const [photoForm, setPhotoForm] = useState(EMPTY_PHOTO_FORM);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [photoEditForm, setPhotoEditForm] = useState(EMPTY_PHOTO_FORM);
  const [photoEditSaving, setPhotoEditSaving] = useState(false);

  const [statForm, setStatForm] = useState({
    label_en: '',
    label_bn: '',
    value: '',
    icon: 'users',
    order: 0,
  });

  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'mou' | 'gallery' | 'stat';
    id: string;
    title: string;
  } | null>(null);
  const [deletingTarget, setDeletingTarget] = useState(false);

  const loadAll = async () => {
    try {
      const [pRes, mRes, gRes, sRes] = await Promise.all([
        apiClient.get<{ data: Partner[] }>('/admin/partners?limit=100'),
        apiClient.get<{ data: MoU[] }>('/admin/mous?limit=100'),
        apiClient.get<{ data: GalleryPhoto[] }>('/admin/gallery?limit=100'),
        apiClient.get<{ data: ImpactStat[] }>('/admin/impact-stats?limit=100'),
      ]);
      setStagedPartners(
        pRes.data.data.map((p, idx) => ({
          tempId: p._id || `partner-${idx}`,
          logoUrl: p.logoUrl,
          order: p.order ?? idx,
          isActive: p.isActive ?? true,
        }))
      );
      setMous(mRes.data.data);
      setPhotos(gRes.data.data);
      setStats(sRes.data.data);
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setError(msg);
      showErrorToast(msg);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const activePartnerCount = stagedPartners.filter((p) => p.isActive).length;
  const partnersBelowMin = activePartnerCount < 6;

  const handleSavePartners = async () => {
    if (partnersBelowMin) return;
    setPartnersSaving(true);
    setError(null);
    try {
      await apiClient.put('/admin/partners/bulk', {
        partners: stagedPartners.map((p, idx) => ({
          logoUrl: p.logoUrl,
          order: idx,
          isActive: p.isActive,
        })),
      });
      showSuccessToast('Our Trusted Partners saved & published!');
      await loadAll();
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setError(msg);
      showErrorToast(msg);
    } finally {
      setPartnersSaving(false);
    }
  };

  const isMouInvalid = (form: typeof EMPTY_MOU_FORM) =>
    hasBlankBilingualFields([
      form.title_en,
      form.title_bn,
      form.partnerName_en,
      form.partnerName_bn,
      form.description_en,
      form.description_bn,
    ]) ||
    !form.imageUrl.trim() ||
    !form.signedDate;

  const isPhotoInvalid = (form: typeof EMPTY_PHOTO_FORM) =>
    hasBlankBilingualFields([
      form.caption_en,
      form.caption_bn,
      form.categoryTag,
      form.categoryTag_bn,
    ]) || !form.imageUrl.trim();

  const mouInvalid = isMouInvalid(mouForm);
  const mouEditInvalid = isMouInvalid(mouEditForm);
  const photoInvalid = isPhotoInvalid(photoForm);
  const photoEditInvalid = isPhotoInvalid(photoEditForm);

  const statInvalid =
    hasBlankBilingualFields([statForm.label_en, statForm.label_bn]) ||
    !statForm.value.trim();

  const openEditMou = (m: MoU) => {
    setEditingMouId(m._id);
    setMouEditForm({
      title_en: m.title_en,
      title_bn: m.title_bn,
      partnerName_en: m.partnerName_en,
      partnerName_bn: m.partnerName_bn,
      description_en: m.description_en,
      description_bn: m.description_bn,
      imageUrl: m.imageUrl,
      signedDate: m.signedDate ? String(m.signedDate).split('T')[0] : '',
    });
  };

  const handleUpdateMou = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMouId || mouEditInvalid) return;
    setMouEditSaving(true);
    try {
      await apiClient.put(`/admin/mous/${editingMouId}`, mouEditForm);
      showSuccessToast('MoU updated successfully!');
      setEditingMouId(null);
      await loadAll();
    } catch (err) {
      showErrorToast(extractApiErrorMessage(err));
    } finally {
      setMouEditSaving(false);
    }
  };

  const openEditPhoto = (ph: GalleryPhoto) => {
    setEditingPhotoId(ph._id);
    setPhotoEditForm({
      caption_en: ph.caption_en,
      caption_bn: ph.caption_bn,
      imageUrl: ph.imageUrl,
      categoryTag: ph.categoryTag,
      categoryTag_bn: ph.categoryTag_bn ?? '',
    });
  };

  const handleUpdatePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhotoId || photoEditInvalid) return;
    setPhotoEditSaving(true);
    try {
      await apiClient.put(`/admin/gallery/${editingPhotoId}`, photoEditForm);
      showSuccessToast('Gallery photo updated successfully!');
      setEditingPhotoId(null);
      await loadAll();
    } catch (err) {
      showErrorToast(extractApiErrorMessage(err));
    } finally {
      setPhotoEditSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Partners, MoUs, Gallery & Impact Stats
        </h1>
        <p className="text-sm text-slate-500">
          Manage homepage marquee partner logos (minimum 6 images), MoU signings, lightbox gallery
          photos, and animated impact counters.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <Tabs defaultValue="partners">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="partners">
            Partners ({activePartnerCount} / 6 min)
          </TabsTrigger>
          <TabsTrigger value="mous">MoUs ({mous.length})</TabsTrigger>
          <TabsTrigger value="gallery">Photo Gallery ({photos.length})</TabsTrigger>
          <TabsTrigger value="stats">Impact Counters ({stats.length})</TabsTrigger>
        </TabsList>

        {/* Partners Tab (Logo/Image-Only, Minimum 6 Active Images) */}
        <TabsContent value="partners" className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg">
                  Our Trusted Partners (Image-Only Marquee)
                </CardTitle>
                <p className="text-xs text-slate-500 mt-1">
                  Upload and crop partner logos (1:1). At least 6 partner images are required
                  before saving.
                </p>
              </div>
              <Button
                type="button"
                disabled={partnersBelowMin || partnersSaving}
                onClick={handleSavePartners}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold shrink-0"
              >
                <Save className="mr-2 h-4 w-4" />
                {partnersSaving ? 'Publishing...' : 'Save & Publish Partners'}
              </Button>
            </CardHeader>

            <CardContent className="space-y-5">
              {partnersBelowMin ? (
                <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm font-semibold text-amber-800">
                  <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
                  <span>
                    {activePartnerCount} / 6 minimum images uploaded — please upload at least 6
                    images
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    {activePartnerCount} / 6 minimum images uploaded — ready to save and publish.
                  </span>
                </div>
              )}

              <ImageCropUploadField
                label="Upload & Crop Partner Logo (1:1)"
                value=""
                aspect={1}
                resetAfterUpload
                onChange={(url) => {
                  if (!url) return;
                  setStagedPartners((prev) => [
                    ...prev,
                    {
                      tempId: `staged-${Date.now()}-${Math.random()}`,
                      logoUrl: url,
                      order: prev.length,
                      isActive: true,
                    },
                  ]);
                }}
              />

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {stagedPartners.map((p, idx) => (
                  <Card
                    key={p.tempId}
                    className="relative overflow-hidden border-slate-200 bg-white p-3 flex flex-col items-center gap-2"
                  >
                    <div className="flex h-28 w-full items-center justify-center rounded-lg bg-slate-50 p-2">
                      <img
                        src={resolveMediaUrl(p.logoUrl)}
                        alt={`Partner ${idx + 1}`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex w-full items-center justify-between text-xs">
                      <Badge variant="outline">#{idx + 1}</Badge>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-red-500 hover:text-red-600"
                        onClick={() =>
                          setStagedPartners((prev) =>
                            prev.filter((item) => item.tempId !== p.tempId)
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* MoUs Tab */}
        <TabsContent value="mous" className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Add MoU Record</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <BilingualFieldPair
                label="MoU Title"
                enValue={mouForm.title_en}
                bnValue={mouForm.title_bn}
                onEnChange={(v) => setMouForm({ ...mouForm, title_en: v })}
                onBnChange={(v) => setMouForm({ ...mouForm, title_bn: v })}
              />
              <BilingualFieldPair
                label="Partner Name"
                enValue={mouForm.partnerName_en}
                bnValue={mouForm.partnerName_bn}
                onEnChange={(v) => setMouForm({ ...mouForm, partnerName_en: v })}
                onBnChange={(v) => setMouForm({ ...mouForm, partnerName_bn: v })}
              />
              <BilingualFieldPair
                label="Description"
                enValue={mouForm.description_en}
                bnValue={mouForm.description_bn}
                onEnChange={(v) => setMouForm({ ...mouForm, description_en: v })}
                onBnChange={(v) => setMouForm({ ...mouForm, description_bn: v })}
                multiline
              />
              <div className="max-w-xs space-y-1.5">
                <Label>Signed Date *</Label>
                <Input
                  type="date"
                  value={mouForm.signedDate}
                  onChange={(e) => setMouForm({ ...mouForm, signedDate: e.target.value })}
                />
              </div>
              <ImageCropUploadField
                label="MoU Signing Photo (4:3)"
                value={mouForm.imageUrl}
                onChange={(url) => setMouForm({ ...mouForm, imageUrl: url })}
                aspect={4 / 3}
                required
              />
              <Button
                disabled={mouInvalid}
                onClick={async () => {
                  try {
                    await apiClient.post('/admin/mous', mouForm);
                    setMouForm({
                      ...EMPTY_MOU_FORM,
                      signedDate: new Date().toISOString().split('T')[0],
                    });
                    showSuccessToast('MoU record saved successfully!');
                    await loadAll();
                  } catch (err) {
                    const msg = extractApiErrorMessage(err);
                    setError(msg);
                    showErrorToast(msg);
                  }
                }}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                <Plus className="mr-2 h-4 w-4" /> Save MoU
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mous.map((m) => (
              <Card key={m._id} className="overflow-hidden">
                <img
                  src={resolveMediaUrl(m.imageUrl)}
                  alt={m.title_en}
                  className="h-40 w-full object-cover"
                />
                <div className="p-4 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#3399ff]">{m.partnerName_en}</div>
                      <div className="font-bold text-sm text-[#0F294A]">{m.title_en}</div>
                      <div className="text-xs text-slate-500">
                        {formatDateLocalized(m.signedDate, 'en')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Edit MoU"
                        onClick={() => openEditMou(m)}
                      >
                        <Pencil className="h-4 w-4 text-[#0F294A]" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Delete MoU"
                        className="text-red-500"
                        onClick={() =>
                          setDeleteTarget({
                            type: 'mou',
                            id: m._id,
                            title: 'Delete MoU Record',
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Gallery Tab */}
        <TabsContent value="gallery" className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Add Gallery Photo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <BilingualFieldPair
                label="Caption"
                enValue={photoForm.caption_en}
                bnValue={photoForm.caption_bn}
                onEnChange={(v) => setPhotoForm({ ...photoForm, caption_en: v })}
                onBnChange={(v) => setPhotoForm({ ...photoForm, caption_bn: v })}
              />
              <BilingualFieldPair
                label="Category Tag"
                enValue={photoForm.categoryTag}
                bnValue={photoForm.categoryTag_bn}
                onEnChange={(v) => setPhotoForm({ ...photoForm, categoryTag: v })}
                onBnChange={(v) => setPhotoForm({ ...photoForm, categoryTag_bn: v })}
              />
              <ImageCropUploadField
                label="Gallery Photo (4:3)"
                value={photoForm.imageUrl}
                onChange={(url) => setPhotoForm({ ...photoForm, imageUrl: url })}
                aspect={4 / 3}
                required
              />
              <Button
                disabled={photoInvalid}
                onClick={async () => {
                  try {
                    await apiClient.post('/admin/gallery', photoForm);
                    setPhotoForm(EMPTY_PHOTO_FORM);
                    showSuccessToast('Gallery photo added successfully!');
                    await loadAll();
                  } catch (err) {
                    const msg = extractApiErrorMessage(err);
                    setError(msg);
                    showErrorToast(msg);
                  }
                }}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                <Plus className="mr-2 h-4 w-4" /> Add Photo
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((ph) => (
              <Card key={ph._id} className="overflow-hidden">
                <img
                  src={resolveMediaUrl(ph.imageUrl)}
                  alt={ph.caption_en}
                  className="aspect-square w-full object-cover"
                />
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[#0F294A]">
                      {ph.caption_en}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <Badge className="text-[10px]">{ph.categoryTag}</Badge>
                      {ph.categoryTag_bn && (
                        <Badge variant="outline" className="text-[10px]">
                          {ph.categoryTag_bn}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Edit Gallery Photo"
                      onClick={() => openEditPhoto(ph)}
                    >
                      <Pencil className="h-4 w-4 text-[#0F294A]" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Delete Gallery Photo"
                      className="text-red-500"
                      onClick={() =>
                        setDeleteTarget({
                          type: 'gallery',
                          id: ph._id,
                          title: 'Delete Gallery Photo',
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Impact Stats Tab */}
        <TabsContent value="stats" className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Add Impact Counter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <BilingualFieldPair
                label="Counter Label"
                enValue={statForm.label_en}
                bnValue={statForm.label_bn}
                onEnChange={(v) => setStatForm({ ...statForm, label_en: v })}
                onBnChange={(v) => setStatForm({ ...statForm, label_bn: v })}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Value (e.g. 2000+) *</Label>
                  <Input
                    value={statForm.value}
                    placeholder="2000+"
                    onChange={(e) => setStatForm({ ...statForm, value: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Icon Key</Label>
                  <select
                    value={statForm.icon}
                    onChange={(e) => setStatForm({ ...statForm, icon: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="users">Users / Donors</option>
                    <option value="partners">Partners</option>
                    <option value="award">Award</option>
                    <option value="globe">Globe</option>
                    <option value="sparkles">Sparkles</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label>Order</Label>
                  <Input
                    type="number"
                    value={statForm.order}
                    onChange={(e) => setStatForm({ ...statForm, order: Number(e.target.value) })}
                  />
                </div>
              </div>
              <Button
                disabled={statInvalid}
                onClick={async () => {
                  try {
                    await apiClient.post('/admin/impact-stats', statForm);
                    setStatForm({ label_en: '', label_bn: '', value: '', icon: 'users', order: 0 });
                    showSuccessToast('Impact counter saved successfully!');
                    await loadAll();
                  } catch (err) {
                    const msg = extractApiErrorMessage(err);
                    setError(msg);
                    showErrorToast(msg);
                  }
                }}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                <Plus className="mr-2 h-4 w-4" /> Save Impact Counter
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((st) => (
              <Card key={st._id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-2xl font-extrabold text-[#3399ff]">{st.value}</div>
                  <div className="text-sm font-bold text-[#0F294A]">{st.label_en}</div>
                  <div className="text-xs text-slate-500">{st.label_bn}</div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-red-500"
                  onClick={() =>
                    setDeleteTarget({
                      type: 'stat',
                      id: st._id,
                      title: 'Delete Impact Counter',
                    })
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit MoU Dialog */}
      <Dialog open={Boolean(editingMouId)} onOpenChange={(open) => !open && setEditingMouId(null)}>
        <DialogContent className="max-w-3xl bg-white">
          <DialogHeader>
            <DialogTitle>Edit MoU Record</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateMou} className="space-y-4">
            <BilingualFieldPair
              label="MoU Title"
              enValue={mouEditForm.title_en}
              bnValue={mouEditForm.title_bn}
              onEnChange={(v) => setMouEditForm({ ...mouEditForm, title_en: v })}
              onBnChange={(v) => setMouEditForm({ ...mouEditForm, title_bn: v })}
            />
            <BilingualFieldPair
              label="Partner Name"
              enValue={mouEditForm.partnerName_en}
              bnValue={mouEditForm.partnerName_bn}
              onEnChange={(v) => setMouEditForm({ ...mouEditForm, partnerName_en: v })}
              onBnChange={(v) => setMouEditForm({ ...mouEditForm, partnerName_bn: v })}
            />
            <BilingualFieldPair
              label="Description"
              enValue={mouEditForm.description_en}
              bnValue={mouEditForm.description_bn}
              onEnChange={(v) => setMouEditForm({ ...mouEditForm, description_en: v })}
              onBnChange={(v) => setMouEditForm({ ...mouEditForm, description_bn: v })}
              multiline
            />
            <div className="max-w-xs space-y-1.5">
              <Label>Signed Date *</Label>
              <Input
                type="date"
                value={mouEditForm.signedDate}
                onChange={(e) => setMouEditForm({ ...mouEditForm, signedDate: e.target.value })}
              />
            </div>
            <ImageCropUploadField
              label="MoU Signing Photo (4:3)"
              value={mouEditForm.imageUrl}
              onChange={(url) => setMouEditForm({ ...mouEditForm, imageUrl: url })}
              aspect={4 / 3}
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingMouId(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={mouEditSaving || mouEditInvalid}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                {mouEditSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Gallery Photo Dialog */}
      <Dialog
        open={Boolean(editingPhotoId)}
        onOpenChange={(open) => !open && setEditingPhotoId(null)}
      >
        <DialogContent className="max-w-3xl bg-white">
          <DialogHeader>
            <DialogTitle>Edit Gallery Photo</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdatePhoto} className="space-y-4">
            <BilingualFieldPair
              label="Caption"
              enValue={photoEditForm.caption_en}
              bnValue={photoEditForm.caption_bn}
              onEnChange={(v) => setPhotoEditForm({ ...photoEditForm, caption_en: v })}
              onBnChange={(v) => setPhotoEditForm({ ...photoEditForm, caption_bn: v })}
            />
            <BilingualFieldPair
              label="Category Tag"
              enValue={photoEditForm.categoryTag}
              bnValue={photoEditForm.categoryTag_bn}
              onEnChange={(v) => setPhotoEditForm({ ...photoEditForm, categoryTag: v })}
              onBnChange={(v) => setPhotoEditForm({ ...photoEditForm, categoryTag_bn: v })}
            />
            <ImageCropUploadField
              label="Gallery Photo (4:3)"
              value={photoEditForm.imageUrl}
              onChange={(url) => setPhotoEditForm({ ...photoEditForm, imageUrl: url })}
              aspect={4 / 3}
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingPhotoId(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={photoEditSaving || photoEditInvalid}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                {photoEditSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={deleteTarget?.title}
        loading={deletingTarget}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeletingTarget(true);
          try {
            if (deleteTarget.type === 'mou') {
              await apiClient.delete(`/admin/mous/${deleteTarget.id}`);
              showSuccessToast('MoU record deleted.');
            } else if (deleteTarget.type === 'gallery') {
              await apiClient.delete(`/admin/gallery/${deleteTarget.id}`);
              showSuccessToast('Gallery photo deleted.');
            } else {
              await apiClient.delete(`/admin/impact-stats/${deleteTarget.id}`);
              showSuccessToast('Impact counter deleted.');
            }
            setDeleteTarget(null);
            await loadAll();
          } catch (err) {
            showErrorToast(extractApiErrorMessage(err));
          } finally {
            setDeletingTarget(false);
          }
        }}
      />
    </div>
  );
}
