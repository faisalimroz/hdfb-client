'use client';

import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface BilingualFieldPairProps {
  label: string;
  enValue: string;
  bnValue: string;
  onEnChange: (val: string) => void;
  onBnChange: (val: string) => void;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
}

export function BilingualFieldPair({
  label,
  enValue,
  bnValue,
  onEnChange,
  onBnChange,
  multiline = false,
  rows = 3,
  required = true,
}: BilingualFieldPairProps) {
  const enInvalid = required && !enValue.trim();
  const bnInvalid = required && !bnValue.trim();

  const FieldComp = multiline ? Textarea : Input;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
      <div className="space-y-1.5">
        <Label className="text-xs font-bold uppercase tracking-wide text-[#0F294A]">
          {label} (English) {required && <span className="text-red-500">*</span>}
        </Label>
        <FieldComp
          rows={multiline ? rows : undefined}
          value={enValue}
          onChange={(e) => onEnChange(e.target.value)}
          placeholder={`Enter ${label} in English`}
          className={cn(
            'bg-white',
            enInvalid && 'border-red-300 focus-visible:ring-red-400'
          )}
        />
        {enInvalid && (
          <p className="text-[11px] font-medium text-red-600">
            English {label} cannot be blank.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold uppercase tracking-wide text-[#0F294A]">
          {label} (বাংলা) {required && <span className="text-red-500">*</span>}
        </Label>
        <FieldComp
          rows={multiline ? rows : undefined}
          value={bnValue}
          onChange={(e) => onBnChange(e.target.value)}
          placeholder={`বাংলায় ${label} লিখুন`}
          className={cn(
            'bg-white',
            bnInvalid && 'border-red-300 focus-visible:ring-red-400'
          )}
        />
        {bnInvalid && (
          <p className="text-[11px] font-medium text-red-600">
            Bangla {label} cannot be blank.
          </p>
        )}
      </div>
    </div>
  );
}

export function hasBlankBilingualFields(values: string[]): boolean {
  return values.some((v) => !v || !v.trim());
}
