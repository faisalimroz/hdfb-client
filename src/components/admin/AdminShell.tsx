'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Briefcase,
  Clock,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  SlidersHorizontal,
  Tag,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  clearAdminSession,
  getAdminSession,
  getRemainingSessionSeconds,
  StoredAdminSession,
} from '@/lib/adminSession';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard Overview', icon: LayoutDashboard },
  { href: '/admin/donors', label: 'Donors Directory', icon: Users },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/hero-slides', label: 'Hero Carousel', icon: SlidersHorizontal },
  { href: '/admin/projects', label: 'Projects & Initiatives', icon: FolderKanban },
  { href: '/admin/stories', label: 'Stories', icon: Newspaper },
  { href: '/admin/showcase', label: 'Partners, MoUs & Gallery', icon: Images },
  { href: '/admin/get-involved', label: 'Get Involved', icon: Briefcase },
  { href: '/admin/site-controls', label: 'Site Controls', icon: Settings },
  { href: '/admin/users', label: 'Admin Users', icon: UserPlus },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<StoredAdminSession | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(3600);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // Strict 1-hour (3600s) client-side session guard & countdown timer
  useEffect(() => {
    const current = getAdminSession();
    if (!current) {
      clearAdminSession();
      router.replace('/admin/login?expired=1');
      return;
    }
    setSession(current);
    setRemainingSec(getRemainingSessionSeconds());
    setReady(true);

    const timer = window.setInterval(() => {
      const rem = getRemainingSessionSeconds();
      setRemainingSec(rem);
      if (rem <= 0) {
        window.clearInterval(timer);
        clearAdminSession();
        router.replace('/admin/login?expired=1');
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [router]);

  const handleLogout = () => {
    clearAdminSession();
    router.replace('/admin/login');
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Verifying 1-hour admin session...
      </div>
    );
  }

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0F294A] text-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3399ff] font-extrabold text-sm">
            H
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">HDFB Admin Portal</div>
            {/* <div className="text-[11px] text-slate-300">CMS & Donations</div> */}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#3399ff] text-white shadow-sm'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="text-xs text-slate-300">
            <div className="font-semibold text-white truncate">{session?.admin.name}</div>
            <div className="truncate opacity-80">{session?.admin.email}</div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden rounded-md border border-slate-200 p-2 text-[#0F294A]"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link
              href="/en"
              target="_blank"
              className="text-xs font-semibold text-[#3399ff] hover:underline"
            >
              View Public Site →
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                remainingSec < 300
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-[#eaf4ff] text-[#1a80e6]'
              )}
              title="Strict 1-hour admin session remaining"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>
                Session: {mins}:{secs}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="lg:hidden text-red-600"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-slate-200 bg-[#0F294A] px-3 py-3 space-y-1 text-white">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
                    active ? 'bg-[#3399ff] text-white' : 'text-slate-200 hover:bg-white/10'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
