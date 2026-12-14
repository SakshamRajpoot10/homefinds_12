'use client';

import { Compass, Heart, Home, MessageSquare, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/sell/new', label: 'List', icon: PlusCircle },
  { href: '/messages', label: 'Inbox', icon: MessageSquare },
  { href: '/dashboard/wishlist', label: 'Saved', icon: Heart },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--hf-border)] bg-[var(--hf-surface)]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-5 h-16">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                active ? 'text-[var(--hf-accent)]' : 'text-[var(--hf-muted)]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
