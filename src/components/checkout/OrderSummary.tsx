"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ChevronDown, Tag, X } from "lucide-react";
import type { CartSummary } from "@/types/commerce";
import { formatINR } from "@/lib/pricing";

interface OrderSummaryProps {
  cart: CartSummary;
  onApplyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onRemoveCoupon: () => Promise<void>;
  isMutating: boolean;
}

export function OrderSummary({
  cart,
  onApplyCoupon,
  onRemoveCoupon,
  isMutating,
}: OrderSummaryProps) {
  const promoInputId = useId();
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  const handleApply = async () => {
    setPromoError(null);
    if (!promoCode.trim()) return;
    const res = await onApplyCoupon(promoCode.trim());
    if (!res.ok) setPromoError(res.error || "Invalid promo code.");
    else setPromoCode("");
  };

  const summaryBody = (
    <>
      <ul className="divide-y divide-border">
        {cart.items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-stone">
              <Image
                src={item.image_url}
                alt={`${item.product_title} in ${item.color_name}`}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">
                {item.product_title}
              </p>
              <p className="text-xs text-muted">
                {item.size} · {item.color_name} · Qty {item.quantity}
              </p>
            </div>
            <span className="text-sm font-medium text-ink tabular-nums">
              {formatINR(item.line_total_paise)}
            </span>
          </li>
        ))}
      </ul>

      {/* Collapsed promo toggle */}
      <div className="mt-4 border-t border-border pt-4">
        {!showPromo && !cart.coupon_code ? (
          <button
            type="button"
            onClick={() => setShowPromo(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-ink underline underline-offset-4 hover:text-accent"
          >
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Have a promo code?</span>
          </button>
        ) : !cart.coupon_code ? (
          <div className="space-y-2">
            <div className="flex gap-2">
              <label htmlFor={promoInputId} className="sr-only">
                Promo code
              </label>
              <input
                id={promoInputId}
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value.toUpperCase());
                  setPromoError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleApply();
                  }
                }}
                placeholder="Promo code"
                className="h-11 flex-1 rounded-full border border-border bg-canvas px-4 text-sm uppercase text-ink placeholder:normal-case focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                disabled={isMutating}
                onClick={() => void handleApply()}
                className="min-h-[44px] rounded-full bg-plum px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-accent"
              >
                Apply
              </button>
            </div>
            {promoError && <p className="text-xs text-danger">{promoError}</p>}
          </div>
        ) : null}
      </div>

      {/* Price Breakdown */}
      <div className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Items Subtotal</span>
          <span className="font-medium text-ink tabular-nums">
            {formatINR(cart.subtotal_paise)}
          </span>
        </div>

        {cart.discount_paise > 0 && (
          <div className="flex items-center justify-between text-success">
            <span className="flex items-center gap-1.5">
              Discount ({cart.coupon_code})
              <button
                type="button"
                onClick={onRemoveCoupon}
                aria-label="Remove promo code"
                className="text-muted hover:text-danger"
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
          <span className="tabular-nums">{formatINR(cart.included_tax_paise)}</span>
        </div>

        <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-ink">
          <span>Amount Payable</span>
          <span className="text-accent tabular-nums">{formatINR(cart.total_paise)}</span>
        </div>
      </div>
    </>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_18px_45px_-28px_rgba(92,34,104,0.22)]">
      {/* Mobile collapsible header */}
      <button
        type="button"
        onClick={() => setMobileExpanded((prev) => !prev)}
        aria-expanded={mobileExpanded}
        className="flex min-h-[56px] w-full items-center justify-between bg-gradient-to-r from-tint-rose/60 via-white to-tint-plum/50 px-5 py-3 text-left lg:hidden"
      >
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-ink">
          <span>{mobileExpanded ? "Hide" : "Show"} Order Summary ({cart.item_count})</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${
              mobileExpanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </span>
        <span className="text-base font-bold text-accent tabular-nums">
          {formatINR(cart.total_paise)}
        </span>
      </button>

      {/* Mobile collapsible body */}
      {mobileExpanded && (
        <div className="border-t border-border px-5 py-4 lg:hidden">
          {summaryBody}
        </div>
      )}

      {/* Desktop always visible */}
      <div className="hidden p-6 lg:block">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Order Summary
        </h2>
        <div className="mt-3">{summaryBody}</div>
      </div>
    </div>
  );
}
