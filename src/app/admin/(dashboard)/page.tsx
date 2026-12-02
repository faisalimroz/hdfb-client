'use client';

import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Briefcase, FolderKanban, HeartHandshake, Newspaper, Users, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { formatBdt } from '@/lib/utils';
import { DashboardStats } from '@/types/api';

const CHART_COLORS = ['#3399ff', '#0F294A', '#38bdf8', '#1d4ed8', '#0ea5e9', '#60a5fa'];

export default function AdminDashboardOverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.get<{ success: boolean; data: DashboardStats }>(
          '/admin/dashboard-stats'
        );
        setStats(res.data.data);
      } catch (err) {
        setError(extractApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading analytics overview...</div>;
  }

  if (error || !stats) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error || 'Unable to load dashboard stats'}
      </div>
    );
  }

  const categoryTotals = stats.donations.categoryWiseTotals;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">
          Aggregated funds and category-wise totals. Individual donor records are isolated in the
          Donors Directory.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-slate-200">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Total Funds Raised</p>
              <p className="mt-1 text-2xl font-extrabold text-[#3399ff]">
                {formatBdt(stats.donations.totalAmountBdt)}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {stats.donations.totalCompletedCount} completed donations
              </p>
            </div>
            <div className="rounded-xl bg-[#eaf4ff] p-3 text-[#3399ff]">
              <Wallet className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Projects</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0F294A]">
                {stats.counts.projects.published} / {stats.counts.projects.total}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Published / Total</p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 text-[#0F294A]">
              <FolderKanban className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Stories & Careers</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0F294A]">
                {stats.counts.stories} / {stats.counts.activeCareers}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Stories / Active Jobs</p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 text-[#0F294A]">
              <Newspaper className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Applications</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0F294A]">
                {stats.counts.volunteerApplications + stats.counts.jobApplications}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {stats.counts.volunteerApplications} Volunteers · {stats.counts.jobApplications} Jobs
              </p>
            </div>
            <div className="rounded-xl bg-[#eaf4ff] p-3 text-[#3399ff]">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category-Wise Donation Totals Cards */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-[#0F294A]">Category-Wise Donation Totals</h2>
        {categoryTotals.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryTotals.map((cat) => (
              <Card key={cat.categoryId} className="border-slate-200">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#0F294A]">{cat.name_en}</p>
                    <p className="truncate text-xs text-slate-500">{cat.name_bn}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      {cat.donationCount} donation(s)
                    </p>
                  </div>
                  <div className="text-right shrink-0 pl-3">
                    <span className="text-lg font-extrabold text-[#3399ff]">
                      {formatBdt(cat.totalAmount)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed border-slate-200">
            <CardContent className="p-6 text-center text-sm text-slate-500">
              No completed donations recorded yet.
            </CardContent>
          </Card>
        )}
      </div>

      {/* Bar Chart & Pie Chart */}
      {categoryTotals.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <HeartHandshake className="h-4 w-4 text-[#3399ff]" />
                Funds by Category (Bar Chart)
              </CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryTotals}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name_en" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => formatBdt(v)} />
                  <Bar dataKey="totalAmount" fill="#3399ff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Briefcase className="h-4 w-4 text-[#3399ff]" />
                Category Distribution (Pie Chart)
              </CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryTotals}
                    dataKey="totalAmount"
                    nameKey="name_en"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => entry.name_en}
                  >
                    {categoryTotals.map((entry, idx) => (
                      <Cell
                        key={entry.categoryId}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatBdt(v)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
