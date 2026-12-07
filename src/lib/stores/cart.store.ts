"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: Omit<CartItemDTO, "quantity">, quantity?: number) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
      setItems: (items) => set({ items }),

      addItem: (item, quantity = 1) => {
        if (item.stock <= 0) return;
        const current = get().items;
        const idx = current.findIndex(
          (i) => i.productId === item.productId && i.variant === item.variant
        );

        if (idx > -1) {
          const updated = [...current];
          const existing = updated[idx];
          const nextQty = Math.min(existing.quantity + quantity, item.stock);
          updated[idx] = { ...existing, quantity: Math.max(1, nextQty) };
          set({ items: updated });
        } else {
          const clamped = Math.min(Math.max(1, quantity), item.stock);
          set({ items: [...current, { ...item, quantity: clamped }] });
        }
      },

      removeItem: (productId, variant) => {
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        });
      },

      increaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((i) => {
            if (i.productId === productId && i.variant === variant) {
              const nextQty = Math.min(i.quantity + 1, i.stock);
              return { ...i, quantity: nextQty };
            }
            return i;
          }),
        });
      },

      decreaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((i) => {
            if (i.productId === productId && i.variant === variant) {
              return { ...i, quantity: Math.max(1, i.quantity - 1) };
            }
            return i;
          }),
        });
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "ecom-cart-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
