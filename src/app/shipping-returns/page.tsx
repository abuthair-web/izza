import type { Metadata } from "next";
import { BackButton } from "@/components/layout/BackButton";
import { getStoreSettings } from "@/lib/catalog";
import { formatINR } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Shipping, Returns & Refunds",
  description:
    "IZZA shipping timelines, size exchange eligibility, and Razorpay refund timelines.",
};

export default async function ShippingReturnsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-5">
        <BackButton fallbackHref="/" label="Back" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        Policies
      </p>
      <h1 className="mt-1 font-display text-4xl font-medium text-ink">
        Shipping, Exchanges & Refunds
      </h1>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted">
        <section className="border-b border-border pb-6">
          <h2 className="font-display text-2xl text-ink">Shipping & Dispatch</h2>
          <p className="mt-2">
            Orders are quality-checked and dispatched within 24–48 business hours across India. Standard delivery takes 3–6 business days depending on your PIN code.
          </p>
          <p className="mt-2">
            Current delivery charge:{" "}
            <strong className="text-ink">
              {settings.flat_shipping_paise === 0
                ? "Complimentary shipping"
                : formatINR(settings.flat_shipping_paise)}
            </strong>
            .
          </p>
        </section>

        <section className="border-b border-border pb-6">
          <h2 className="font-display text-2xl text-ink">
            {settings.return_window_days}-Day Exchanges & Returns
          </h2>
          <p className="mt-2">
            We offer hassle-free size exchanges and returns within{" "}
            <strong className="text-ink">{settings.return_window_days} days</strong> of
            delivery. Returned garments must be unworn, unwashed, and have all original tags intact.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">
            Cancellation & Razorpay Refunds
          </h2>
          <p className="mt-2">
            Orders may be cancelled prior to dispatch by contacting{" "}
            <a
              href={`mailto:${settings.support_email}`}
              className="text-ink underline"
            >
              {settings.support_email}
            </a>
            . Approved refunds are initiated back to your original UPI, card, or bank account via Razorpay within 2 business days and settle within 5–7 business days depending on your bank.
          </p>
        </section>
      </div>
    </div>
  );
}
