'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Award, Globe, HeartHandshake, Sparkles, Users } from 'lucide-react';
import { Locale, pickText } from '@/lib/i18n';
import { ImpactStat } from '@/types/api';

interface ImpactCountersProps {
  locale: Locale;
  stats: ImpactStat[];
}

function renderStatIcon(iconName: string) {
  const key = iconName.toLowerCase();
  if (key.includes('user') || key.includes('donor') || key.includes('people')) {
    return <Users className="h-6 w-6 text-[#3399ff]" />;
  }
  if (key.includes('partner') || key.includes('hand')) {
    return <HeartHandshake className="h-6 w-6 text-[#3399ff]" />;
  }
  if (key.includes('award') || key.includes('trophy')) {
    return <Award className="h-6 w-6 text-[#3399ff]" />;
  }
  if (key.includes('globe') || key.includes('world')) {
    return <Globe className="h-6 w-6 text-[#3399ff]" />;
  }
  return <Sparkles className="h-6 w-6 text-[#3399ff]" />;
}

function AnimatedStatValue({ rawValue }: { rawValue: string }) {
  const match = rawValue.match(/^([^0-9]*)([0-9][0-9,]*)(.*)$/);
  const targetNum = match ? Number(match[2].replace(/,/g, '')) : 0;
  const prefix = match?.[1] ?? '';
  const suffix = match?.[3] ?? '';
  const [displayNum, setDisplayNum] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started || !targetNum) return;
    const duration = 1100;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(targetNum * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [started, targetNum]);

  if (!match) {
    return <div className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">{rawValue}</div>;
  }

  return (
    <div ref={ref} className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
      {prefix}
      {(started ? displayNum : targetNum).toLocaleString('en-US')}
      {suffix}
    </div>
  );
}

export function ImpactCounters({ locale, stats }: ImpactCountersProps) {
  if (!stats || stats.length === 0) return null;

  return (
    <section className="border-b border-slate-100 bg-white py-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat._id}
              className="flex flex-col items-center rounded-xl border border-slate-100 bg-[#f8fbff] p-6 text-center shadow-sm transition hover:border-[#3399ff]/40"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
                {renderStatIcon(stat.icon)}
              </div>
              <AnimatedStatValue rawValue={stat.value} />
              <p className="mt-1.5 text-sm font-semibold text-slate-600">
                {pickText(stat as unknown as Record<string, unknown>, 'label', locale)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
