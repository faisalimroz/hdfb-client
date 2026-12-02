'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Save, X } from 'lucide-react';
import {
  BilingualFieldPair,
  hasBlankBilingualFields,
} from '@/components/admin/BilingualFieldPair';
import { ImageCropUploadField } from '@/components/admin/ImageCropUploadField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { SocialLink } from '@/types/api';

export default function AdminSiteControlsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [youtubeVideoUrl, setYoutubeVideoUrl] = useState('');
  const [popup, setPopup] = useState({
    isActive: false,
    title_en: '',
    title_bn: '',
    description_en: '',
    description_bn: '',
    imageUrl: '',
    ctaText_en: '',
    ctaText_bn: '',
    ctaLink: '/donate',
  });

  const [footer, setFooter] = useState({
    about_en: '',
    about_bn: '',
    address_en: '',
    address_bn: '',
    email: '',
    phone: '',
    copyright_en: '',
    copyright_bn: '',
    socialLinks: [] as SocialLink[],
  });

  const [legalPages, setLegalPages] = useState({
    privacyPolicy_en: '',
    privacyPolicy_bn: '',
    termsConditions_en: '',
    termsConditions_bn: '',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.get<{
          success: boolean;
          data: {
            youtubeVideoUrl?: string;
            popup?: typeof popup;
            footer?: typeof footer;
            legalPages?: typeof legalPages;
          } | null;
        }>('/admin/settings');
        const data = res.data.data;
        if (data) {
          setYoutubeVideoUrl(data.youtubeVideoUrl || '');
          if (data.popup) setPopup(data.popup);
          if (data.footer) setFooter(data.footer);
          if (data.legalPages) setLegalPages(data.legalPages);
        }
      } catch (err) {
        setError(extractApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const invalid =
    hasBlankBilingualFields([
      popup.title_en,
      popup.title_bn,
      popup.description_en,
      popup.description_bn,
      popup.ctaText_en,
      popup.ctaText_bn,
      footer.about_en,
      footer.about_bn,
      footer.address_en,
      footer.address_bn,
      footer.copyright_en,
      footer.copyright_bn,
      legalPages.privacyPolicy_en,
      legalPages.privacyPolicy_bn,
      legalPages.termsConditions_en,
      legalPages.termsConditions_bn,
    ]) ||
    !footer.email.trim() ||
    !footer.phone.trim() ||
    footer.socialLinks.some((s) => !s.platform.trim() || !s.url.trim() || !s.icon.trim());

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setSaving(true);
    setError(null);
    setSavedMsg(false);
    try {
      await apiClient.put('/admin/settings', {
        youtubeVideoUrl,
        popup,
        footer,
        legalPages,
      });
      setSavedMsg(true);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading site controls...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">Site Controls</h1>
          <p className="text-sm text-slate-500">
            Manage First-Visit Popup, Homepage YouTube Video, Footer & Social Links, and Legal
            Pages.
          </p>
        </div>
        <Button
          type="submit"
          disabled={saving || invalid}
          className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold"
        >
          <Save className="mr-2 h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Site Controls'}
        </Button>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> Site settings saved successfully.
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* YouTube Featured Video */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg">Homepage Featured YouTube Video</CardTitle>
        </CardHeader>
        <CardContent>
          <Label>YouTube Video URL</Label>
          <Input
            className="mt-1.5"
            placeholder="https://www.youtube.com/watch?v=..."
            value={youtubeVideoUrl}
            onChange={(e) => setYoutubeVideoUrl(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* First-Visit Popup Modal */}
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">First-Visit Popup Modal</CardTitle>
          <div className="flex items-center gap-2">
            <Label>Enabled</Label>
            <Switch
              checked={popup.isActive}
              onCheckedChange={(v) => setPopup({ ...popup, isActive: v })}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <BilingualFieldPair
            label="Popup Title"
            enValue={popup.title_en}
            bnValue={popup.title_bn}
            onEnChange={(v) => setPopup({ ...popup, title_en: v })}
            onBnChange={(v) => setPopup({ ...popup, title_bn: v })}
          />
          <BilingualFieldPair
            label="Popup Description"
            enValue={popup.description_en}
            bnValue={popup.description_bn}
            onEnChange={(v) => setPopup({ ...popup, description_en: v })}
            onBnChange={(v) => setPopup({ ...popup, description_bn: v })}
            multiline
          />
          <BilingualFieldPair
            label="CTA Button Text"
            enValue={popup.ctaText_en}
            bnValue={popup.ctaText_bn}
            onEnChange={(v) => setPopup({ ...popup, ctaText_en: v })}
            onBnChange={(v) => setPopup({ ...popup, ctaText_bn: v })}
          />
          <div className="space-y-1.5">
            <Label>CTA Link</Label>
            <Input
              value={popup.ctaLink}
              onChange={(e) => setPopup({ ...popup, ctaLink: e.target.value })}
              placeholder="/donate"
            />
          </div>
          <ImageCropUploadField
            label="Popup Image (Optional, 4:3)"
            value={popup.imageUrl}
            onChange={(url) => setPopup({ ...popup, imageUrl: url })}
            aspect={4 / 3}
          />
        </CardContent>
      </Card>

      {/* Footer & Left-Aligned Social Links */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg">Footer & Social Media Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <BilingualFieldPair
            label="Footer About"
            enValue={footer.about_en}
            bnValue={footer.about_bn}
            onEnChange={(v) => setFooter({ ...footer, about_en: v })}
            onBnChange={(v) => setFooter({ ...footer, about_bn: v })}
            multiline
          />
          <BilingualFieldPair
            label="Office Address"
            enValue={footer.address_en}
            bnValue={footer.address_bn}
            onEnChange={(v) => setFooter({ ...footer, address_en: v })}
            onBnChange={(v) => setFooter({ ...footer, address_bn: v })}
          />
          <BilingualFieldPair
            label="Copyright Text"
            enValue={footer.copyright_en}
            bnValue={footer.copyright_bn}
            onEnChange={(v) => setFooter({ ...footer, copyright_en: v })}
            onBnChange={(v) => setFooter({ ...footer, copyright_bn: v })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Contact Email *</Label>
              <Input
                type="email"
                value={footer.email}
                onChange={(e) => setFooter({ ...footer, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Contact Phone *</Label>
              <Input
                value={footer.phone}
                onChange={(e) => setFooter({ ...footer, phone: e.target.value })}
              />
            </div>
          </div>

          {/* Social Links */}
          <div className="space-y-2 rounded-lg border p-3.5">
            <div className="flex items-center justify-between">
              <Label>Left-Aligned Footer Social Links</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setFooter({
                    ...footer,
                    socialLinks: [
                      ...footer.socialLinks,
                      { platform: 'Facebook', url: 'https://facebook.com/', icon: 'facebook' },
                    ],
                  })
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add Social Link
              </Button>
            </div>
            {footer.socialLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-7 items-center">
                <Input
                  className="sm:col-span-2"
                  placeholder="Platform (e.g. Facebook)"
                  value={link.platform}
                  onChange={(e) => {
                    const next = [...footer.socialLinks];
                    next[idx] = { ...next[idx], platform: e.target.value };
                    setFooter({ ...footer, socialLinks: next });
                  }}
                />
                <Input
                  className="sm:col-span-3"
                  placeholder="https://..."
                  value={link.url}
                  onChange={(e) => {
                    const next = [...footer.socialLinks];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setFooter({ ...footer, socialLinks: next });
                  }}
                />
                <Input
                  className="sm:col-span-1"
                  placeholder="Icon"
                  value={link.icon}
                  onChange={(e) => {
                    const next = [...footer.socialLinks];
                    next[idx] = { ...next[idx], icon: e.target.value };
                    setFooter({ ...footer, socialLinks: next });
                  }}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() =>
                    setFooter({
                      ...footer,
                      socialLinks: footer.socialLinks.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <X className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Legal Pages */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg">Legal Pages (Privacy Policy & Terms)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <BilingualFieldPair
            label="Privacy Policy"
            enValue={legalPages.privacyPolicy_en}
            bnValue={legalPages.privacyPolicy_bn}
            onEnChange={(v) => setLegalPages({ ...legalPages, privacyPolicy_en: v })}
            onBnChange={(v) => setLegalPages({ ...legalPages, privacyPolicy_bn: v })}
            multiline
            rows={5}
          />
          <BilingualFieldPair
            label="Terms & Conditions"
            enValue={legalPages.termsConditions_en}
            bnValue={legalPages.termsConditions_bn}
            onEnChange={(v) => setLegalPages({ ...legalPages, termsConditions_en: v })}
            onBnChange={(v) => setLegalPages({ ...legalPages, termsConditions_bn: v })}
            multiline
            rows={5}
          />
        </CardContent>
      </Card>
    </form>
  );
}
