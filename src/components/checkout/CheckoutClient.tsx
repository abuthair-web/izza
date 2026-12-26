"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, ShoppingBag, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BackButton } from "@/components/layout/BackButton";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import {
  ShippingInformationStep,
  type ShippingFormValues,
} from "@/components/checkout/ShippingInformationStep";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { formatINR } from "@/lib/pricing";
import {
  saveShippingDraft,
  useShippingDraft,
  validateShippingForm,
} from "@/lib/checkout-draft";
import type { Address, StoreSettings } from "@/types/commerce";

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
  } = useCart();

  const defaultAddr =
    savedAddresses.find((a) => a.is_default) ?? savedAddresses[0] ?? null;

  const { draft } = useShippingDraft();

  const initialValues = useMemo<ShippingFormValues>(
    () => ({
      email: userEmail ?? "",
      phone: (defaultAddr?.phone ?? userPhone ?? "")
        .replace(/\D/g, "")
        .slice(-10),
      full_name: defaultAddr?.full_name ?? userName ?? "",
      address_type: "Home",
      line1: defaultAddr?.line1 ?? "",
      line2: defaultAddr?.line2 ?? "",
      landmark: "",
      city: defaultAddr?.city ?? "",
      state: defaultAddr?.state ?? "Tamil Nadu",
      postal_code: defaultAddr?.postal_code ?? "",
      save_address: false,
    }),
    [defaultAddr, userEmail, userName, userPhone]
  );

  const [formEdits, setFormEdits] = useState<Partial<ShippingFormValues> | null>(
    null
  );

  const values: ShippingFormValues = useMemo(() => {
    const base = draft ?? initialValues;
    return formEdits ? { ...base, ...formEdits } : base;
  }, [draft, formEdits, initialValues]);

  const [errors, setErrors] = useState<
    Partial<Record<keyof ShippingFormValues, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isContinuing, setIsContinuing] = useState(false);

  const validateSingleField = (
    field: keyof ShippingFormValues,
    val: string
  ): string | undefined => {
    const allErrors = validateShippingForm({ ...values, [field]: val });
    return allErrors[field];
  };

  const handleFieldChange = <K extends keyof ShippingFormValues>(
    field: K,
    value: ShippingFormValues[K]
  ) => {
    setFormEdits((prev) => ({ ...(prev ?? {}), [field]: value }));
    if (errors[field] && typeof value === "string") {
      const nextErr = validateSingleField(field, value);
      setErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
  };

  const handleBlurField = (field: keyof ShippingFormValues) => {
    const raw = values[field];
    if (typeof raw !== "string") return;
    const msg = validateSingleField(field, raw);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleSelectSavedAddress = (addr: Address) => {
    const labelType: "Home" | "Work" = addr.label === "Work" ? "Work" : "Home";
    setFormEdits((prev) => ({
      ...(prev ?? {}),
      full_name: addr.full_name,
      phone: addr.phone.replace(/\D/g, "").slice(-10),
      address_type: labelType,
      line1: addr.line1,
      line2: addr.line2 ?? "",
      city: addr.city,
      state: addr.state,
      postal_code: addr.postal_code,
    }));
    setErrors({});
    setFormError(null);
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nextErrors = validateShippingForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFormError(
        "Please complete all required delivery details highlighted below."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsContinuing(true);
    saveShippingDraft(values);
    router.push("/checkout/payment");
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-14 animate-pulse rounded-full bg-surface-muted" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-3xl bg-surface-muted lg:col-span-7" />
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
          Add styles from IZZA before proceeding to delivery and checkout.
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

  return (
    <form
      onSubmit={handleContinueToPayment}
      noValidate
      className="mx-auto max-w-6xl px-4 py-6 pb-32 sm:px-6 lg:px-8 lg:py-10 lg:pb-16"
    >
      <div className="mb-4">
        <BackButton fallbackHref="/cart" label="Back to Bag" />
      </div>

      <CheckoutProgress currentStep={1} />

      <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-plum sm:text-4xl">
            Delivery Details
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Step 1 of 3 — Enter where we should deliver your IZZA order.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-teal px-3 py-1 text-xs font-semibold text-teal">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Guest Checkout Available
        </span>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <ShippingInformationStep
            values={values}
            errors={errors}
            savedAddresses={savedAddresses}
            settings={settings}
            onChange={handleFieldChange}
            onBlurField={handleBlurField}
            onSelectSavedAddress={handleSelectSavedAddress}
          />

          <div className="hidden lg:block">
            <button
              type="submit"
              disabled={isContinuing || isMutating}
              className="izza-btn-primary inline-flex w-full items-center justify-center gap-2.5 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] transition-all disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {isContinuing ? "Moving to Payment…" : "Continue to Payment"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              Next step: Review delivery & pay securely with Razorpay (UPI, Cards, Netbanking)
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

      {/* Mobile sticky CTA with iPhone bottom Safari safe-area clearance */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pt-3 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.85rem))] shadow-[0_-8px_24px_rgba(32,18,28,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Order Total
            </p>
            <p className="text-base font-bold text-plum tabular-nums">
              {formatINR(cart.total_paise)}
            </p>
          </div>
          <button
            type="submit"
            disabled={isContinuing || isMutating}
            className="izza-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
          >
            <span>{isContinuing ? "Loading…" : "Continue to Payment"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}
