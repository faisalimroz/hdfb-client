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
  const iconClass = 'h-7 w-7 stroke-[1.6] text-white/95';
  if (key.includes('user') || key.includes('donor') || key.includes('people')) {
    return <Users className={iconClass} />;
  }
  if (key.includes('partner') || key.includes('hand')) {
    return <HeartHandshake className={iconClass} />;
  }
  if (key.includes('award') || key.includes('trophy')) {
    return <Award className={iconClass} />;
  }
  if (key.includes('globe') || key.includes('world')) {
    return <Globe className={iconClass} />;
  }
  return <Sparkles className={iconClass} />;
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

  const valueClass =
    'mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl [&_span]:text-white';

  if (!match) {
    return <div className={valueClass}>{rawValue}</div>;
  }

  return (
    <div ref={ref} className={valueClass}>
      {prefix}
      {(started ? displayNum : targetNum).toLocaleString('en-US')}
      {suffix}
    </div>
  );
}

export function ImpactCounters({ locale, stats }: ImpactCountersProps) {
  if (!stats || stats.length === 0) return null;

  return (
    <section className="bg-[#3399ff] py-10 md:py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-y-8 gap-x-6 sm:grid-cols-3 lg:flex lg:flex-nowrap lg:items-center lg:justify-between lg:gap-6">
          {stats.map((stat) => (
            <div key={stat._id} className="flex flex-col items-center text-center">
              {renderStatIcon(stat.icon)}
              <AnimatedStatValue rawValue={stat.value} />
              <p className="mt-1.5 text-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-white/90">
                {pickText(stat as unknown as Record<string, unknown>, 'label', locale)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
