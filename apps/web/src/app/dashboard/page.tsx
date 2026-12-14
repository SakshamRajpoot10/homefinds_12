'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

interface RequestItem {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COUNTERED' | 'WITHDRAWN' | 'COMPLETED' | 'EXPIRED';
  offeredPrice?: string | number | null;
  message?: string | null;
  createdAt: string;
  listing: {
    id: string;
    title: string;
    slug: string;
    price: string | number;
    type: string;
    category: string;
  };
  buyer?: { name: string };
  seller?: { name: string };
}

interface MyListing {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  type: string;
  price: string | number;
  viewCount: number;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-[#B45309]/15 text-[#B45309]',
  ACCEPTED: 'bg-[#2563EB]/15 text-[#2563EB]',
  COMPLETED: 'bg-[#15803D]/15 text-[#15803D]',
  REJECTED: 'bg-[#B91C1C]/15 text-[#B91C1C]',
  WITHDRAWN: 'bg-[var(--hf-surface-muted)] text-[var(--hf-muted)]',
};

function DashboardContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'orders' | 'incoming' | 'listings') || 'orders';
  const [tab, setTab] = useState<'orders' | 'incoming' | 'listings'>(initialTab);

  useEffect(() => {
    const qTab = searchParams.get('tab');
    if (qTab === 'orders' || qTab === 'incoming' || qTab === 'listings') {
      setTab(qTab);
    }
  }, [searchParams]);

  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const { data: myListings } = useQuery({
    queryKey: ['my-listings'],
    queryFn: () => apiFetch<MyListing[]>('/listings/mine'),
    enabled: Boolean(session?.user),
  });

  const { data: madeRequests } = useQuery({
    queryKey: ['requests-made'],
    queryFn: () => apiFetch<RequestItem[]>('/requests/made'),
    enabled: Boolean(session?.user),
  });

  const { data: receivedRequests } = useQuery({
    queryKey: ['requests-received'],
    queryFn: () => apiFetch<RequestItem[]>('/requests/received'),
    enabled: Boolean(session?.user),
  });

  const respondMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'WITHDRAWN';
    }) =>
      apiFetch(`/requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      toast.success('Order / request updated');
      queryClient.invalidateQueries({ queryKey: ['requests-received'] });
      queryClient.invalidateQueries({ queryKey: ['requests-made'] });
      queryClient.invalidateQueries({ queryKey: ['my-listings'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl">Your HomeFinds Dashboard</h1>
        <p className="text-sm text-[var(--hf-muted)]">
          Sign in to view your orders, listings, and seller revenue.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-full bg-[var(--hf-primary)] px-6 py-3 text-sm font-semibold text-[#F8F6F1]"
        >
          Sign in
        </Link>
      </div>
    );
  }

  // Compute genuine seller metrics from real DB records
  const completedSales = (receivedRequests || []).filter((r) => r.status === 'COMPLETED');
  const totalRevenue = completedSales.reduce(
    (sum, r) => sum + Number(r.offeredPrice ?? r.listing.price ?? 0),
    0,
  );
  const pendingIncomingCount = (receivedRequests || []).filter((r) => r.status === 'PENDING').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Welcome, {session.user.name}</h1>
          <p className="text-sm text-[var(--hf-muted)]">
            Track your orders, manage listed items, and monitor completed revenue.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/dashboard/profile"
            className="rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] px-5 py-2.5 text-sm font-semibold"
          >
            Profile & Payouts
          </Link>
          <Link
            href="/sell/new"
            className="rounded-full bg-[var(--hf-primary)] px-5 py-2.5 text-sm font-semibold text-[#F8F6F1]"
          >
            + New listing
          </Link>
        </div>
      </div>

      {/* Real Metrics Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5">
          <p className="text-xs text-[var(--hf-muted)]">Completed Revenue</p>
          <p className="font-display text-3xl mt-1 text-[#15803D]">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5">
          <p className="text-xs text-[var(--hf-muted)]">My Orders (Buyer)</p>
          <p className="font-display text-3xl mt-1">{madeRequests?.length ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5">
          <p className="text-xs text-[var(--hf-muted)]">Pending Seller Requests</p>
          <p className="font-display text-3xl mt-1 text-[var(--hf-accent)]">
            {pendingIncomingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5">
          <p className="text-xs text-[var(--hf-muted)]">My Listed Items</p>
          <p className="font-display text-3xl mt-1">{myListings?.length ?? 0}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--hf-border)] pb-3">
        {[
          { key: 'orders', label: `My Orders & Requests (${madeRequests?.length ?? 0})` },
          { key: 'incoming', label: `Incoming Seller Requests (${receivedRequests?.length ?? 0})` },
          { key: 'listings', label: `My Listings & Revenue (${myListings?.length ?? 0})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as 'orders' | 'incoming' | 'listings')}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              tab === t.key
                ? 'bg-[var(--hf-primary)] text-[#F8F6F1]'
                : 'border border-[var(--hf-border)] bg-[var(--hf-surface)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Buyer Orders History */}
      {tab === 'orders' && (
        <section className="space-y-4">
          {!madeRequests?.length ? (
            <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-8 text-center space-y-3">
              <p className="text-sm text-[var(--hf-muted)]">You haven’t placed any orders or requests yet.</p>
              <Link
                href="/explore"
                className="inline-block rounded-full bg-[var(--hf-primary)] px-5 py-2 text-xs font-semibold text-[#F8F6F1]"
              >
                Explore items
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {madeRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link href={`/listings/${req.listing.slug}`} className="font-semibold hover:underline">
                        {req.listing.title}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[req.status] || 'bg-[var(--hf-surface-muted)]'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--hf-muted)]">
                      {req.listing.category} · Seller: {req.seller?.name} ·{' '}
                      {req.listing.type === 'donate'
                        ? 'Free'
                        : `₹${Number(req.offeredPrice ?? req.listing.price).toLocaleString('en-IN')}`}
                    </p>
                    {req.status === 'ACCEPTED' && (
                      <p className="text-xs text-[#2563EB] font-medium">
                        Reserved for you — coordinate pickup & UPI/cash handover in Messages.
                      </p>
                    )}
                  </div>

                  {req.status === 'PENDING' && (
                    <button
                      type="button"
                      onClick={() => respondMutation.mutate({ id: req.id, status: 'WITHDRAWN' })}
                      className="rounded-full border border-[var(--hf-border)] px-4 py-1.5 text-xs font-semibold"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Incoming Seller Requests */}
      {tab === 'incoming' && (
        <section className="space-y-4">
          {!receivedRequests?.length ? (
            <p className="text-sm text-[var(--hf-muted)]">No incoming buyer requests yet.</p>
          ) : (
            <div className="grid gap-4">
              {receivedRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link href={`/listings/${req.listing.slug}`} className="font-semibold hover:underline">
                        {req.listing.title}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[req.status] || 'bg-[var(--hf-surface-muted)]'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--hf-muted)]">
                      Buyer: {req.buyer?.name}
                      {req.offeredPrice ? ` · Offer: ₹${Number(req.offeredPrice).toLocaleString('en-IN')}` : ''}
                    </p>
                    {req.message && <p className="text-xs">{req.message}</p>}
                  </div>

                  {req.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => respondMutation.mutate({ id: req.id, status: 'ACCEPTED' })}
                        className="rounded-full bg-[#15803D] px-4 py-1.5 text-xs font-semibold text-white"
                      >
                        Accept & Reserve
                      </button>
                      <button
                        type="button"
                        onClick={() => respondMutation.mutate({ id: req.id, status: 'REJECTED' })}
                        className="rounded-full border border-[var(--hf-border)] px-4 py-1.5 text-xs font-semibold"
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  {req.status === 'ACCEPTED' && (
                    <button
                      type="button"
                      onClick={() => respondMutation.mutate({ id: req.id, status: 'COMPLETED' })}
                      className="rounded-full bg-[var(--hf-primary)] px-4 py-1.5 text-xs font-semibold text-[#F8F6F1]"
                    >
                      Confirm Payment & Complete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Seller Listings */}
      {tab === 'listings' && (
        <section className="space-y-4">
          {!myListings?.length ? (
            <p className="text-sm text-[var(--hf-muted)]">You haven’t listed any items yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {myListings.map((item) => (
                <Link
                  key={item.id}
                  href={`/listings/${item.slug}`}
                  className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5 space-y-2 hover:border-[var(--hf-primary)] transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase text-[var(--hf-accent)]">{item.type}</span>
                    <span className="text-[var(--hf-muted)]">{item.status}</span>
                  </div>
                  <p className="font-semibold truncate">{item.title}</p>
                  <p className="text-xs text-[var(--hf-muted)]">
                    {item.category} ·{' '}
                    {item.type === 'donate'
                      ? 'Free'
                      : `₹${Number(item.price).toLocaleString('en-IN')}`}{' '}
                    · {item.viewCount} views
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
