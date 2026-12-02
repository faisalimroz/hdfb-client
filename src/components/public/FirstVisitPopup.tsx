'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { resolveMediaUrl } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { SitePopup } from '@/types/api';

const STORAGE_KEY = 'hdfb_first_visit_popup_seen';

interface FirstVisitPopupProps {
  locale: Locale;
  popup: SitePopup | null;
}

export function FirstVisitPopup({ locale, popup }: FirstVisitPopupProps) {
  const [open, setOpen] = useState(false);
  const dict = t(locale);

  useEffect(() => {
    if (!popup || !popup.isActive) return;
    try {
      const seen = window.localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        setOpen(true);
        window.localStorage.setItem(STORAGE_KEY, new Date().toISOString());
      }
    } catch {
      // Ignore storage failures
    }
  }, [popup]);

  if (!popup || !popup.isActive) return null;

  const title = pickText(popup as unknown as Record<string, unknown>, 'title', locale);
  const description = pickText(
    popup as unknown as Record<string, unknown>,
    'description',
    locale
  );
  const ctaText = pickText(popup as unknown as Record<string, unknown>, 'ctaText', locale);
  const rawLink = popup.ctaLink?.trim() || '/donate';
  const resolvedLink = rawLink.startsWith('http')
    ? rawLink
    : `/${locale}${rawLink.startsWith('/') ? rawLink : `/${rawLink}`}`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg p-0 overflow-hidden bg-white">
        {popup.imageUrl && (
          <div className="relative h-52 w-full bg-slate-100">
            <img
              src={resolveMediaUrl(popup.imageUrl)}
              alt={title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-6 space-y-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#0F294A]">{title}</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-slate-600 pt-1">
              {description}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {dict.common.close}
            </Button>
            {rawLink.startsWith('http') ? (
              <Button asChild className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
                <a
                  href={resolvedLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                >
                  {ctaText}
                </a>
              </Button>
            ) : (
              <Button asChild className="bg-[#3399ff] hover:bg-[#1a80e6] text-white">
                <Link href={resolvedLink} onClick={() => setOpen(false)}>
                  {ctaText}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
