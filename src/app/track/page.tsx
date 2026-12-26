import type { Metadata } from "next";
import { BackButton } from "@/components/layout/BackButton";
import { TrackOrderClient } from "@/components/track/TrackOrderClient";
import { getStoreSettings } from "@/lib/catalog";
import { lookupOrderTracking } from "@/lib/tracking-server";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Enter your IZZA Tracking ID or Order ID to view live packing and dispatch progress.",
};

export const dynamic = "force-dynamic";

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const [{ id }, settings] = await Promise.all([
    searchParams,
    getStoreSettings(),
  ]);

  const initialQuery = id?.trim() ?? "";
  const initialLookup =
    initialQuery.length >= 3 ? await lookupOrderTracking(initialQuery) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-4">
        <BackButton fallbackHref="/shop" label="Back to Store" />
      </div>

      <header className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Order Tracking
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-plum">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-muted">
          Enter the Tracking ID shared on your WhatsApp or Order Confirmation page.
        </p>
      </header>

      <TrackOrderClient
        initialQuery={initialQuery}
        initialResult={initialLookup?.ok ? initialLookup.data : null}
        initialError={
          initialLookup && !initialLookup.ok ? initialLookup.error : null
        }
        supportPhone={settings.support_phone}
      />
    </div>
  );
}
