'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

interface AnalyticsCounts {
  sellCount: number;
  rentCount: number;
  donateCount: number;
  usersCount: number;
  openReportsCount: number;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  city?: string | null;
  isSuspended: boolean;
  _count: { listings: number };
}

interface AdminReport {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  details: string;
  status: string;
  reporter: { name: string; email: string };
}

export default function AdminPage() {
  const queryClient = useQueryClient();

  const { data, isError, error } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => apiFetch<AnalyticsCounts>('/admin/analytics'),
  });

  const { data: users } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiFetch<AdminUser[]>('/admin/users'),
    enabled: Boolean(data),
  });

  const { data: reports } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: () => apiFetch<AdminReport[]>('/admin/reports'),
    enabled: Boolean(data),
  });

  const suspendMutation = useMutation({
    mutationFn: ({ id, suspended }: { id: string; suspended: boolean }) =>
      apiFetch(`/admin/users/${id}/suspend`, {
        method: 'PATCH',
        body: JSON.stringify({ suspended }),
      }),
    onSuccess: () => {
      toast.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'RESOLVED' | 'DISMISSED' }) =>
      apiFetch(`/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, resolution: `Marked ${status.toLowerCase()} by moderator` }),
      }),
    onSuccess: () => {
      toast.success('Report updated');
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-3">
        <ShieldAlert className="mx-auto h-10 w-10 text-[var(--hf-accent)]" />
        <h1 className="font-display text-3xl">Administrator Access Required</h1>
        <p className="text-sm text-[var(--hf-muted)]">
          {(error as Error).message || 'Sign in with an ADMIN account with 2FA enabled.'}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <h1 className="font-display text-4xl">Admin & Moderation Console</h1>
        <p className="text-sm text-[var(--hf-muted)]">
          Protected by RBAC + mandatory Two-Factor Authentication.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          { label: 'Buy Listings', value: data?.sellCount ?? '—' },
          { label: 'Rent Listings', value: data?.rentCount ?? '—' },
          { label: 'Donate Listings', value: data?.donateCount ?? '—' },
          { label: 'Registered Users', value: data?.usersCount ?? '—' },
          { label: 'Open Reports', value: data?.openReportsCount ?? '—' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5"
          >
            <p className="text-xs text-[var(--hf-muted)]">{stat.label}</p>
            <p className="font-display text-3xl mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Moderation Reports Queue */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Moderation Reports</h2>
        {!reports?.length ? (
          <p className="text-sm text-[var(--hf-muted)]">No reports in queue.</p>
        ) : (
          <div className="grid gap-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold">
                    {r.targetType} · {r.reason} ({r.status})
                  </p>
                  <p className="text-xs text-[var(--hf-muted)]">
                    Reported by {r.reporter.name}: {r.details}
                  </p>
                </div>
                {r.status === 'OPEN' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => resolveMutation.mutate({ id: r.id, status: 'RESOLVED' })}
                      className="rounded-full bg-[var(--hf-primary)] px-4 py-1.5 text-xs font-semibold text-[#F8F6F1]"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveMutation.mutate({ id: r.id, status: 'DISMISSED' })}
                      className="rounded-full border border-[var(--hf-border)] px-4 py-1.5 text-xs font-semibold"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Users Management */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Users</h2>
        {!users?.length ? (
          <p className="text-sm text-[var(--hf-muted)]">No users found.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--hf-border)] text-xs text-[var(--hf-muted)]">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Listings</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[var(--hf-border)] last:border-0">
                    <td className="p-3 font-medium">{u.name}</td>
                    <td className="p-3 text-xs text-[var(--hf-muted)]">{u.email}</td>
                    <td className="p-3 text-xs">{u.role}</td>
                    <td className="p-3 text-xs">{u._count.listings}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() =>
                          suspendMutation.mutate({ id: u.id, suspended: !u.isSuspended })
                        }
                        className="rounded-full border border-[var(--hf-border)] px-3 py-1 text-xs font-semibold"
                      >
                        {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
