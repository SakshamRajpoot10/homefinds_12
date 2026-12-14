'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Leaf, Repeat, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { ListingCard, type ListingSummary } from '@/components/listings/listing-card';
import { apiFetch } from '@/lib/api';

const CATEGORIES = [
  { name: 'Furniture', desc: 'Solid oak, walnut & timeless seating', href: '/explore?category=Furniture' },
  { name: 'Lighting', desc: 'Brass lamps, pendants & warm sconces', href: '/explore?category=Lighting' },
  { name: 'Kitchen & Dining', desc: 'Stoneware, cookware & table linens', href: '/explore?category=Kitchen+%26+Dining' },
  { name: 'Home Decor', desc: 'Ceramics, mirrors & woven textiles', href: '/explore?category=Home+Decor' },
];

export default function HomePage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['featured-listings'],
    queryFn: () => apiFetch<{ items: ListingSummary[] }>('/listings?limit=8&sort=newest'),
  });

  return (
    <div className="space-y-20 pb-16">
      {/* Editorial Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--hf-border)] bg-[var(--hf-secondary)]/60 px-3.5 py-1.5 text-xs font-semibold text-[var(--hf-primary)] dark:text-[var(--hf-text)]">
              <Leaf className="h-3.5 w-3.5 text-[var(--hf-accent)]" />
              <span>Circular Craft Recommerce · Buy · Rent · Donate</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[var(--hf-text)]">
              Thoughtful pieces for lived-in homes, passed on with care.
            </h1>

            <p className="text-base sm:text-lg text-[var(--hf-muted)] max-w-xl leading-relaxed">
              Discover curated pre-loved furniture, rent essentials for your stay, or donate quality pieces to neighbours nearby.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--hf-primary)] px-6 py-3 text-sm font-semibold text-[#F8F6F1] hover:opacity-90 transition-opacity"
              >
                <span>Browse marketplace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sell/new"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] px-6 py-3 text-sm font-semibold text-[var(--hf-text)] hover:bg-[var(--hf-surface-muted)] transition-colors"
              >
                <span>List an item</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--hf-border)] text-xs text-[var(--hf-muted)]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--hf-primary)] shrink-0" />
                <span>Verified trust & defect disclosure</span>
              </div>
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-[var(--hf-accent)] shrink-0" />
                <span>Buy, rent, or donate locally</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--hf-primary)] shrink-0" />
                <span>AI-assisted listing drafts</span>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--hf-border)] bg-[var(--hf-surface-muted)] shadow-sm">
              <Image
                src="/images/hero-living.jpg"
                alt="Sunlit living room with handcrafted oak armchair and ceramic vase"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Purposeful Bento: Three Ways to Circulate */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl">Three ways to circulate</h2>
            <p className="text-sm text-[var(--hf-muted)] mt-1">
              Every listing supports a transparent buyer–seller request and pickup workflow.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Link
            href="/explore?type=sell"
            className="group rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-6 hover:border-[var(--hf-primary)] transition-colors"
          >
            <span className="inline-block rounded-full bg-[var(--hf-primary)] px-3 py-1 text-xs font-semibold text-[#F8F6F1]">
              Buy
            </span>
            <h3 className="font-display text-2xl mt-4">Pre-loved craft</h3>
            <p className="mt-2 text-sm text-[var(--hf-muted)] leading-relaxed">
              Send an offer or reserve heirloom furniture, lighting, and decor from neighbours.
            </p>
          </Link>

          <Link
            href="/explore?type=rent"
            className="group rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-6 hover:border-[var(--hf-accent)] transition-colors"
          >
            <span className="inline-block rounded-full bg-[var(--hf-accent)] px-3 py-1 text-xs font-semibold text-[#F8F6F1]">
              Rent
            </span>
            <h3 className="font-display text-2xl mt-4">Flexible stays</h3>
            <p className="mt-2 text-sm text-[var(--hf-muted)] leading-relaxed">
              Rent desks, appliances, and home essentials by the day, week, or month.
            </p>
          </Link>

          <Link
            href="/explore?type=donate"
            className="group rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-secondary)]/50 p-6 hover:border-[var(--hf-primary)] transition-colors"
          >
            <span className="inline-block rounded-full bg-[var(--hf-surface)] px-3 py-1 text-xs font-semibold text-[var(--hf-primary)]">
              Donate
            </span>
            <h3 className="font-display text-2xl mt-4">Give forward</h3>
            <p className="mt-2 text-sm text-[var(--hf-muted)] leading-relaxed">
              Pass along functional household items for free to someone setting up their home.
            </p>
          </Link>
        </div>
      </section>

      {/* Curated Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl mb-6">Browse by room & craft</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-5 hover:bg-[var(--hf-surface-muted)]/60 transition-colors"
            >
              <h3 className="font-sans text-base font-semibold">{cat.name}</h3>
              <p className="mt-1 text-xs text-[var(--hf-muted)]">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Listings Feed */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-3xl sm:text-4xl">Recently listed</h2>
          <Link href="/explore" className="text-sm font-semibold text-[var(--hf-accent)] hover:underline">
            View all
          </Link>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface-muted)] animate-pulse"
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-8 text-center">
            <p className="text-sm font-medium">
              Live listings will appear here once the API & PostgreSQL database are connected.
            </p>
            <p className="mt-1 text-xs text-[var(--hf-muted)]">
              Check <code>/api/v1/health</code> or configure <code>DATABASE_URL</code> in <code>.env</code>.
            </p>
          </div>
        )}

        {data && data.items.length === 0 && (
          <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-10 text-center space-y-3">
            <h3 className="font-display text-2xl">No active listings yet</h3>
            <p className="text-sm text-[var(--hf-muted)]">
              Be the first to list a piece for sale, rent, or donation.
            </p>
            <Link
              href="/sell/new"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--hf-primary)] px-5 py-2.5 text-sm font-semibold text-[#F8F6F1]"
            >
              Create first listing
            </Link>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.items.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
