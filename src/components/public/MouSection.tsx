import React from 'react';
import { Calendar, FileCheck2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { resolveMediaUrl } from '@/lib/api';
import { Locale, pickText, t } from '@/lib/i18n';
import { formatDateLocalized } from '@/lib/utils';
import { MoU } from '@/types/api';

interface MouSectionProps {
  locale: Locale;
  mous: MoU[];
}

export function MouSection({ locale, mous }: MouSectionProps) {
  const dict = t(locale);
  if (!mous || mous.length === 0) return null;

  return (
    <section className="bg-white py-16">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F294A]">
            {dict.home.mouTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">{dict.home.mouSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mous.map((mou) => {
            const title = pickText(mou as unknown as Record<string, unknown>, 'title', locale);
            const partnerName = pickText(
              mou as unknown as Record<string, unknown>,
              'partnerName',
              locale
            );
            const description = pickText(
              mou as unknown as Record<string, unknown>,
              'description',
              locale
            );

            return (
              <Card
                key={mou._id}
                className="overflow-hidden border-slate-200 bg-white transition hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  {mou.imageUrl ? (
                    <img
                      src={resolveMediaUrl(mou.imageUrl)}
                      alt={title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#eaf4ff]">
                      <FileCheck2 className="h-10 w-10 text-[#3399ff]" />
                    </div>
                  )}
                </div>
                <CardHeader className="pb-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#3399ff]">
                    {partnerName}
                  </div>
                  <CardTitle className="text-lg text-[#0F294A]">{title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {description}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-[#3399ff]" />
                    <span>
                      {dict.home.signedOn}: {formatDateLocalized(mou.signedDate, locale)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
