'use client';

import { LISTING_CATEGORIES } from '@homefinds/shared';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { ListingCard, type ListingSummary } from '@/components/listings/listing-card';
import { apiFetch } from '@/lib/api';

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [type, setType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [pincode, setPincode] = useState(searchParams.get('pincode') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [aiSearch, setAiSearch] = useState(false);

  const queryString = new URLSearchParams({
    ...(type ? { type } : {}),
    ...(category ? { category } : {}),
    ...(q ? { q } : {}),
    ...(pincode ? { pincode } : {}),
    sort,
  }).toString();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['explore-listings', queryString, aiSearch, q],
    queryFn: () => {
      if (aiSearch && q.trim().length >= 2) {
        return apiFetch<{ items: ListingSummary[] }>('/ai/search', {
          method: 'POST',
          body: JSON.stringify({ query: q.trim(), limit: 12 }),
        });
      }
      return apiFetch<{ items: ListingSummary[]; total?: number }>(
        `/listings?${queryString}`,
      );
    },
  });

  const applyFilter = (next: Record<string, string>) => {
    const params = new URLSearchParams(queryString);
    for (const [k, v] of Object.entries(next)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    router.replace(`/explore?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl">Explore HomeFinds</h1>
          <p className="text-sm text-[var(--hf-muted)] mt-1">
            Filter by Buy, Rent, Donate, category, or postal/PIN code.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAiSearch((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              aiSearch
                ? 'bg-[var(--hf-accent)] text-[#F8F6F1]'
                : 'border border-[var(--hf-border)] bg-[var(--hf-surface)] text-[var(--hf-text)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Semantic Search</span>
          </button>
          {(['', 'sell', 'rent', 'donate'] as const).map((t) => (
            <button
              key={t || 'all'}
              type="button"
              onClick={() => {
                setType(t);
                applyFilter({ type: t });
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                type === t
                  ? 'bg-[var(--hf-primary)] text-[#F8F6F1]'
                  : 'border border-[var(--hf-border)] bg-[var(--hf-surface)] text-[var(--hf-text)]'
              }`}
            >
              {t === '' ? 'All' : t === 'sell' ? 'Buy' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Keyword or brand..."
          aria-label="Filter by keyword"
          className="rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2 text-sm"
        />

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            applyFilter({ category: e.target.value });
          }}
          aria-label="Filter by category"
          className="rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {LISTING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={pincode}
          onChange={(e) => setPincode(e.target.value)}
          placeholder="PIN / Postal code"
          aria-label="Filter by PIN code"
          className="rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2 text-sm"
        />

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            applyFilter({ sort: e.target.value });
          }}
          aria-label="Sort listings"
          className="rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2 text-sm"
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Most viewed</option>
        </select>

        <button
          type="button"
          onClick={() => applyFilter({ q, pincode })}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--hf-accent)] px-4 py-2 text-sm font-semibold text-[#F8F6F1] hover:opacity-90"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Apply filters</span>
        </button>
      </div>

      {/* Results */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-72 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface-muted)] animate-pulse"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-8 text-center text-sm text-[var(--hf-muted)]">
          Could not load listings right now. Ensure the Spring Boot API Gateway and PostgreSQL database are running.
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-10 text-center">
          <p className="font-display text-2xl">No matching listings found</p>
          <p className="text-sm text-[var(--hf-muted)] mt-1">
            Try clearing filters or broadening your PIN code search.
          </p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10">Loading explore...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
