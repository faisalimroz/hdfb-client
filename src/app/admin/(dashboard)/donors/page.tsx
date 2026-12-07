'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/toast';
import { formatBdt, formatDateLocalized } from '@/lib/utils';
import { Category, DonationRecord, PaginationInfo } from '@/types/api';

export default function AdminDonorsPage() {
  const [donors, setDonors] = useState<DonationRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('COMPLETED');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDonors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
        status: statusFilter,
      });
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter) params.set('category', categoryFilter);
      if (methodFilter) params.set('paymentMethod', methodFilter);

      const res = await apiClient.get<{
        success: boolean;
        data: DonationRecord[];
        pagination: PaginationInfo;
      }>(`/admin/donors?${params.toString()}`);

      setDonors(res.data.data);
      if (res.data.pagination) setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, methodFilter, statusFilter]);

  useEffect(() => {
    apiClient
      .get<{ success: boolean; data: Category[] }>('/admin/categories?limit=100')
      .then((res) => setCategories(res.data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    void loadDonors();
  }, [loadDonors]);

  const handleDownloadInvoice = async (transactionId: string) => {
    try {
      const res = await apiClient.get<Blob>(
        `/admin/donations/${encodeURIComponent(transactionId)}/invoice`,
        { responseType: 'blob' }
      );
      const blobUrl = window.URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `HDFB-Admin-Receipt-${transactionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
      showSuccessToast('PDF invoice downloaded.');
    } catch (err) {
      showErrorToast(extractApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">Donors Directory</h1>
        <p className="text-sm text-slate-500">
          Searchable and filterable list of donations with anonymity flag and admin PDF receipts.
        </p>
      </div>

      {/* Filters */}
      <Card className="border-slate-200">
        <CardContent className="p-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search name, mobile, or transaction ID..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              className="pl-9"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setPage(1);
              setCategoryFilter(e.target.value);
            }}
            className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name_en}
              </option>
            ))}
          </select>

          <select
            value={methodFilter}
            onChange={(e) => {
              setPage(1);
              setMethodFilter(e.target.value);
            }}
            className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">All Gateways</option>
            <option value="bkash">bKash</option>
            <option value="nagad">Nagad</option>
            <option value="bangla_qr">Bangla QR</option>
            <option value="sslcommerz">SSLCommerz</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="COMPLETED">COMPLETED</option>
            <option value="PENDING">PENDING</option>
            <option value="FAILED">FAILED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <Card className="border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Gateway</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                    Loading donations...
                  </td>
                </tr>
              ) : donors.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                    No matching donations found.
                  </td>
                </tr>
              ) : (
                donors.map((d) => {
                  const catName =
                    typeof d.category === 'object' && d.category
                      ? d.category.name_en
                      : 'N/A';
                  return (
                    <tr key={d.transactionId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F294A]">
                        {d.transactionId}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0F294A]">{d.donorName}</div>
                        {d.isAnonymous && (
                          <Badge variant="warning" className="mt-0.5 text-[10px]">
                            Anonymous Publicly
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{d.mobile}</td>
                      <td className="px-4 py-3 text-slate-700">{catName}</td>
                      <td className="px-4 py-3 uppercase text-xs font-semibold text-slate-600">
                        {d.paymentMethod}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#3399ff]">
                        {formatBdt(d.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            d.status === 'COMPLETED'
                              ? 'success'
                              : d.status === 'PENDING'
                                ? 'warning'
                                : 'destructive'
                          }
                        >
                          {d.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDateLocalized(d.paidAt || d.createdAt, 'en')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {d.status === 'COMPLETED' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadInvoice(d.transactionId)}
                          >
                            <Download className="mr-1.5 h-3.5 w-3.5 text-[#3399ff]" />
                            PDF
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
