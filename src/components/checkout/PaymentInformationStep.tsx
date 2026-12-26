"use client";

import { Lock, ShieldCheck } from "lucide-react";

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
          <div>
            <h2
              id="payment-step-heading"
              className="font-display text-2xl font-semibold text-ink leading-none"
            >
              Online Payment
            </h2>
            <p className="mt-1 text-xs text-muted">
              Encrypted checkout via Razorpay
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-teal">
          Step 2 of 2
        </span>
      </div>

      <div className="p-5 sm:p-7">
        {!razorpayEnabled ? (
          <p className="text-sm text-danger">
            Online payments are temporarily unavailable. Please contact support.
          </p>
        ) : (
          <div className="space-y-3">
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">
                    Razorpay Online Payment
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Encrypted
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Pay using UPI (GPay, PhonePe, Paytm), Credit or Debit Cards, Netbanking, or Wallets with instant order confirmation.
                </p>
              </div>
            </label>

            <div className="flex items-center gap-2 pt-1 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
              <span>
                Your payment details are processed directly by Razorpay and never stored on IZZA servers.
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
