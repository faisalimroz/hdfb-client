'use client';

import React, { useMemo, useState } from 'react';
import { ProjectCard } from '@/components/public/ProjectCard';
import { Locale, pickText, t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Category, ProjectInitiative } from '@/types/api';

interface InitiativesExplorerProps {
  locale: Locale;
  projects: ProjectInitiative[];
  categories: Category[];
  initialType?: string;
  initialCategory?: string;
}

export function InitiativesExplorer({
  locale,
  projects,
  categories,
  initialType = 'all',
  initialCategory = 'all',
}: InitiativesExplorerProps) {
  const dict = t(locale);
  const [typeFilter, setTypeFilter] = useState<'all' | 'previous' | 'upcoming'>(
    initialType === 'previous' || initialType === 'upcoming' ? initialType : 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory || 'all');

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (categoryFilter !== 'all') {
        const catId =
          typeof p.category === 'object' && p.category !== null
            ? p.category._id
            : String(p.category);
        const catSlug =
          typeof p.category === 'object' && p.category !== null ? p.category.slug : '';
        if (catId !== categoryFilter && catSlug !== categoryFilter) return false;
      }
      return true;
    });
  }, [projects, typeFilter, categoryFilter]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-xl border border-slate-200 bg-[#f8fbff] p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: dict.initiatives.filterAll },
              { key: 'previous', label: dict.initiatives.filterPrevious },
              { key: 'upcoming', label: dict.initiatives.filterUpcoming },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
                typeFilter === tab.key
                  ? 'bg-[#3399ff] text-white shadow-sm'
                  : 'bg-white text-[#0F294A] border border-slate-200 hover:border-[#3399ff]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label={dict.initiatives.allCategories}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-[#0F294A] focus:outline-none focus:ring-2 focus:ring-[#3399ff]"
          >
            <option value="all">{dict.initiatives.allCategories}</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {pickText(cat as unknown as Record<string, unknown>, 'name', locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project._id} locale={locale} project={project} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 p-12 text-center text-slate-500">
          {dict.initiatives.empty}
        </div>
      )}
    </div>
  );
}
