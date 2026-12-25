"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { CartSummary } from "@/types/commerce";

const EMPTY_CART: CartSummary = {
  cart_id: null,
  items: [],
  item_count: 0,
  subtotal_paise: 0,
  coupon_code: null,
  discount_paise: 0,
  shipping_paise: 0,
  included_tax_paise: 0,
  total_paise: 0,
  free_shipping_threshold_paise: 0,
  amount_to_free_shipping_paise: 0,
};

interface CartContextValue {
  cart: CartSummary;
  isLoading: boolean;
  isMutating: boolean;
  isDrawerOpen: boolean;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  dismissToast: () => void;
  addItem: (variantId: string, quantity?: number) => Promise<boolean>;
  updateItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => Promise<void>;
  clearCartAfterOrder: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

async function fetchCart(): Promise<CartSummary> {
  const res = await fetch("/api/cart", { cache: "no-store" });
  if (!res.ok) return EMPTY_CART;
  return (await res.json()) as CartSummary;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { data: cart = EMPTY_CART, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
    staleTime: 0,
  });

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const refreshCart = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["cart"] });
  }, [queryClient]);

  const addItem = useCallback(
    async (variantId: string, quantity = 1): Promise<boolean> => {
      setIsMutating(true);
      try {
        const res = await fetch("/api/cart/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variant_id: variantId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Unable to add item to bag.");
          return false;
        }
        if (data.cart) {
          queryClient.setQueryData(["cart"], data.cart);
          if (data.cart.cart_id && typeof window !== "undefined") {
            localStorage.setItem("cart_id", data.cart.cart_id);
          }
        }
        setIsDrawerOpen(true);
        showToast("Added to your bag");
        return true;
      } catch {
        showToast("Network error while adding to bag. Please try again.");
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [queryClient, showToast]
  );

  const updateItemQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      setIsMutating(true);
      try {
        const res = await fetch(`/api/cart/items/${itemId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Unable to update quantity.");
          return;
        }
        if (data.cart) {
          queryClient.setQueryData(["cart"], data.cart);
        }
      } catch {
        showToast("Unable to update bag. Please try again.");
      } finally {
        setIsMutating(false);
      }
    },
    [queryClient, showToast]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      setIsMutating(true);
      try {
        const res = await fetch(`/api/cart/items/${itemId}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (res.ok && data.cart) {
          queryClient.setQueryData(["cart"], data.cart);
          showToast("Removed from bag");
        }
      } catch {
        showToast("Unable to remove item.");
      } finally {
        setIsMutating(false);
      }
    },
    [queryClient, showToast]
  );

  const applyCoupon = useCallback(
    async (code: string): Promise<{ ok: boolean; error?: string }> => {
      setIsMutating(true);
      try {
        const res = await fetch("/api/cart/coupon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Invalid promo code." };
        }
        if (data.cart) {
          queryClient.setQueryData(["cart"], data.cart);
        }
        showToast(`Code ${code.toUpperCase()} applied`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Failed to verify promo code." };
      } finally {
        setIsMutating(false);
      }
    },
    [queryClient, showToast]
  );

  const removeCoupon = useCallback(async () => {
    setIsMutating(true);
    try {
      const res = await fetch("/api/cart/coupon", { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.cart) {
        queryClient.setQueryData(["cart"], data.cart);
      }
    } finally {
      setIsMutating(false);
    }
  }, [queryClient]);

  const clearCartAfterOrder = useCallback(async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("cart_id");
    }
    queryClient.setQueryData(["cart"], EMPTY_CART);
    await queryClient.invalidateQueries({ queryKey: ["cart"] });
    setIsDrawerOpen(false);
  }, [queryClient]);

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isMutating,
        isDrawerOpen,
        toastMessage,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        dismissToast: () => setToastMessage(null),
        addItem,
        updateItemQuantity,
        removeItem,
        applyCoupon,
        removeCoupon,
        clearCartAfterOrder,
        refreshCart,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-sm bg-ink px-4 py-3 text-sm text-white shadow-lg"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            Close
          </button>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
