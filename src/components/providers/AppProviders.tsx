"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

function CartSyncManager() {
  const { data: session, status } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);

  const syncedUserIdRef = useRef<string | null>(null);
  const skipNextReplaceRef = useRef(false);

  // Merge guest cart with DB cart right after login
  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "unauthenticated") {
      syncedUserIdRef.current = null;
      return;
    }

    const userId = session?.user?.id;
    if (status === "authenticated" && userId && syncedUserIdRef.current !== userId) {
      syncedUserIdRef.current = userId;
      const guestItems = useCartStore.getState().items;

      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "merge",
          items: guestItems.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.items) {
            skipNextReplaceRef.current = true;
            setItems(data.items);
          }
        })
        .catch(() => {
          // Keep local cart if network fails
        });
    }
  }, [status, session?.user?.id, hasHydrated, setItems]);

  // Persist subsequent cart edits to DB while logged in
  useEffect(() => {
    if (!hasHydrated || status !== "authenticated" || !syncedUserIdRef.current) {
      return;
    }

    if (skipNextReplaceRef.current) {
      skipNextReplaceRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "replace",
          items: items.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      }).catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [items, status, hasHydrated]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
