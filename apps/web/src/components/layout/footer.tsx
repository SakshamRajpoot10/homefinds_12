import Image from 'next/image';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-[var(--hf-border)] bg-[var(--hf-surface-muted)]/60 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Image
              src="/brand/wordmark-light.svg"
              alt="HomeFinds"
              width={140}
              height={28}
              className="dark:hidden h-7 w-auto"
            />
            <Image
              src="/brand/wordmark-dark.svg"
              alt="HomeFinds"
              width={140}
              height={28}
              className="hidden dark:block h-7 w-auto"
            />
            <p className="text-sm text-[var(--hf-muted)] max-w-xs leading-relaxed">
              Circular Craft recommerce for thoughtful homes. Buy, rent, or donate quality pieces within your local community.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold mb-3">Marketplace</h3>
            <ul className="space-y-2 text-sm text-[var(--hf-muted)]">
              <li><Link href="/explore?type=sell" className="hover:text-[var(--hf-text)]">Buy Pre-Loved</Link></li>
              <li><Link href="/explore?type=rent" className="hover:text-[var(--hf-text)]">Rent Essentials</Link></li>
              <li><Link href="/explore?type=donate" className="hover:text-[var(--hf-text)]">Community Donations</Link></li>
              <li><Link href="/sell/new" className="hover:text-[var(--hf-text)]">List an Item</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold mb-3">Account & Trust</h3>
            <ul className="space-y-2 text-sm text-[var(--hf-muted)]">
              <li><Link href="/dashboard" className="hover:text-[var(--hf-text)]">Buyer & Seller Dashboard</Link></li>
              <li><Link href="/messages" className="hover:text-[var(--hf-text)]">Messages & Offers</Link></li>
              <li><Link href="/safety" className="hover:text-[var(--hf-text)]">Safe Meetup Guide</Link></li>
              <li><Link href="/about" className="hover:text-[var(--hf-text)]">About Circular Craft</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold mb-3">Standards</h3>
            <p className="text-sm text-[var(--hf-muted)] leading-relaxed">
              Verified profiles reflect genuine completed checks. Exact pickup addresses stay private until a request is accepted.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--hf-border)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--hf-muted)]">
          <p>© {new Date().getFullYear()} HomeFinds. Built for sustainable local living.</p>
          <div className="flex gap-5">
            <Link href="/safety" className="hover:text-[var(--hf-text)]">Trust & Safety</Link>
            <Link href="/about" className="hover:text-[var(--hf-text)]">About</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
