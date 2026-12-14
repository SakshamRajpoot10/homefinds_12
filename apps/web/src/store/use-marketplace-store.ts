'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MarketplaceState {
  city: string;
  pincode: string;
  wishlistIds: string[];
  theme: 'light' | 'dark' | 'system';
  setLocation: (city: string, pincode: string) => void;
  toggleWishlistLocal: (listingId: string) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useMarketplaceStore = create<MarketplaceState>()(
  persist(
    (set) => ({
      city: 'All Cities',
      pincode: '',
      wishlistIds: [],
      theme: 'light',
      setLocation: (city, pincode) => set({ city, pincode }),
      toggleWishlistLocal: (listingId) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.includes(listingId)
            ? state.wishlistIds.filter((id) => id !== listingId)
            : [...state.wishlistIds, listingId],
        })),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'homefinds-marketplace-v2' },
  ),
);
