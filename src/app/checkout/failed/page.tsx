import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, RotateCcw, ShieldCheck } from "lucide-react";
import { BackButton } from "@/components/layout/BackButton";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";

export const metadata: Metadata = {
  title: "Payment Not Completed | IZZA",
  description:
    "Your Razorpay payment was not completed. Your shopping bag and delivery address are saved.",
};

interface PaymentFailedPageProps {
  searchParams: Promise<{ order?: string; reason?: string }>;
}

export default async function CheckoutFailedPage({
  searchParams,
}: PaymentFailedPageProps) {
  const { order, reason } = await searchParams;
  const displayReason =
    reason ||
    "The payment could not be completed or was cancelled before confirmation.";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-4">
        <BackButton fallbackHref="/checkout/payment" label="Back to Payment" />
      </div>

      <CheckoutProgress currentStep={2} />

      <div className="rounded-3xl border border-danger/30 bg-surface p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-danger">
          Payment Not Confirmed
        </p>

        <h1 className="mt-2 font-display text-3xl font-semibold text-plum sm:text-4xl">
          Payment could not be completed
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
          {displayReason}
        </p>

        {order ? (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated px-5 py-2 text-xs font-medium text-ink">
            <span>Reference:</span>
            <span className="font-mono font-semibold text-plum">{order}</span>
          </div>
        ) : null}

        <div className="mt-6 rounded-2xl border border-border bg-tint-teal/40 p-4 text-left text-xs leading-relaxed text-ink-muted">
          <div className="flex items-start gap-2.5">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-teal"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-ink">
                Your bag & delivery address are safe
              </p>
              <p className="mt-1">
                No order was confirmed. If any amount was debited from your UPI
                or card, Razorpay automatically refunds it to your original
                payment method within 5–7 working days.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/checkout/payment"
            className="izza-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry Payment
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-plum hover:text-plum"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Bag
          </Link>
        </div>
      </div>
    </div>
  );
}
