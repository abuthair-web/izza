import type { Metadata } from "next";
import { BackButton } from "@/components/layout/BackButton";
import { getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How IZZA collects, uses, and protects your personal and order information.",
};

export default async function PrivacyPolicyPage() {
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
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-display text-2xl text-ink">1. Information We Collect</h2>
          <p className="mt-2">
            When you browse or place an order with {settings.store_name}, we collect your name, email address, phone number, and delivery address solely to fulfill your order, issue GST-inclusive receipts, and provide customer support.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">2. Payment Security</h2>
          <p className="mt-2">
            All online payments are processed through PCI-DSS compliant Razorpay checkout. {settings.store_name} does not collect, view, or store your card numbers, CVV, or UPI PIN credentials.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">3. Contact for Privacy Requests</h2>
          <p className="mt-2">
            To request access, correction, or deletion of your account data, write to{" "}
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
