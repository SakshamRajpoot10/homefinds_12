'use client';

import { Heart, MapPin, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useMarketplaceStore } from '@/store/use-marketplace-store';

export interface ListingSummary {
  id: string;
  slug: string;
  title: string;
  type: 'sell' | 'rent' | 'donate';
  price: number | string;
  rentPeriod?: 'DAY' | 'WEEK' | 'MONTH' | null;
  condition: string;
  city: string;
  pincode: string;
  media?: Array<{ url: string }>;
  seller?: {
    name: string;
    isIdentityVerified?: boolean;
  };
}

const CONDITION_LABELS: Record<string, string> = {
  NEW_WITH_TAGS: 'New with tags',
  LIKE_NEW: 'Like new',
  GOOD: 'Good',
  FAIR: 'Fair',
  FOR_PARTS: 'For parts',
};

const TYPE_STYLES: Record<string, string> = {
  sell: 'bg-[var(--hf-primary)] text-[#F8F6F1]',
  rent: 'bg-[var(--hf-accent)] text-[#F8F6F1]',
  donate: 'bg-[var(--hf-secondary)] text-[var(--hf-primary)]',
};

export function ListingCard({ listing }: { listing: ListingSummary }) {
  const { wishlistIds, toggleWishlistLocal } = useMarketplaceStore();
  const isSaved = wishlistIds.includes(listing.id);
  const cover = listing.media?.[0]?.url || '/images/hero-living.jpg';
  const numericPrice = Number(listing.price);

  return (
    <article className="group rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--hf-surface-muted)]">
        <Link href={`/listings/${listing.slug}`} className="block h-full w-full">
          <img
            src={cover}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${TYPE_STYLES[listing.type]}`}
        >
          {listing.type === 'donate' ? 'Donate · Free' : listing.type}
        </span>
        <button
          type="button"
          onClick={() => toggleWishlistLocal(listing.id)}
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--hf-surface)]/90 text-[var(--hf-text)] shadow-sm backdrop-blur-sm hover:scale-105 transition-transform"
        >
          <Heart
            className={`h-4 w-4 ${isSaved ? 'fill-[var(--hf-accent)] text-[var(--hf-accent)]' : ''}`}
          />
        </button>
      </div>

      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/listings/${listing.slug}`}
            className="font-sans text-sm font-semibold text-[var(--hf-text)] line-clamp-1 hover:text-[var(--hf-accent)]"
          >
            {listing.title}
          </Link>
          <span className="shrink-0 font-sans text-sm font-bold text-[var(--hf-primary)] dark:text-[#7AC4A8]">
            {listing.type === 'donate'
              ? 'Free'
              : `₹${numericPrice.toLocaleString('en-IN')}${
                  listing.type === 'rent' && listing.rentPeriod
                    ? `/${listing.rentPeriod.toLowerCase()}`
                    : ''
                }`}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--hf-muted)]">
          <span>{CONDITION_LABELS[listing.condition] || listing.condition}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {listing.city}
          </span>
        </div>

        {listing.seller && (
          <div className="pt-1 border-t border-[var(--hf-border)] flex items-center justify-between text-xs text-[var(--hf-muted)]">
            <span className="truncate">{listing.seller.name}</span>
            {listing.seller.isIdentityVerified && (
              <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
