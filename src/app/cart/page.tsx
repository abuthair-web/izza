"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { BackButton } from "@/components/layout/BackButton";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/pricing";

export default function CartPage() {
  const {
    cart,
    isLoading,
    isMutating,
    updateItemQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [showPromo, setShowPromo] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    if (!promoCode.trim()) {
      setPromoError("Please enter a promo code.");
      return;
    }
    const res = await applyCoupon(promoCode.trim());
    if (!res.ok) {
      setPromoError(res.error || "Invalid promo code.");
    } else {
      setPromoCode("");
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse bg-stone" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-64 animate-pulse bg-stone lg:col-span-8" />
          <div className="h-64 animate-pulse bg-stone lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-tint-rose via-tint-plum to-tint-teal text-accent shadow-xs">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-4xl font-semibold text-ink">
          Your shopping bag is empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          Discover effortless dresses, co-ord sets, and handloom kurtas in the debut collection.
        </p>
        <Link
          href="/shop"
          className="izza-cta-gradient mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-full px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-10 lg:pb-16">
      <div className="mb-4">
        <BackButton fallbackHref="/shop" label="Back to Shop" />
      </div>
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="inline-flex items-center rounded-full bg-tint-rose px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
            Shopping Bag
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink">
            Your Selection ({cart.item_count})
          </h1>
        </div>
        <Link
          href="/shop"
          className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:border-accent hover:text-accent"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Cart Items List */}
        <div className="lg:col-span-7 xl:col-span-8">
          <ul className="divide-y divide-border border-b border-border">
            {cart.items.map((item) => (
              <li key={item.id} className="flex gap-4 py-6 sm:gap-6">
                <Link
                  href={`/products/${item.product_slug}`}
                  className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-stone sm:w-28"
                >
                  <Image
                    src={item.image_url}
                    alt={`${item.product_title} in ${item.color_name}`}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/products/${item.product_slug}`}
                          className="text-base font-medium text-ink hover:underline"
                        >
                          {item.product_title}
                        </Link>
                        <p className="mt-1 text-xs text-muted">
                          Size: <span className="font-medium text-ink">{item.size}</span>{" "}
                          · Color:{" "}
                          <span className="font-medium text-ink">{item.color_name}</span>
                        </p>
                        <p className="mt-1 text-xs text-muted tabular-nums">
                          Unit price: {formatINR(item.unit_price_paise)} (GST inclusive)
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.product_title}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center text-muted hover:text-danger disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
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
                        className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-white disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isMutating || item.quantity >= item.stock_count}
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.product_title}`}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-white disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-base font-semibold text-ink tabular-nums">
                        {formatINR(item.line_total_paise)}
                      </p>
                      {item.stock_count <= 5 && item.stock_count > 0 && (
                        <p className="text-[11px] text-accent">
                          Only {item.stock_count} available
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Sticky Order Summary */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-[0_18px_45px_-28px_rgba(92,34,104,0.22)] lg:sticky lg:top-28">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Order Summary
            </h2>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">
                  Subtotal ({cart.item_count}{" "}
                  {cart.item_count === 1 ? "item" : "items"})
                </span>
                <span className="font-medium text-ink tabular-nums">
                  {formatINR(cart.subtotal_paise)}
                </span>
              </div>

              {cart.discount_paise > 0 && (
                <div className="flex items-center justify-between text-success">
                  <span className="flex items-center gap-2">
                    Promo ({cart.coupon_code})
                    <button
                      type="button"
                      onClick={removeCoupon}
                      aria-label="Remove promo code"
                      className="inline-flex items-center text-muted hover:text-danger"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </span>
                  <span className="font-medium tabular-nums">
                    -{formatINR(cart.discount_paise)}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span className="font-medium text-ink tabular-nums">
                  {cart.shipping_paise === 0
                    ? "Complimentary"
                    : formatINR(cart.shipping_paise)}
                </span>
              </div>

              <div className="flex justify-between text-xs text-muted">
                <span>Included GST</span>
                <span className="tabular-nums">
                  {formatINR(cart.included_tax_paise)}
                </span>
              </div>

              <div className="border-t border-border pt-4 flex justify-between text-base font-semibold text-ink">
                <span>Total (GST-Inclusive)</span>
                <span className="tabular-nums">{formatINR(cart.total_paise)}</span>
              </div>
            </div>

            {/* Collapsed "Have a promo code?" toggle */}
            <div className="mt-5 border-t border-border pt-4">
              {!showPromo && !cart.coupon_code ? (
                <button
                  type="button"
                  onClick={() => setShowPromo(true)}
                  className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-ink underline underline-offset-4 hover:text-accent"
                >
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Have a promo code?</span>
                </button>
              ) : !cart.coupon_code ? (
                <form onSubmit={handleApplyPromo} className="space-y-2">
                  <label
                    htmlFor="cart-promo-input"
                    className="block text-xs font-medium text-ink"
                  >
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="cart-promo-input"
                      type="text"
                      value={promoCode}
                      onChange={(e) => {
                        setPromoCode(e.target.value.toUpperCase());
                        setPromoError(null);
                      }}
                      placeholder="e.g. IZZA10"
                      className="h-11 flex-1 rounded-full border border-border bg-canvas px-4 text-sm uppercase text-ink placeholder:normal-case placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isMutating}
                      className="min-h-[44px] rounded-full bg-plum px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent disabled:opacity-40"
                    >
                      Apply
                    </button>
                  </div>
                  {promoError && (
                    <p role="alert" className="text-xs text-danger">
                      {promoError}
                    </p>
                  )}
                </form>
              ) : null}
            </div>

            <Link
              href="/checkout"
              className="izza-cta-gradient mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-teal font-medium">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Razorpay Encrypted Online Checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky checkout CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-accent/20 bg-white/95 px-4 pt-3 pb-safe backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-muted">
              Total
            </p>
            <p className="text-base font-bold text-ink tabular-nums">
              {formatINR(cart.total_paise)}
            </p>
          </div>
          <Link
            href="/checkout"
            className="izza-cta-gradient flex min-h-[48px] flex-1 max-w-[230px] items-center justify-center rounded-full px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
          >
            Checkout Now
          </Link>
        </div>
      </div>
    </div>
  );
}
