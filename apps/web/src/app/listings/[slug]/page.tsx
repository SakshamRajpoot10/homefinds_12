'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Flag, Heart, MapPin, MessageSquare, ShieldCheck } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { useMarketplaceStore } from '@/store/use-marketplace-store';

interface ListingDetail {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  type: 'sell' | 'rent' | 'donate';
  price: string | number;
  condition: string;
  defectsDisclosure?: string;
  brand?: string;
  material?: string;
  dimensions?: string;
  city: string;
  pincode: string;
  status: string;
  media: Array<{ id: string; url: string; isVideo?: boolean }>;
  seller: {
    id: string;
    name: string;
    city?: string;
    emailVerified: boolean;
    isIdentityVerified: boolean;
  };
}

export default function ListingDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const { wishlistIds, toggleWishlistLocal } = useMarketplaceStore();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [offerMessage, setOfferMessage] = useState('');
  const [offeredPrice, setOfferedPrice] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading details');
  const [reportDetails, setReportDetails] = useState('');

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', slug],
    queryFn: () => apiFetch<ListingDetail>(`/listings/${slug}`),
  });

  const requestMutation = useMutation({
    mutationFn: () =>
      apiFetch('/requests', {
        method: 'POST',
        body: JSON.stringify({
          listingId: listing!.id,
          offeredPrice: offeredPrice ? Number(offeredPrice) : undefined,
          message: offerMessage || undefined,
        }),
      }),
    onSuccess: () => {
      toast.success('Request sent to seller');
      router.push('/dashboard');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const messageMutation = useMutation({
    mutationFn: () =>
      apiFetch('/conversations', {
        method: 'POST',
        body: JSON.stringify({
          listingId: listing!.id,
          initialMessage: `Hi, I am interested in "${listing!.title}". Is it still available?`,
        }),
      }),
    onSuccess: () => {
      router.push('/messages');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const wishlistMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ saved: boolean }>(`/listings/${listing!.id}/wishlist`, {
        method: 'POST',
      }),
    onSuccess: (res) => {
      toggleWishlistLocal(listing!.id);
      toast.success(res.saved ? 'Saved to wishlist' : 'Removed from wishlist');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const reportMutation = useMutation({
    mutationFn: () =>
      apiFetch('/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'LISTING',
          targetId: listing!.id,
          reason: reportReason,
          details: reportDetails,
        }),
      }),
    onSuccess: () => {
      toast.success('Report submitted for moderator review');
      setReportDetails('');
      setReportOpen(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    reportMutation.mutate();
  };

  if (isLoading) {
    return <div className="mx-auto max-w-6xl px-4 py-12">Loading listing details...</div>;
  }

  if (!listing) {
    return <div className="mx-auto max-w-6xl px-4 py-12">Listing not found.</div>;
  }

  const images = listing.media.length > 0 ? listing.media : [{ id: 'fallback', url: '/images/hero-living.jpg' }];
  const saved = wishlistIds.includes(listing.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--hf-border)] bg-[var(--hf-surface-muted)]">
            {images[selectedIdx]?.isVideo ? (
              <video
                src={images[selectedIdx].url}
                controls
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={images[selectedIdx]?.url}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                    selectedIdx === i ? 'border-[var(--hf-accent)]' : 'border-transparent'
                  }`}
                >
                  {img.isVideo ? (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--hf-primary)] text-xs font-semibold text-[#F8F6F1]">
                      Video
                    </div>
                  ) : (
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[var(--hf-secondary)] px-3 py-1 text-xs font-semibold uppercase text-[var(--hf-primary)]">
                {listing.type} · {listing.category}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (session?.user) {
                    wishlistMutation.mutate();
                  } else {
                    toggleWishlistLocal(listing.id);
                    toast.info('Saved locally. Sign in to sync your wishlist.');
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hf-border)] px-3 py-1.5 text-xs font-medium"
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-[var(--hf-accent)] text-[var(--hf-accent)]' : ''}`} />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl">{listing.title}</h1>
            <p className="text-2xl font-bold text-[var(--hf-primary)] dark:text-[#7AC4A8]">
              {listing.type === 'donate'
                ? 'Free (Donation)'
                : `₹${Number(listing.price).toLocaleString('en-IN')}`}
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs text-[var(--hf-muted)]">
              <MapPin className="h-3.5 w-3.5" />
              Approximate area: {listing.city} ({listing.pincode})
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-4 space-y-2 text-sm">
            <p className="leading-relaxed">{listing.description}</p>
            <div className="pt-2 grid grid-cols-2 gap-2 text-xs text-[var(--hf-muted)]">
              <div>Condition: <strong className="text-[var(--hf-text)]">{listing.condition}</strong></div>
              {listing.brand && <div>Brand: <strong className="text-[var(--hf-text)]">{listing.brand}</strong></div>}
              {listing.material && <div>Material: <strong className="text-[var(--hf-text)]">{listing.material}</strong></div>}
              {listing.dimensions && <div>Dimensions: <strong className="text-[var(--hf-text)]">{listing.dimensions}</strong></div>}
            </div>
            {listing.defectsDisclosure && (
              <p className="text-xs text-[var(--hf-accent)] pt-1">
                Disclosed wear: {listing.defectsDisclosure}
              </p>
            )}
          </div>

          {/* Seller Card */}
          <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">{listing.seller.name}</p>
              <p className="text-xs text-[var(--hf-muted)]">{listing.seller.city || 'Local neighbour'}</p>
            </div>
            {listing.seller.isIdentityVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D]">
                <ShieldCheck className="h-4 w-4" />
                Verified
              </span>
            )}
          </div>

          {/* Request / Message */}
          {session?.user ? (
            <div className="space-y-3 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-4">
              {listing.type !== 'donate' && (
                <input
                  type="number"
                  value={offeredPrice}
                  onChange={(e) => setOfferedPrice(e.target.value)}
                  placeholder="Optional offer price (₹)"
                  className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2 text-sm"
                />
              )}
              <textarea
                rows={2}
                value={offerMessage}
                onChange={(e) => setOfferMessage(e.target.value)}
                placeholder="Add pickup timing or a note for the seller..."
                className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={requestMutation.isPending || listing.status !== 'ACTIVE'}
                  onClick={() => requestMutation.mutate()}
                  className="rounded-full bg-[var(--hf-primary)] py-2.5 text-sm font-semibold text-[#F8F6F1] disabled:opacity-50"
                >
                  {listing.status === 'ACTIVE' ? 'Send request' : listing.status}
                </button>
                <button
                  type="button"
                  disabled={messageMutation.isPending}
                  onClick={() => messageMutation.mutate()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--hf-border)] py-2.5 text-sm font-semibold"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Message</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="w-full rounded-full bg-[var(--hf-primary)] py-3 text-sm font-semibold text-[#F8F6F1]"
            >
              Sign in to request or message seller
            </button>
          )}

          <Dialog open={reportOpen} onOpenChange={setReportOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs text-[var(--hf-muted)] hover:text-[var(--hf-text)]"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Report listing</span>
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>Report this listing</DialogTitle>
              <p className="mt-1 text-xs text-[var(--hf-muted)]">
                Reports are reviewed by HomeFinds moderators and triaged by AI safety rules.
              </p>
              {!session?.user ? (
                <div className="mt-4 space-y-3">
                  <p className="text-sm">Please sign in to submit a moderation report.</p>
                  <button
                    type="button"
                    onClick={() => router.push('/login')}
                    className="rounded-full bg-[var(--hf-primary)] px-5 py-2 text-xs font-semibold text-[#F8F6F1]"
                  >
                    Sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="mt-4 space-y-3">
                  <div className="space-y-1">
                    <label htmlFor="report-reason" className="text-xs font-semibold">Reason</label>
                    <select
                      id="report-reason"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3 py-2 text-sm"
                    >
                      <option value="Misleading details">Misleading details</option>
                      <option value="Suspected scam or fraud">Suspected scam or fraud</option>
                      <option value="Prohibited item">Prohibited item</option>
                      <option value="Duplicate or spam">Duplicate or spam</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="report-details" className="text-xs font-semibold">Details</label>
                    <textarea
                      id="report-details"
                      rows={3}
                      required
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Describe what seems wrong..."
                      className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={reportMutation.isPending}
                    className="w-full rounded-full bg-[var(--hf-primary)] py-2.5 text-sm font-semibold text-[#F8F6F1] disabled:opacity-50"
                  >
                    {reportMutation.isPending ? 'Submitting...' : 'Submit report'}
                  </button>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
