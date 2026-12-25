import type { Metadata } from "next";
import { BackButton } from "@/components/layout/BackButton";
import { getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of service governing purchases and use of the IZZA storefront.",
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
      <h1 className="mt-1 font-display text-4xl font-medium text-ink">
        Terms & Conditions
      </h1>
      <p className="mt-2 text-xs text-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-display text-2xl text-ink">1. Pricing & GST</h2>
          <p className="mt-2">
            All garment prices listed on {settings.store_name} are in Indian Rupees (INR) and are inclusive of applicable GST unless explicitly noted.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">2. Orders & Payments</h2>
          <p className="mt-2">
            Orders are accepted upon successful online payment confirmation through Razorpay. In the rare event an item sells out simultaneously, a full refund is processed back to your original payment method.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">3. Governing Law</h2>
          <p className="mt-2">
            These terms are governed by the laws of India. For disputes or queries, reach us at{" "}
            <a
              href={`mailto:${settings.support_email}`}
              className="text-ink underline"
            >
              {settings.support_email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
