"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/pricing";

export function CartDrawer() {
  const {
    cart,
    isDrawerOpen,
    isMutating,
    closeDrawer,
    updateItemQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex h-dvh justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={closeDrawer}
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px] transition-opacity"
      />

      <div className="relative z-10 flex h-full w-[90%] max-w-md flex-col bg-surface shadow-2xl">
        <div className="izza-gradient-bar h-[3px] w-full shrink-0" aria-hidden="true" />
        <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-tint-rose/60 via-white to-tint-plum/50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tint-rose text-accent">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Your Bag ({cart.item_count})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:bg-tint-rose hover:text-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {cart.free_shipping_threshold_paise > 0 && cart.items.length > 0 && (
          <div className="border-b border-border bg-gradient-to-r from-tint-rose/60 via-tint-plum/45 to-tint-teal/65 px-5 py-3 text-xs text-muted">
            {cart.amount_to_free_shipping_paise > 0 ? (
              <p>
                Add{" "}
                <span className="font-bold text-ink tabular-nums">
                  {formatINR(cart.amount_to_free_shipping_paise)}
                </span>{" "}
                more for complimentary shipping.
              </p>
            ) : (
              <p className="font-semibold text-teal">
                Complimentary shipping unlocked on your order.
              </p>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-tint-rose via-tint-plum to-tint-teal text-accent shadow-xs">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="font-display text-2xl font-semibold text-ink">Your bag is empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-muted">
                Explore effortless dresses, co-ord sets, and handloom kurtas tailored for every day.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="izza-cta-gradient mt-6 inline-flex min-h-[46px] items-center justify-center rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.product_slug}`}
                    onClick={closeDrawer}
                    className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-xl border border-border/70 bg-stone"
                  >
                    <Image
                      src={item.image_url}
                      alt={`${item.product_title} in ${item.color_name}`}
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.product_slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-medium text-ink hover:underline line-clamp-2"
                        >
                          {item.product_title}
                        </Link>
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.product_title} from bag`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center text-muted hover:text-danger disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-xs text-muted">
                        Size: <span className="text-ink">{item.size}</span> · Color:{" "}
                        <span className="text-ink">{item.color_name}</span>
                      </p>
                      <p className="mt-1 text-xs text-muted tabular-nums">
                        {formatINR(item.unit_price_paise)} each
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-border bg-canvas">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() =>
                            item.quantity <= 1
                              ? removeItem(item.id)
                              : updateItemQuantity(item.id, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${item.product_title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-white disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span
                          className="w-7 text-center text-xs font-semibold tabular-nums"
                          aria-label={`Quantity ${item.quantity}`}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isMutating || item.quantity >= item.stock_count}
                          onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.product_title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-white disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-ink tabular-nums">
                        {formatINR(item.line_total_paise)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-border bg-gradient-to-b from-white to-tint-rose/40 px-5 py-4 pb-safe">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal (GST-inclusive)</span>
              <span className="font-bold text-ink tabular-nums">
                {formatINR(cart.subtotal_paise)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Promo codes and final summary confirmed at checkout.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="izza-cta-gradient flex min-h-[48px] w-full items-center justify-center rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                Checkout with Razorpay
              </Link>
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-plum/30 bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-plum transition hover:bg-tint-plum"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
