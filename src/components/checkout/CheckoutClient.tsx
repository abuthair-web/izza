"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState } from "react";
import { Lock, ShoppingBag } from "lucide-react";
import { BackButton } from "@/components/layout/BackButton";
import type { Address, StoreSettings } from "@/types/commerce";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/pricing";
import { OrderSummary } from "./OrderSummary";
import { PaymentInformationStep } from "./PaymentInformationStep";
import {
  ShippingInformationStep,
  type ShippingFormValues,
} from "./ShippingInformationStep";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: Record<string, unknown>) => void) => void;
    };
  }
}

interface CheckoutClientProps {
  settings: StoreSettings;
  userEmail: string | null;
  userName: string | null;
  userPhone: string | null;
  savedAddresses: Address[];
}

export function CheckoutClient({
  settings,
  userEmail,
  userName,
  userPhone,
  savedAddresses,
}: CheckoutClientProps) {
  const router = useRouter();
  const {
    cart,
    isLoading,
    isMutating,
    applyCoupon,
    removeCoupon,
    clearCartAfterOrder,
  } = useCart();

  const defaultAddr =
    savedAddresses.find((a) => a.is_default) ?? savedAddresses[0] ?? null;

  const [values, setValues] = useState<ShippingFormValues>({
    email: userEmail ?? "",
    phone: (defaultAddr?.phone ?? userPhone ?? "").replace(/\D/g, "").slice(-10),
    full_name: defaultAddr?.full_name ?? userName ?? "",
    address_type: "Home",
    line1: defaultAddr?.line1 ?? "",
    line2: defaultAddr?.line2 ?? "",
    landmark: "",
    city: defaultAddr?.city ?? "",
    state: defaultAddr?.state ?? "Tamil Nadu",
    postal_code: defaultAddr?.postal_code ?? "",
    save_address: false,
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof ShippingFormValues, string>>
  >({});
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"RAZORPAY">("RAZORPAY");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const validateField = (
    field: keyof ShippingFormValues,
    val: string
  ): string | undefined => {
    switch (field) {
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
          ? undefined
          : "Enter a valid email address.";
      case "full_name":
        return val.trim().length >= 2 ? undefined : "Full name is required.";
      case "phone": {
        const clean = val.replace(/\D/g, "");
        return /^[6-9]\d{9}$/.test(clean)
          ? undefined
          : "Enter a valid 10-digit Indian mobile number (digits only).";
      }
      case "line1":
        return val.trim().length >= 4
          ? undefined
          : "Enter your street address / house number.";
      case "city":
        return val.trim().length >= 2 ? undefined : "City is required.";
      case "state":
        return val.trim().length >= 2 ? undefined : "Select your state.";
      case "postal_code":
        return /^\d{6}$/.test(val.trim())
          ? undefined
          : "Enter a valid 6-digit PIN code.";
      default:
        return undefined;
    }
  };

  const handleFieldChange = <K extends keyof ShippingFormValues>(
    field: K,
    value: ShippingFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field] && typeof value === "string") {
      const nextErr = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
  };

  const handleBlurField = (field: keyof ShippingFormValues) => {
    const val = values[field];
    if (typeof val === "string") {
      const err = validateField(field, val);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleSelectSavedAddress = (addr: Address) => {
    setValues((prev) => ({
      ...prev,
      full_name: addr.full_name,
      phone: addr.phone.replace(/\D/g, "").slice(-10),
      address_type: addr.label === "Work" ? "Work" : "Home",
      line1: addr.line1,
      line2: addr.line2 ?? "",
      city: addr.city,
      state: addr.state,
      postal_code: addr.postal_code,
    }));
    setErrors({});
  };

  const validateAll = (): boolean => {
    const requiredFields: Array<keyof ShippingFormValues> = [
      "email",
      "full_name",
      "phone",
      "line1",
      "city",
      "state",
      "postal_code",
    ];
    const nextErrors: Partial<Record<keyof ShippingFormValues, string>> = {};
    for (const f of requiredFields) {
      const v = values[f];
      if (typeof v === "string") {
        const msg = validateField(f, v);
        if (msg) nextErrors[f] = msg;
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!validateAll()) {
      setCheckoutError("Please check the highlighted shipping fields.");
      return;
    }

    if (!scriptLoaded && !window.Razorpay) {
      setCheckoutError(
        "Razorpay checkout is still loading. Please wait a second and try again."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const orderData = await res.json();
      if (!res.ok) {
        setCheckoutError(
          orderData.error || "Unable to initiate payment. Please try again."
        );
        setSubmitting(false);
        return;
      }

      const RazorpayConstructor = window.Razorpay;
      if (!RazorpayConstructor) {
        setCheckoutError("Razorpay modal failed to initialize. Please refresh.");
        setSubmitting(false);
        return;
      }

      const rzp = new RazorpayConstructor({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: orderData.storeName,
        description: `Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: orderData.prefill,
        theme: { color: "#C82563" },
        modal: {
          ondismiss: async () => {
            await fetch("/api/checkout/fail", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: orderData.razorpayOrderId,
                reason: "Checkout modal dismissed by customer",
              }),
            }).catch(() => {});
            setSubmitting(false);
            setCheckoutError(
              "Payment window was closed. Your shipping details are preserved—click Pay Now to retry."
            );
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setCheckoutError(
                verifyData.error ||
                  "Payment verification failed. Contact support with your Payment ID."
              );
              setSubmitting(false);
              return;
            }

            await clearCartAfterOrder();
            router.push(
              `/order-confirmation/${verifyData.orderNumber}?token=${encodeURIComponent(
                verifyData.accessToken
              )}`
            );
          } catch {
            setCheckoutError(
              "Network error verifying payment. If debited, your order will be confirmed automatically via webhook."
            );
            setSubmitting(false);
          }
        },
      });

      rzp.on("payment.failed", async (failResp: Record<string, unknown>) => {
        const errObj = failResp.error as { description?: string } | undefined;
        await fetch("/api/checkout/fail", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: orderData.razorpayOrderId,
            reason: errObj?.description || "Payment declined",
          }),
        }).catch(() => {});
        setSubmitting(false);
        setCheckoutError(
          errObj?.description ||
            "Payment was declined. Your bag and form details are safe—please try another UPI or card."
        );
      });

      rzp.open();
    } catch {
      setCheckoutError("Connection error while starting checkout. Please try again.");
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-10 w-52 animate-pulse bg-stone" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse bg-stone lg:col-span-7" />
          <div className="h-72 animate-pulse bg-stone lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone text-muted">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-3xl text-ink">
          Your bag is currently empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          Add pieces to your shopping bag before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-[48px] items-center bg-ink px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />

      <div className="mx-auto max-w-6xl px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-10 lg:pb-16">
        <div className="mb-4">
          <BackButton fallbackHref="/cart" label="Back to Bag" />
        </div>
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
          <div>
            <p className="inline-flex items-center rounded-full bg-tint-plum px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-plum">
              Express Checkout
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Complete Your Order
            </h1>
          </div>
          <Link
            href="/cart"
            className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-accent hover:text-accent"
          >
            Edit Bag
          </Link>
        </div>

        <form
          onSubmit={handlePayNow}
          noValidate
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Mobile collapsible order summary at top */}
          <div className="lg:hidden">
            <OrderSummary
              cart={cart}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={removeCoupon}
              isMutating={isMutating}
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            <ShippingInformationStep
              values={values}
              errors={errors}
              savedAddresses={savedAddresses}
              onChange={handleFieldChange}
              onBlurField={handleBlurField}
              onSelectSavedAddress={handleSelectSavedAddress}
            />

            <PaymentInformationStep
              razorpayEnabled={settings.razorpay_enabled}
              selectedMethod={selectedPaymentMethod}
              onSelectMethod={setSelectedPaymentMethod}
            />

            {checkoutError && (
              <div
                role="alert"
                className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
              >
                {checkoutError}
              </div>
            )}

            <div className="hidden lg:block">
              <button
                type="submit"
                disabled={submitting || !settings.razorpay_enabled}
                className="izza-cta-gradient flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white disabled:opacity-45"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Opening Razorpay Checkout..."
                    : `Pay Securely — ${formatINR(cart.total_paise)}`}
                </span>
              </button>
              <p className="mt-2.5 text-center text-xs text-muted">
                By placing your order, you agree to IZZA&apos;s{" "}
                <Link href="/terms" className="underline">
                  Terms
                </Link>{" "}
                &{" "}
                <Link href="/shipping-returns" className="underline">
                  Return Policy
                </Link>
                .
              </p>
            </div>
          </div>

          {/* Desktop sticky Order Summary */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-28">
              <OrderSummary
                cart={cart}
                onApplyCoupon={applyCoupon}
                onRemoveCoupon={removeCoupon}
                isMutating={isMutating}
              />
            </div>
          </div>

          {/* Mobile sticky bottom Pay Now bar */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-accent/20 bg-white/95 px-4 pt-3 pb-safe backdrop-blur-md lg:hidden">
            <button
              type="submit"
              disabled={submitting || !settings.razorpay_enabled}
              className="izza-cta-gradient flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white disabled:opacity-45"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? "Opening Razorpay..."
                  : `Pay ${formatINR(cart.total_paise)}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
