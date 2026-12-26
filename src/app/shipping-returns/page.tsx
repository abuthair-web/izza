import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/layout/BackButton";
import { getStoreSettings } from "@/lib/catalog";
import { formatINR } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Shipping & No-Return Policy",
  description:
    "IZZA shipping timelines, order tracking, WhatsApp communication, and No Return / No Refund policy.",
};

export default async function ShippingReturnsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-5">
        <BackButton fallbackHref="/" label="Back" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        Store Policy
      </p>
      <h1 className="mt-1 font-display text-4xl font-semibold text-plum">
        Shipping &amp; No-Return Policy
      </h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted">
        <section className="rounded-3xl border border-danger/25 bg-tint-rose/60 p-6">
          <h2 className="font-display text-2xl font-semibold text-danger">
            No Return &amp; No Refund Policy
          </h2>
          <p className="mt-2 font-medium text-ink">
            No return option available. No refund will be provided once an order is confirmed.
          </p>
          <p className="mt-2">
            All sales are final. Every garment is individually inspected at our Salem studio prior to dispatch. Please check our{" "}
            <Link href="/size-guide" className="font-semibold text-plum underline underline-offset-4">
              Size Guide
            </Link>{" "}
            carefully or reach us on{" "}
            <a
              href={`tel:${settings.support_phone.replace(/\s+/g, "")}`}
              className="font-semibold text-plum underline underline-offset-4"
            >
              {settings.support_phone}
            </a>{" "}
            before placing your order.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Shipping, WhatsApp Updates &amp; Tracking
          </h2>
          <p className="mt-2">
            Orders are packed and dispatched within 24–48 business hours. All product details and your <strong className="text-ink">Tracking ID</strong> will be sent directly to your WhatsApp number.
          </p>
          <p className="mt-2">
            Current shipping charge:{" "}
            <strong className="text-ink">
              {settings.flat_shipping_paise === 0
                ? "Complimentary shipping"
                : formatINR(settings.flat_shipping_paise)}
            </strong>
            .
          </p>
          <div className="mt-4">
            <Link
              href="/track"
              className="izza-btn-teal inline-flex min-h-[42px] items-center rounded-full px-6 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Track Your Order
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
