import type { Metadata } from "next";
import { BackButton } from "@/components/layout/BackButton";
import { getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms governing purchases, WhatsApp communication, and IZZA's No Return / No Refund policy.",
};

export default async function TermsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-5">
        <BackButton fallbackHref="/" label="Back" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        Legal
      </p>
      <h1 className="mt-1 font-display text-4xl font-semibold text-plum">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-xs text-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted">
        <section className="rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">
            1. Pricing &amp; GST
          </h2>
          <p className="mt-2">
            All garment prices listed on {settings.store_name} are in Indian Rupees (INR) and include applicable GST.
          </p>
        </section>

        <section className="rounded-3xl border border-danger/25 bg-tint-rose/50 p-6">
          <h2 className="font-display text-2xl font-semibold text-danger">
            2. No Return &amp; No Refund Policy
          </h2>
          <p className="mt-2 text-ink">
            No return option available and no refunds are issued after an order is placed and confirmed. Please review garment sizes and details before completing payment.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">
            3. Orders, Payments &amp; WhatsApp Updates
          </h2>
          <p className="mt-2">
            Orders are confirmed upon successful online payment through Razorpay. Product details, dispatch updates, and your Tracking ID will be communicated to your WhatsApp number.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">
            4. Governing Law
          </h2>
          <p className="mt-2">
            These terms are governed by the laws of India. For any query, contact{" "}
            <a
              href={`mailto:${settings.support_email}`}
              className="text-ink underline"
            >
              {settings.support_email}
            </a>{" "}
            or{" "}
            <a
              href={`tel:${settings.support_phone.replace(/\s+/g, "")}`}
              className="text-ink underline"
            >
              {settings.support_phone}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
