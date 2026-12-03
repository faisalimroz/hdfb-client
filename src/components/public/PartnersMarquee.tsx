import React from 'react';
import { resolveMediaUrl } from '@/lib/api';
import { Locale, t } from '@/lib/i18n';
import { Partner } from '@/types/api';

interface PartnersMarqueeProps {
  locale: Locale;
  partners: Partner[];
}

export function PartnersMarquee({ locale, partners }: PartnersMarqueeProps) {
  const dict = t(locale);
  if (!partners || partners.length === 0) return null;

  const baseList =
    partners.length >= 5
      ? partners
      : Array.from({ length: Math.ceil(5 / partners.length) })
          .flatMap(() => partners)
          .slice(0, Math.max(5, partners.length));

  const duplicated = [...baseList, ...baseList];

  return (
    <section className="border-y border-slate-100 bg-[#f8fbff] py-14 overflow-hidden">
      <div className="container mx-auto px-4 mb-8 text-center">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
          {dict.home.partnersTitle}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          {dict.home.partnersSubtitle}
        </p>
      </div>

      {/* Smooth infinite left-to-right marquee (logo/image-only) */}
      <div className="relative w-full overflow-hidden">
        <div className="marquee-track flex w-max animate-marquee items-center gap-16 px-4">
          {duplicated.map((partner, idx) => (
            <div
              key={`${partner._id}-${idx}`}
              className="flex h-24 w-52 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#3399ff]"
            >
              <img
                src={resolveMediaUrl(partner.logoUrl)}
                alt="Partner logo"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
