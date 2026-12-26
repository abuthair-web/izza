"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Lock,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BackButton } from "@/components/layout/BackButton";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { PaymentInformationStep } from "@/components/checkout/PaymentInformationStep";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { formatINR } from "@/lib/pricing";
import {
  clearShippingDraft,
  useShippingDraft,
} from "@/lib/checkout-draft";
import type { StoreSettings } from "@/types/commerce";

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailedResponse {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: { color?: string };
  modal?: {
    ondismiss?: () => void;
  };
  handler: (response: RazorpayHandlerResponse) => void;
}

interface RazorpayInstance {
  open: () => void;
  close?: () => void;
  on: (
    event: "payment.failed",
    handler: (resp: RazorpayFailedResponse) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface PaymentPageClientProps {
  settings: StoreSettings;
}

export function PaymentPageClient({ settings }: PaymentPageClientProps) {
  const router = useRouter();
  const {
    cart,
    isLoading,
    isMutating,
    applyCoupon,
    removeCoupon,
    clearCartAfterOrder,
  } = useCart();

  const { draft: shipping, ready: draftChecked } = useShippingDraft();
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<"RAZORPAY">("RAZORPAY");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [failedOrderNumber, setFailedOrderNumber] = useState<string | null>(null);

  const paymentHandledRef = useRef(false);

  const reportFailureInline = async (
    razorpayOrderId: string,
    orderNumber: string,
    reason: string
  ) => {
    if (paymentHandledRef.current) return;
    paymentHandledRef.current = true;
    setIsPaying(false);
    setFailedOrderNumber(orderNumber);
    setPaymentError(reason);

    try {
      await fetch("/api/checkout/fail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: razorpayOrderId,
          reason,
        }),
      });
    } catch {
      // Non-blocking audit call
    }
  };

  const handlePayNow = async () => {
    if (!shipping) {
      router.push("/checkout");
      return;
    }

    setPaymentError(null);
    setFailedOrderNumber(null);

    if (!settings.razorpay_enabled) {
      setPaymentError(
        "Online payments are temporarily paused. Please try again shortly."
      );
      return;
    }

    if (typeof window === "undefined" || typeof window.Razorpay !== "function") {
      setPaymentError(
        "Payment gateway is still initializing. Please wait a second and tap again."
      );
      return;
    }

    setIsPaying(true);
    paymentHandledRef.current = false;

    try {
      const createRes = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shipping),
      });

      const orderData = await createRes.json();

      if (!createRes.ok) {
        setPaymentError(
          orderData.error || "Unable to create your order. Please check your bag."
        );
        setIsPaying(false);
        return;
      }

      if (typeof window.Razorpay !== "function") {
        setPaymentError("Could not load Razorpay checkout. Please refresh.");
        setIsPaying(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: orderData.storeName || "IZZA",
        description: `Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: orderData.prefill?.name || shipping.full_name,
          email: orderData.prefill?.email || shipping.email,
          contact: orderData.prefill?.contact || shipping.phone,
        },
        theme: { color: "#8B1E5B" },
        modal: {
          ondismiss: () => {
            if (!paymentHandledRef.current) {
              void reportFailureInline(
                orderData.razorpayOrderId,
                orderData.orderNumber,
                "Payment window was closed before completion. You can retry payment anytime below."
              );
            }
          },
        },
        handler: async (response: RazorpayHandlerResponse) => {
          paymentHandledRef.current = true;
          try {
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.success) {
              setIsPaying(false);
              setFailedOrderNumber(orderData.orderNumber);
              setPaymentError(
                verifyData.error ||
                  "Payment signature verification failed. Please retry payment."
              );
              return;
            }

            clearShippingDraft();
            await clearCartAfterOrder();
            router.push(
              `/order-confirmation/${verifyData.orderNumber}?token=${encodeURIComponent(verifyData.accessToken)}`
            );
          } catch {
            setIsPaying(false);
            setFailedOrderNumber(orderData.orderNumber);
            setPaymentError(
              "Network error while confirming payment. If amount was debited, it will auto-refund in 5–7 days or you can retry below."
            );
          }
        },
      });

      rzp.on("payment.failed", (resp: RazorpayFailedResponse) => {
        const reason =
          resp?.error?.description ||
          resp?.error?.reason ||
          "Your bank or UPI app declined the payment. Please retry with another option.";
        rzp.close?.();
        void reportFailureInline(
          orderData.razorpayOrderId,
          orderData.orderNumber,
          reason
        );
      });

      rzp.open();
    } catch {
      setPaymentError(
        "Network error connecting to checkout. Please try again."
      );
      setIsPaying(false);
    }
  };

  if (isLoading || !draftChecked) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-14 animate-pulse rounded-full bg-surface-muted" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-3xl bg-surface-muted lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-3xl bg-surface-muted lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag
          className="mx-auto h-12 w-12 text-ink-muted"
          strokeWidth={1.3}
          aria-hidden="true"
        />
        <h1 className="mt-4 font-display text-3xl text-plum">
          Your shopping bag is empty
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Add styles from IZZA before completing payment.
        </p>
        <Link
          href="/shop"
          className="izza-btn-primary mt-6 inline-flex items-center justify-center rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em]"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  if (!shipping) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <MapPin
          className="mx-auto h-12 w-12 text-plum"
          strokeWidth={1.4}
          aria-hidden="true"
        />
        <h1 className="mt-4 font-display text-3xl font-semibold text-plum">
          Add your delivery details first
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Please enter your shipping address and mobile number before proceeding
          to payment.
        </p>
        <Link
          href="/checkout"
          className="izza-btn-primary mt-6 inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Enter Delivery Address
        </Link>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <div className="mx-auto max-w-6xl px-4 py-6 pb-32 sm:px-6 lg:px-8 lg:py-10 lg:pb-16">
        <div className="mb-4">
          <BackButton fallbackHref="/checkout" label="Back to Address" />
        </div>

        <CheckoutProgress currentStep={2} />

        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-plum sm:text-4xl">
              Review & Payment
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Step 2 of 3 — Confirm delivery address and complete Razorpay payment.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-teal px-3 py-1 text-xs font-semibold text-teal">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            256-Bit Encrypted Razorpay
          </span>
        </div>

        {paymentError && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-3 rounded-3xl border border-danger/40 bg-danger/10 p-4 text-sm text-danger sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">
                  Payment could not be completed
                  {failedOrderNumber ? ` (${failedOrderNumber})` : ""}
                </p>
                <p className="mt-0.5 text-xs text-ink/80">{paymentError}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handlePayNow}
                disabled={isPaying || isMutating || !settings.razorpay_enabled}
                className="izza-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold uppercase tracking-[0.12em] disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isPaying ? "Connecting…" : "Retry Payment"}</span>
              </button>
              <Link
                href="/cart"
                className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-surface px-4 text-xs font-semibold text-ink hover:border-plum"
              >
                Back to Bag
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {/* Amazon/Flipkart-style Delivery Address Review Card */}
            <section
              aria-label="Delivery address summary"
              className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-border pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tint-plum text-plum">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-ink sm:text-base">
                      Delivering to {shipping.full_name}
                    </h2>
                    <span className="inline-block rounded-full bg-tint-rose px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                      {shipping.address_type}
                    </span>
                  </div>
                </div>
                <Link
                  href="/checkout"
                  className="shrink-0 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-plum transition-colors hover:border-plum hover:bg-tint-plum"
                >
                  Change
                </Link>
              </div>

              <div className="mt-3.5 space-y-1.5 text-sm leading-relaxed text-ink-muted">
                <p className="text-ink">
                  {shipping.line1}
                  {shipping.line2 ? `, ${shipping.line2}` : ""}
                  {shipping.landmark ? ` (Near ${shipping.landmark})` : ""}
                </p>
                <p className="text-ink">
                  {shipping.city}, {shipping.state} — {shipping.postal_code}
                </p>
                <p className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                    +91 {shipping.phone}
                  </span>
                  <span>{shipping.email}</span>
                </p>
              </div>
            </section>

            {/* Razorpay Method Card */}
            <PaymentInformationStep
              razorpayEnabled={settings.razorpay_enabled}
              selectedMethod={selectedPaymentMethod}
              onSelectMethod={setSelectedPaymentMethod}
            />

            {/* Desktop Payment CTA */}
            <div className="hidden lg:block">
              <button
                type="button"
                onClick={handlePayNow}
                disabled={isPaying || isMutating || !settings.razorpay_enabled}
                className="izza-btn-primary inline-flex w-full items-center justify-center gap-2.5 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] transition-all disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>
                  {isPaying
                    ? "Opening Razorpay Checkout…"
                    : `Continue to Payment — ${formatINR(cart.total_paise)}`}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                Order ID is generated automatically upon successful payment confirmation.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <OrderSummary
              cart={cart}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={removeCoupon}
              isMutating={isMutating}
            />
          </div>
        </div>

        {/* Mobile sticky payment CTA with iPhone bottom Safari safe-area clearance */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pt-3 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.85rem))] shadow-[0_-8px_24px_rgba(32,18,28,0.08)] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-muted">
                Payable
              </p>
              <p className="text-base font-bold text-plum tabular-nums">
                {formatINR(cart.total_paise)}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePayNow}
              disabled={isPaying || isMutating || !settings.razorpay_enabled}
              className="izza-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
            >
              <span>
                {isPaying
                  ? "Connecting…"
                  : `Continue to Payment — ${formatINR(cart.total_paise)}`}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
