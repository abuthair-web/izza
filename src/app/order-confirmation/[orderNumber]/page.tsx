import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, PackageCheck, Truck } from "lucide-react";
import { BackButton } from "@/components/layout/BackButton";
import type { OrderItemRecord, OrderRecord, PaymentRecord } from "@/types/commerce";
import { ClearCartOnMount } from "@/components/checkout/ClearCartOnMount";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { CopyOrderNumberButton } from "@/components/checkout/CopyOrderNumberButton";
import { PrintReceiptButton } from "@/components/checkout/PrintReceiptButton";
import { getCurrentSession } from "@/lib/auth";
import { formatINR } from "@/lib/pricing";
import { generateTrackingId } from "@/lib/tracking";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  if (!hasSupabaseAdminEnv()) {
    notFound();
  }

  const [{ orderNumber }, { token }, session] = await Promise.all([
    params,
    searchParams,
    getCurrentSession(),
  ]);

  const admin = createAdminSupabaseClient();
  const { data: order } = await admin
    .from("orders")
    .select(
      `
      *,
      order_items (*),
      payments (*)
      `
    )
    .eq("order_number", orderNumber)
    .maybeSingle<
      OrderRecord & {
        order_items: OrderItemRecord[];
        payments: PaymentRecord[];
      }
    >();

  if (!order) {
    notFound();
  }

  const isOwner =
    Boolean(session?.userId && order.user_id === session.userId) ||
    session?.profile?.role === "admin" ||
    Boolean(token && token === order.access_token);

  if (!isOwner) {
    notFound();
  }

  const isPaid = order.payment_status === "PAID";
  const isPending = order.payment_status === "PENDING";
  const payment = order.payments?.[0] ?? null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-4">
        <BackButton fallbackHref="/shop" label="Back to Store" />
      </div>
      <CheckoutProgress currentStep={3} />
      <ClearCartOnMount active={isPaid} orderNumber={order.order_number} />

      <div
        role="status"
        aria-live="polite"
        className="rounded-3xl border border-border bg-surface p-6 text-center shadow-sm sm:p-10"
      >
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
            isPaid ? "bg-tint-teal" : "bg-tint-rose"
          }`}
        >
          {isPaid ? (
            <CheckCircle2 className="h-8 w-8 text-teal" aria-hidden="true" />
          ) : (
            <Clock className="h-8 w-8 text-accent" aria-hidden="true" />
          )}
        </div>

        <h1 className="mt-4 font-display text-3xl font-semibold text-plum sm:text-4xl">
          {isPaid
            ? "Thank you for shopping with IZZA!"
            : isPending
            ? "Payment pending confirmation"
            : "Payment incomplete"}
        </h1>

        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          {isPaid ? (
            <>
              Product details &amp; your Tracking ID will be shared on your WhatsApp{" "}
              <span className="font-semibold text-teal">+91 {order.guest_phone}</span>.
            </>
          ) : isPending ? (
            "Your payment is pending confirmation."
          ) : (
            "Your payment did not complete."
          )}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-border bg-bg-elevated px-5 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Order ID
            </span>
            <span className="font-mono text-base font-semibold text-ink select-all">
              {order.order_number}
            </span>
            <CopyOrderNumberButton orderNumber={order.order_number} />
          </div>

          {isPaid && (
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-teal/35 bg-tint-teal px-5 py-2.5">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">
                Tracking ID
              </span>
              <span className="font-mono text-base font-semibold text-ink select-all">
                {order.tracking_number || generateTrackingId(order.order_number)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Items + Breakdown */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm lg:col-span-7">
          <h2 className="font-display text-2xl font-semibold text-plum">
            Items Ordered
          </h2>
          <ul className="mt-4 divide-y divide-border">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex gap-4 py-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-stone">
                  <Image
                    src={
                      item.image_snapshot ||
                      "/images/products/ivory-linen-dress.svg"
                    }
                    alt={item.title_snapshot}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">
                    {item.title_snapshot}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Size: {item.size_snapshot} · Color: {item.color_snapshot} · Qty{" "}
                    {item.quantity}
                  </p>
                  <p className="mt-1 text-xs text-muted tabular-nums">
                    {formatINR(item.unit_price_paise)} each
                  </p>
                </div>
                <span className="text-sm font-semibold text-ink tabular-nums">
                  {formatINR(item.line_total_paise)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="tabular-nums">{formatINR(order.subtotal_paise)}</span>
            </div>
            {order.discount_paise > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount ({order.coupon_code})</span>
                <span className="tabular-nums">
                  -{formatINR(order.discount_paise)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted">Shipping</span>
              <span className="tabular-nums">
                {order.shipping_paise === 0
                  ? "Complimentary"
                  : formatINR(order.shipping_paise)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-muted">
              <span>Included GST</span>
              <span className="tabular-nums">
                {formatINR(order.included_tax_paise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-ink">
              <span>Total Paid</span>
              <span className="tabular-nums">{formatINR(order.total_paise)}</span>
            </div>
          </div>
        </div>

        {/* Shipping, Payment & Next Steps */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-border bg-surface p-6 text-sm shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-plum">
              Delivery & Payment
            </h2>
            <div className="mt-4 space-y-4 text-xs leading-relaxed">
              <div>
                <p className="font-semibold uppercase tracking-[0.12em] text-muted">
                  Shipping To
                </p>
                <p className="mt-1 font-medium text-ink">
                  {order.shipping_address.full_name}
                </p>
                <p className="text-muted">{order.shipping_address.line1}</p>
                {order.shipping_address.line2 && (
                  <p className="text-muted">{order.shipping_address.line2}</p>
                )}
                <p className="text-muted">
                  {order.shipping_address.city}, {order.shipping_address.state}{" "}
                  {order.shipping_address.postal_code}
                </p>
                <p className="font-semibold text-teal">
                  WhatsApp: +91 {order.guest_phone}
                </p>
              </div>

              <div className="border-t border-border pt-3">
                <p className="font-semibold uppercase tracking-[0.12em] text-muted">
                  Payment Reference
                </p>
                <p className="mt-1 text-ink">
                  Method: Razorpay{" "}
                  {payment?.method ? `(${payment.method.toUpperCase()})` : "Online"}
                </p>
                {payment?.razorpay_payment_id && (
                  <p className="font-mono text-[11px] text-muted">
                    ID: {payment.razorpay_payment_id}
                  </p>
                )}
                <p className="mt-1 font-medium text-ink">
                  Status: {order.payment_status}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="font-display text-xl font-semibold text-plum">
              Order Updates &amp; Policy
            </h2>
            <ol className="mt-4 space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <PackageCheck className="mt-0.5 h-4 w-4 text-teal" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">1. WhatsApp Details &amp; Quality Check</p>
                  <p className="text-muted">
                    Product details &amp; updates sent to +91 {order.guest_phone}.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">2. Dispatch &amp; Live Tracking</p>
                  <p className="text-muted">
                    Use Tracking ID{" "}
                    <span className="font-mono font-semibold text-ink">
                      {order.tracking_number || generateTrackingId(order.order_number)}
                    </span>{" "}
                    to track anytime.
                  </p>
                </div>
              </li>
            </ol>
            <p className="mt-4 border-t border-border pt-3 text-xs font-semibold text-danger">
              Store Policy: No return option available · No refund.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {isPaid && (
          <Link
            href={`/track?id=${encodeURIComponent(
              order.tracking_number || generateTrackingId(order.order_number)
            )}`}
            className="izza-btn-teal inline-flex min-h-[48px] items-center rounded-full px-8 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            Track Order
          </Link>
        )}
        <Link
          href="/shop"
          className="izza-btn-primary inline-flex min-h-[48px] items-center rounded-full px-8 text-xs font-semibold uppercase tracking-[0.16em]"
        >
          Continue Shopping
        </Link>
        <PrintReceiptButton />
      </div>
    </div>
  );
}
