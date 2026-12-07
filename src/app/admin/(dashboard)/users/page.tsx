'use client';

import React, { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient, extractApiErrorMessage } from '@/lib/api';
import { showErrorToast, showSuccessToast } from '@/lib/toast';
import { formatDateLocalized } from '@/lib/utils';
import { AdminUser } from '@/types/api';

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Logged-in Superadmin Change Own Password
  const [ownPw, setOwnPw] = useState({ currentPassword: '', newPassword: '' });
  const [ownPwLoading, setOwnPwLoading] = useState(false);
  const [ownPwError, setOwnPwError] = useState<string | null>(null);
  const [ownPwSuccess, setOwnPwSuccess] = useState<string | null>(null);

  // Target Superadmin Password Update Modal
  const [pwTarget, setPwTarget] = useState<AdminUser | null>(null);
  const [targetNewPassword, setTargetNewPassword] = useState('');
  const [targetPwLoading, setTargetPwLoading] = useState(false);
  const [targetPwError, setTargetPwError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await apiClient.get<{ success: boolean; data: AdminUser[] }>('/admin/admins');
      setAdmins(res.data.data);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setCreating(true);
    try {
      await apiClient.post('/admin/admins', {
        ...form,
        role: 'superadmin',
      });
      setSuccess(`Superadmin account created for ${form.email}`);
      showSuccessToast(`Superadmin account created for ${form.email}`);
      setForm({ name: '', email: '', password: '' });
      await load();
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setError(msg);
      showErrorToast(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setOwnPwError(null);
    setOwnPwSuccess(null);
    setOwnPwLoading(true);
    try {
      await apiClient.patch('/admin/users/change-password', ownPw);
      setOwnPwSuccess('Your password has been updated successfully.');
      showSuccessToast('Your password has been updated successfully.');
      setOwnPw({ currentPassword: '', newPassword: '' });
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setOwnPwError(msg);
      showErrorToast(msg);
    } finally {
      setOwnPwLoading(false);
    }
  };

  const handleUpdateTargetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwTarget) return;
    const targetId = pwTarget._id || pwTarget.id;
    if (!targetId) return;

    setTargetPwError(null);
    setTargetPwLoading(true);
    try {
      await apiClient.patch(`/admin/users/${targetId}/password`, {
        newPassword: targetNewPassword,
      });
      setSuccess(`Password updated for ${pwTarget.email}`);
      showSuccessToast(`Password updated for ${pwTarget.email}`);
      setPwTarget(null);
      setTargetNewPassword('');
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setTargetPwError(msg);
      showErrorToast(msg);
    } finally {
      setTargetPwLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">Superadmin Users & Security</h1>
        <p className="text-sm text-slate-500">
          All administrators hold the single <code className="font-semibold">superadmin</code> role.
          Create accounts and update passwords securely.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          {/* Create Superadmin */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserPlus className="h-5 w-5 text-[#3399ff]" />
                Create New Superadmin
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                    {success}
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label>Full Name *</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Email Address *</Label>
                  <Input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Password (min 8 chars) *</Label>
                  <Input
                    type="password"
                    minLength={8}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-[#f8fbff] px-3 py-2 text-xs font-semibold text-[#0F294A]">
                  <ShieldCheck className="h-4 w-4 text-[#3399ff]" />
                  <span>Assigned Role: superadmin</span>
                </div>

                <Button
                  type="submit"
                  disabled={creating}
                  className="w-full bg-[#3399ff] hover:bg-[#1a80e6] text-white font-bold"
                >
                  {creating ? 'Creating...' : 'Create Superadmin'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Update Own Password */}
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-5 w-5 text-[#3399ff]" />
                Update My Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangeOwnPassword} className="space-y-4">
                {ownPwError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {ownPwError}
                  </div>
                )}
                {ownPwSuccess && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                    {ownPwSuccess}
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label>Current Password *</Label>
                  <Input
                    type="password"
                    required
                    value={ownPw.currentPassword}
                    onChange={(e) => setOwnPw({ ...ownPw, currentPassword: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>New Password (min 8 chars) *</Label>
                  <Input
                    type="password"
                    minLength={8}
                    required
                    value={ownPw.newPassword}
                    onChange={(e) => setOwnPw({ ...ownPw, newPassword: e.target.value })}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={ownPwLoading}
                  variant="navy"
                  className="w-full font-bold"
                >
                  {ownPwLoading ? 'Updating...' : 'Update My Password'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Superadmin Directory */}
        <Card className="lg:col-span-7 border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Security</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((a) => (
                  <tr key={a._id || a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-[#0F294A]">{a.name}</td>
                    <td className="px-4 py-3 text-slate-600">{a.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant="primary">{a.role}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {a.createdAt ? formatDateLocalized(a.createdAt, 'en') : '-'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setPwTarget(a);
                          setTargetNewPassword('');
                          setTargetPwError(null);
                        }}
                      >
                        <KeyRound className="mr-1.5 h-3.5 w-3.5 text-[#3399ff]" />
                        Update Password
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Update Selected User Password Dialog */}
      <Dialog open={Boolean(pwTarget)} onOpenChange={(open) => !open && setPwTarget(null)}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle>Update Password for {pwTarget?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateTargetPassword} className="space-y-4">
            {targetPwError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {targetPwError}
              </div>
            )}
            <p className="text-xs text-slate-500">{pwTarget?.email}</p>
            <div className="space-y-1.5">
              <Label>New Password (min 8 chars) *</Label>
              <Input
                type="password"
                minLength={8}
                required
                value={targetNewPassword}
                onChange={(e) => setTargetNewPassword(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPwTarget(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={targetPwLoading}
                className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
              >
                {targetPwLoading ? 'Saving...' : 'Save New Password'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
