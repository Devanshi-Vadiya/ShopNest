"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
      add: (productId) => {
        const current = get().productIds;
        if (!current.includes(productId)) {
          set({ productIds: [...current, productId] });
        }
      },
      remove: (productId) => {
        set({
          productIds: get().productIds.filter((id) => id !== productId),
        });
      },
      toggle: (productId) => {
        const current = get().productIds;
        if (current.includes(productId)) {
          set({ productIds: current.filter((id) => id !== productId) });
        } else {
          set({ productIds: [...current, productId] });
        }
      },
      isWishlisted: (productId) => get().productIds.includes(productId),
    }),
    {
      name: "ecom-wishlist-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
