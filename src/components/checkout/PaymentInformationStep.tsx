"use client";

import { Lock } from "lucide-react";

interface PaymentInformationStepProps {
  razorpayEnabled: boolean;
  selectedMethod: "RAZORPAY";
  onSelectMethod: (method: "RAZORPAY") => void;
}

export function PaymentInformationStep({
  razorpayEnabled,
  selectedMethod,
  onSelectMethod,
}: PaymentInformationStepProps) {
  return (
    <section
      aria-labelledby="payment-step-heading"
      className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-tint-teal/75 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal text-xs font-semibold text-white">
            2
          </span>
          <h2
            id="payment-step-heading"
            className="font-display text-2xl font-semibold text-ink leading-none"
          >
            Payment
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Razorpay
        </span>
      </div>

      <div className="p-5 sm:p-7">
        {!razorpayEnabled ? (
          <p className="text-sm text-danger">
            Online payments are temporarily paused. Please try again shortly.
          </p>
        ) : (
          <label
            className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-colors ${
              selectedMethod === "RAZORPAY"
                ? "border-teal bg-tint-teal/40"
                : "border-border bg-surface"
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value="RAZORPAY"
              checked={selectedMethod === "RAZORPAY"}
              onChange={() => onSelectMethod("RAZORPAY")}
              className="mt-1 h-4 w-4 accent-ink"
            />
            <div className="flex-1">
              <span className="text-sm font-semibold text-ink">
                UPI, Cards &amp; Netbanking (Razorpay)
              </span>
              <p className="mt-1 text-xs text-muted">
                GPay, PhonePe, Paytm, Credit/Debit Cards, and Netbanking.
              </p>
            </div>
          </label>
        )}
      </div>
    </section>
  );
}
