'use client';

import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  MessageSquare,
  Moon,
  Package,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { signOut, useSession } from '@/lib/auth-client';
import { useMarketplaceStore } from '@/store/use-marketplace-store';

export function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();
  const { city, theme, setTheme } = useMarketplaceStore();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    router.push(`/explore?${params.toString()}`);
  };

  const toggleTheme = () => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    setTheme(isCurrentlyDark ? 'light' : 'dark');
  };

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--hf-border)] bg-[var(--hf-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--hf-accent)] rounded-lg"
          >
            <Image
              src="/brand/wordmark-light.svg"
              alt="HomeFinds"
              width={156}
              height={32}
              className="dark:hidden h-8 w-auto"
              priority
            />
            <Image
              src="/brand/wordmark-dark.svg"
              alt="HomeFinds"
              width={156}
              height={32}
              className="hidden dark:block h-8 w-auto"
              priority
            />
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 text-sm font-medium">
            <Link href="/explore?type=sell" className="hover:text-[var(--hf-accent)] transition-colors">
              Buy
            </Link>
            <Link href="/explore?type=rent" className="hover:text-[var(--hf-accent)] transition-colors">
              Rent
            </Link>
            <Link href="/explore?type=donate" className="hover:text-[var(--hf-accent)] transition-colors">
              Donate
            </Link>
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md items-center">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--hf-muted)]" />
            <input
              id="navbar-search"
              name="q"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search oak chairs, brass lamps, ceramics..."
              aria-label="Search listings"
              className="w-full rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] py-2 pl-10 pr-4 text-sm text-[var(--hf-text)] placeholder:text-[var(--hf-muted)] focus:border-[var(--hf-primary)] focus:outline-none"
            />
          </div>
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/explore"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] px-3 py-1.5 text-xs font-medium text-[var(--hf-text)] hover:bg-[var(--hf-surface-muted)] transition-colors"
          >
            <MapPin className="h-3.5 w-3.5 text-[var(--hf-accent)]" />
            <span>{city}</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] text-[var(--hf-text)] hover:bg-[var(--hf-surface-muted)] transition-colors"
          >
            <Sun className="h-4 w-4 hidden dark:block" />
            <Moon className="h-4 w-4 block dark:hidden" />
          </button>

          <Link
            href="/sell/new"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[var(--hf-primary)] px-4 py-2 text-sm font-semibold text-[#F8F6F1] hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" />
            <span>List item</span>
          </Link>

          {session?.user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/messages"
                aria-label="Messages"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] hover:bg-[var(--hf-surface-muted)]"
              >
                <MessageSquare className="h-4 w-4" />
              </Link>

              {['ADMIN', 'SUPER_ADMIN', 'MODERATOR'].includes(
                String((session.user as { role?: string }).role || ''),
              ) && (
                <Link
                  href="/admin"
                  aria-label="Admin Console"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hf-border)] bg-[var(--hf-secondary)] text-[var(--hf-primary)]"
                >
                  <ShieldCheck className="h-4 w-4" />
                </Link>
              )}

              {/* Profile Dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] px-3 text-sm font-medium hover:bg-[var(--hf-surface-muted)] transition-colors"
                >
                  <User className="h-4 w-4 text-[var(--hf-primary)]" />
                  <span className="max-w-[110px] truncate">{session.user.name.split(' ')[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--hf-muted)]" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-2 shadow-lg z-50"
                  >
                    <div className="px-3 py-2 border-b border-[var(--hf-border)] mb-1">
                      <p className="text-sm font-semibold truncate">{session.user.name}</p>
                      <p className="text-xs text-[var(--hf-muted)] truncate">{session.user.email}</p>
                    </div>

                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-[var(--hf-surface-muted)]"
                    >
                      <User className="h-4 w-4 text-[var(--hf-muted)]" />
                      <span>My Profile & Payouts</span>
                    </Link>

                    <Link
                      href="/dashboard?tab=orders"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-[var(--hf-surface-muted)]"
                    >
                      <ShoppingBag className="h-4 w-4 text-[var(--hf-muted)]" />
                      <span>My Orders & Requests</span>
                    </Link>

                    <Link
                      href="/dashboard?tab=listings"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-[var(--hf-surface-muted)]"
                    >
                      <Package className="h-4 w-4 text-[var(--hf-muted)]" />
                      <span>My Listings & Revenue</span>
                    </Link>

                    <Link
                      href="/dashboard/wishlist"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-[var(--hf-surface-muted)]"
                    >
                      <Heart className="h-4 w-4 text-[var(--hf-muted)]" />
                      <span>Saved Wishlist</span>
                    </Link>

                    <Link
                      href="/safety"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-[var(--hf-surface-muted)]"
                    >
                      <Shield className="h-4 w-4 text-[var(--hf-muted)]" />
                      <span>Policies & Safe Meetup</span>
                    </Link>

                    <div className="my-1 border-t border-[var(--hf-border)]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#B91C1C]/10"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/wishlist"
                aria-label="Wishlist"
                className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] hover:bg-[var(--hf-surface-muted)]"
              >
                <Heart className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] px-4 py-2 text-sm font-medium hover:bg-[var(--hf-surface-muted)] transition-colors"
              >
                Sign in
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
