'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, Heart, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Locale, pickText, t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Category } from '@/types/api';

interface NavbarProps {
  locale: Locale;
  navbarCategories: Category[];
}

export function Navbar({ locale, navbarCategories }: NavbarProps) {
  const dict = t(locale);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const switchLocale = (targetLocale: Locale) => {
    if (targetLocale === locale) return;
    const segments = pathname.split('/');
    if (segments[1] === 'en' || segments[1] === 'bn') {
      segments[1] = targetLocale;
    } else {
      segments.splice(1, 0, targetLocale);
    }
    const newPath = segments.join('/') || `/${targetLocale}`;
    const qs = searchParams.toString();
    router.push(qs ? `${newPath}?${qs}` : newPath);
  };

  const storyLinks = [
    { label: dict.nav.allStories, href: `/${locale}/stories` },
    { label: dict.nav.blogs, href: `/${locale}/stories?type=blog` },
    { label: dict.nav.milestone, href: `/${locale}/stories?type=milestone` },
    { label: dict.nav.mediaNews, href: `/${locale}/stories?type=media_news` },
    { label: dict.nav.awards, href: `/${locale}/stories?type=award` },
  ];

  const isActive = (href: string) => {
    if (href === `/${locale}`) return pathname === `/${locale}`;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        {/* Left: Organization Logo & Name */}
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2.5 shrink-0 focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3399ff] text-white shadow-sm">
            <svg
              viewBox="0 0 36 36"
              fill="none"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <circle cx="18" cy="10" r="4" fill="currentColor" />
              <path
                d="M10 26c0-4.4 3.6-8 8-8s8 3.6 8 8"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M6 19c2.5-2 5-2 7 0M23 19c2-2 4.5-2 7 0"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold leading-tight text-[#0F294A]">
              {dict.orgName}
            </span>
            <span className="text-[11px] font-semibold tracking-wider text-[#3399ff] uppercase">
              {dict.orgShort}
            </span>
          </div>
        </Link>

        {/* Center Menu (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          <Link
            href={`/${locale}`}
            className={cn(
              'px-3 py-2 text-sm font-semibold rounded-md transition-colors',
              isActive(`/${locale}`)
                ? 'text-[#3399ff] bg-[#eaf4ff]'
                : 'text-[#0F294A] hover:text-[#3399ff] hover:bg-slate-50'
            )}
          >
            {dict.nav.home}
          </Link>

          <Link
            href={`/${locale}/our-initiative`}
            className={cn(
              'px-3 py-2 text-sm font-semibold rounded-md transition-colors',
              isActive(`/${locale}/our-initiative`)
                ? 'text-[#3399ff] bg-[#eaf4ff]'
                : 'text-[#0F294A] hover:text-[#3399ff] hover:bg-slate-50'
            )}
          >
            {dict.nav.initiatives}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                'inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-md transition-colors outline-none',
                isActive(`/${locale}/stories`)
                  ? 'text-[#3399ff] bg-[#eaf4ff]'
                  : 'text-[#0F294A] hover:text-[#3399ff] hover:bg-slate-50'
              )}
            >
              {dict.nav.stories}
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {storyLinks.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href}>{item.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                'inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-md transition-colors outline-none',
                isActive(`/${locale}/focus-areas`)
                  ? 'text-[#3399ff] bg-[#eaf4ff]'
                  : 'text-[#0F294A] hover:text-[#3399ff] hover:bg-slate-50'
              )}
            >
              {dict.nav.focusAreas}
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[260px]">
              <DropdownMenuItem asChild>
                <Link href={`/${locale}/focus-areas`} className="font-semibold">
                  {dict.focusAreas.pageTitle}
                </Link>
              </DropdownMenuItem>
              {navbarCategories.map((cat) => (
                <DropdownMenuItem key={cat._id} asChild>
                  <Link href={`/${locale}/focus-areas/${cat.slug}`}>
                    {pickText(cat as unknown as Record<string, unknown>, 'name', locale)}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href={`/${locale}/get-involved`}
            className={cn(
              'px-3 py-2 text-sm font-semibold rounded-md transition-colors',
              isActive(`/${locale}/get-involved`)
                ? 'text-[#3399ff] bg-[#eaf4ff]'
                : 'text-[#0F294A] hover:text-[#3399ff] hover:bg-slate-50'
            )}
          >
            {dict.nav.getInvolved}
          </Link>
        </nav>

        {/* Right Utility: Language Switcher + Donate CTA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => switchLocale('en')}
              className={cn(
                'px-2.5 py-1.5 rounded transition-colors',
                locale === 'en'
                  ? 'bg-[#3399ff] text-white'
                  : 'text-[#0F294A] hover:text-[#3399ff]'
              )}
            >
              EN
            </button>
            <span className="px-1 text-slate-300">|</span>
            <button
              type="button"
              onClick={() => switchLocale('bn')}
              className={cn(
                'px-2.5 py-1.5 rounded transition-colors',
                locale === 'bn'
                  ? 'bg-[#3399ff] text-white'
                  : 'text-[#0F294A] hover:text-[#3399ff]'
              )}
            >
              বাং
            </button>
          </div>

          <Button asChild className="bg-[#3399ff] hover:bg-[#1a80e6] text-white font-semibold">
            <Link href={`/${locale}/donate`}>
              <Heart className="mr-1.5 h-4 w-4 fill-current" />
              {dict.nav.donate}
            </Link>
          </Button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => switchLocale('en')}
              className={cn(
                'px-2 py-1 rounded',
                locale === 'en' ? 'bg-[#3399ff] text-white' : 'text-[#0F294A]'
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLocale('bn')}
              className={cn(
                'px-2 py-1 rounded',
                locale === 'bn' ? 'bg-[#3399ff] text-white' : 'text-[#0F294A]'
              )}
            >
              বাং
            </button>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#0F294A] hover:bg-slate-50"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg">
          <Link
            href={`/${locale}`}
            onClick={() => setMobileOpen(false)}
            className="block rounded-md px-3 py-2 text-sm font-semibold text-[#0F294A] hover:bg-[#eaf4ff]"
          >
            {dict.nav.home}
          </Link>
          <Link
            href={`/${locale}/our-initiative`}
            onClick={() => setMobileOpen(false)}
            className="block rounded-md px-3 py-2 text-sm font-semibold text-[#0F294A] hover:bg-[#eaf4ff]"
          >
            {dict.nav.initiatives}
          </Link>

          <div className="space-y-1">
            <div className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              {dict.nav.stories}
            </div>
            {storyLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-5 py-1.5 text-sm font-medium text-[#0F294A] hover:bg-[#eaf4ff]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="space-y-1">
            <div className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              {dict.nav.focusAreas}
            </div>
            <Link
              href={`/${locale}/focus-areas`}
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-5 py-1.5 text-sm font-semibold text-[#0F294A] hover:bg-[#eaf4ff]"
            >
              {dict.focusAreas.pageTitle}
            </Link>
            {navbarCategories.map((cat) => (
              <Link
                key={cat._id}
                href={`/${locale}/focus-areas/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-5 py-1.5 text-sm font-medium text-[#0F294A] hover:bg-[#eaf4ff]"
              >
                {pickText(cat as unknown as Record<string, unknown>, 'name', locale)}
              </Link>
            ))}
          </div>

          <Link
            href={`/${locale}/get-involved`}
            onClick={() => setMobileOpen(false)}
            className="block rounded-md px-3 py-2 text-sm font-semibold text-[#0F294A] hover:bg-[#eaf4ff]"
          >
            {dict.nav.getInvolved}
          </Link>

          <Button asChild className="w-full bg-[#3399ff] hover:bg-[#1a80e6] text-white">
            <Link href={`/${locale}/donate`} onClick={() => setMobileOpen(false)}>
              <Heart className="mr-1.5 h-4 w-4 fill-current" />
              {dict.nav.donate}
            </Link>
          </Button>
        </div>
      )}
    </header>
  );
}
