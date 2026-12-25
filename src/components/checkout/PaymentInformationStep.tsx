"use client";

import { Lock, ShieldCheck, Smartphone } from "lucide-react";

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
      className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_14px_38px_-26px_rgba(15,118,110,0.22)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-gradient-to-r from-tint-teal/80 via-tint-plum/45 to-tint-rose/60 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal text-xs font-bold text-white shadow-xs">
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
              Encrypted instant payment via Razorpay
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-teal shadow-2xs">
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
              className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition ${
                selectedMethod === "RAZORPAY"
                  ? "border-teal/50 bg-tint-teal/35 ring-2 ring-teal/15"
                  : "border-border bg-surface"
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="RAZORPAY"
                checked={selectedMethod === "RAZORPAY"}
                onChange={() => onSelectMethod("RAZORPAY")}
                className="mt-1 h-4 w-4 accent-teal"
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">
                    Razorpay Secure Online Payment
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-teal shadow-2xs">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Encrypted
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Pay seamlessly via UPI (GPay, PhonePe, Paytm, QR), Credit/Debit Cards, Netbanking, or Wallets. Instant order confirmation.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 rounded-full bg-tint-rose px-3 py-1 text-accent">
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    UPI Instant
                  </span>
                  <span className="rounded-full bg-tint-plum px-3 py-1 text-plum">
                    Visa / Mastercard / RuPay
                  </span>
                  <span className="rounded-full bg-tint-teal px-3 py-1 text-teal">
                    Netbanking
                  </span>
                </div>
              </div>
            </label>

            <div className="flex items-center gap-2 pt-1 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
              <span>
                Your card and UPI credentials are processed directly by Razorpay and never touch IZZA servers.
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
