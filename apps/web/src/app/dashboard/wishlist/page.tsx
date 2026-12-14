'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ListingCard, type ListingSummary } from '@/components/listings/listing-card';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { useMarketplaceStore } from '@/store/use-marketplace-store';

export default function WishlistPage() {
  const { data: session } = useSession();
  const { wishlistIds, toggleWishlistLocal } = useMarketplaceStore();

  const { data: savedListings } = useQuery({
    queryKey: ['wishlist-listings'],
    queryFn: () => apiFetch<ListingSummary[]>('/listings/wishlist'),
    enabled: Boolean(session?.user),
  });

  const hasSaved = session?.user ? (savedListings?.length ?? 0) > 0 : wishlistIds.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-6">
      <h1 className="font-display text-4xl">Saved items</h1>
      {!hasSaved ? (
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-10 text-center space-y-3">
          <p className="text-sm text-[var(--hf-muted)]">You haven’t saved any listings yet.</p>
          <Link
            href="/explore"
            className="inline-block rounded-full bg-[var(--hf-primary)] px-5 py-2.5 text-sm font-semibold text-[#F8F6F1]"
          >
            Browse marketplace
          </Link>
        </div>
      ) : session?.user && savedListings ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {savedListings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {wishlistIds.map((id) => (
            <div
              key={id}
              className="flex items-center justify-between rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-4"
            >
              <Link href={`/listings/${id}`} className="text-sm font-semibold hover:underline">
                Listing ID: {id}
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlistLocal(id)}
                className="text-xs font-medium text-[var(--hf-accent)]"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
