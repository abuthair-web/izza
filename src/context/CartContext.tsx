"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, Info } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatINR } from "@/lib/pricing";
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

export type ToastVariant = "default" | "small" | "success";

interface ToastState {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface CartContextValue {
  cart: CartSummary;
  isLoading: boolean;
  isMutating: boolean;
  isDrawerOpen: boolean;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  dismissToast: () => void;
  showToast: (msg: string, variant?: ToastVariant) => void;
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
  const [toast, setToast] = useState<ToastState | null>(null);

  const { data: cart = EMPTY_CART, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
    staleTime: 30 * 1000,
  });

  useEffect(() => {
    if (!toast) return;
    const duration = toast.variant === "small" ? 2600 : 3500;
    const timer = setTimeout(() => setToast(null), duration);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "default") => {
      setToast({ id: Date.now(), message, variant });
    },
    []
  );

  const notifyIfShippingChanged = useCallback(
    (prevCart: CartSummary | undefined, nextCart: CartSummary) => {
      if (!prevCart || prevCart.item_count === 0 || nextCart.item_count === 0) {
        return;
      }
      if (prevCart.shipping_paise !== nextCart.shipping_paise) {
        const msg =
          nextCart.shipping_paise === 0
            ? "Shipping charge changed: Complimentary shipping"
            : `Shipping charge changed: ${formatINR(nextCart.shipping_paise)}`;
        showToast(msg, "small");
      }
    },
    [showToast]
  );

  const refreshCart = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["cart"] });
  }, [queryClient]);

  const addItem = useCallback(
    async (variantId: string, quantity = 1): Promise<boolean> => {
      setIsMutating(true);
      const prevCart = queryClient.getQueryData<CartSummary>(["cart"]);
      try {
        const res = await fetch("/api/cart/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variant_id: variantId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Unable to add item to bag.", "default");
          return false;
        }
        if (data.cart) {
          queryClient.setQueryData(["cart"], data.cart);
          if (data.cart.cart_id && typeof window !== "undefined") {
            localStorage.setItem("cart_id", data.cart.cart_id);
          }
          notifyIfShippingChanged(prevCart, data.cart as CartSummary);
        }
        setIsDrawerOpen(true);
        showToast("Product added to your bag", "success");
        return true;
      } catch {
        showToast("Network error while adding to bag. Please try again.");
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [notifyIfShippingChanged, queryClient, showToast]
  );

  const updateItemQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      setIsMutating(true);
      const prevCart = queryClient.getQueryData<CartSummary>(["cart"]);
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
          notifyIfShippingChanged(prevCart, data.cart as CartSummary);
        }
      } catch {
        showToast("Unable to update bag. Please try again.");
      } finally {
        setIsMutating(false);
      }
    },
    [notifyIfShippingChanged, queryClient, showToast]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      setIsMutating(true);
      const prevCart = queryClient.getQueryData<CartSummary>(["cart"]);
      try {
        const res = await fetch(`/api/cart/items/${itemId}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (res.ok && data.cart) {
          queryClient.setQueryData(["cart"], data.cart);
          if (
            prevCart &&
            data.cart.item_count > 0 &&
            prevCart.shipping_paise !== data.cart.shipping_paise
          ) {
            const shipMsg =
              data.cart.shipping_paise === 0
                ? "Removed from bag · Complimentary shipping"
                : `Removed from bag · Shipping ${formatINR(data.cart.shipping_paise)}`;
            showToast(shipMsg, "small");
          } else {
            showToast("Product removed from bag", "default");
          }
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
      const prevCart = queryClient.getQueryData<CartSummary>(["cart"]);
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
          const nextCart = data.cart as CartSummary;
          if (prevCart && prevCart.shipping_paise !== nextCart.shipping_paise) {
            showToast(
              `Code ${code.toUpperCase()} applied · Shipping ${nextCart.shipping_paise === 0 ? "Free" : formatINR(nextCart.shipping_paise)}`,
              "small"
            );
          } else {
            showToast(`Code ${code.toUpperCase()} applied`, "success");
          }
        } else {
          showToast(`Code ${code.toUpperCase()} applied`, "success");
        }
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
    const prevCart = queryClient.getQueryData<CartSummary>(["cart"]);
    try {
      const res = await fetch("/api/cart/coupon", { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.cart) {
        queryClient.setQueryData(["cart"], data.cart);
        notifyIfShippingChanged(prevCart, data.cart as CartSummary);
      }
    } finally {
      setIsMutating(false);
    }
  }, [notifyIfShippingChanged, queryClient]);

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
        toastMessage: toast?.message ?? null,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        dismissToast: () => setToast(null),
        showToast,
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
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed z-50 flex items-center gap-2.5 rounded-full shadow-xl transition-all ${
            toast.variant === "small"
              ? "bottom-24 left-1/2 -translate-x-1/2 bg-plum px-4 py-2 text-xs font-medium text-white sm:left-auto sm:right-5 sm:translate-x-0 lg:bottom-6"
              : "bottom-24 left-1/2 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 justify-between bg-ink px-4 py-3 text-xs font-medium text-white sm:left-auto sm:right-5 sm:w-auto sm:translate-x-0 lg:bottom-6"
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.variant === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
            ) : (
              <Info className="h-3.5 w-3.5 shrink-0 text-pink-300" aria-hidden="true" />
            )}
            <span>{toast.message}</span>
          </span>
          {toast.variant !== "small" && (
            <button
              type="button"
              onClick={() => setToast(null)}
              className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-white/80 underline underline-offset-2 hover:text-white"
              aria-label="Dismiss notification"
            >
              Close
            </button>
          )}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
