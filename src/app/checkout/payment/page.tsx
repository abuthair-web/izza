import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/catalog";
import { PaymentPageClient } from "@/components/checkout/PaymentPageClient";

export const metadata: Metadata = {
  title: "Payment | IZZA Women's Clothing",
  description:
    "Review your delivery details and pay securely via Razorpay UPI, cards, or netbanking.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPaymentPage() {
  const settings = await getStoreSettings();

  return <PaymentPageClient settings={settings} />;
}
