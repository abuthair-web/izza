import { NextResponse } from "next/server";
import { z } from "zod";
import { generateTrackingId } from "@/lib/tracking";
import { notifyOrderConfirmedViaLoopInbox } from "@/lib/loopinbox-notify";
import {
  getRazorpayClient,
  getRazorpaySecretKey,
  hasRazorpayEnv,
} from "@/lib/razorpay";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay-crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: Request) {
  if (!hasSupabaseAdminEnv() || !hasRazorpayEnv()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Missing payment verification fields." },
      { status: 400 }
    );
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    parsed.data;

  const isValid = verifyRazorpayPaymentSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
    keySecret: getRazorpaySecretKey(),
  });

  if (!isValid) {
    return NextResponse.json(
      { error: "Payment signature verification failed." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();
  const { data: expectedPayment } = await admin
    .from("payments")
    .select("order_id, amount_paise, currency")
    .eq("razorpay_order_id", razorpay_order_id)
    .maybeSingle<{ order_id: string; amount_paise: number; currency: string }>();

  if (!expectedPayment) {
    return NextResponse.json(
      { error: "Order payment record not found." },
      { status: 404 }
    );
  }

  let method: string | null = null;
  try {
    const rzp = getRazorpayClient();
    const payment = await rzp.payments.fetch(razorpay_payment_id);
    if (payment.order_id && payment.order_id !== razorpay_order_id) {
      return NextResponse.json(
        { error: "Payment order mismatch detected." },
        { status: 400 }
      );
    }
    if (
      typeof payment.amount === "number" &&
      payment.amount !== expectedPayment.amount_paise
    ) {
      return NextResponse.json(
        { error: "Paid amount does not match order total." },
        { status: 400 }
      );
    }
    if (payment.status === "failed") {
      return NextResponse.json(
        { error: "Razorpay reports this payment failed." },
        { status: 400 }
      );
    }
    if (payment.status === "authorized") {
      await rzp.payments.capture(
        razorpay_payment_id,
        expectedPayment.amount_paise,
        expectedPayment.currency || "INR"
      );
    }
    method = typeof payment.method === "string" ? payment.method : null;
  } catch {
    // Method enrichment is best-effort when network fetch is transiently unavailable;
    // HMAC signature already binds razorpay_order_id and razorpay_payment_id.
  }

  const { data, error } = await admin.rpc("finalize_paid_order", {
    p_razorpay_order_id: razorpay_order_id,
    p_razorpay_payment_id: razorpay_payment_id,
    p_razorpay_signature: razorpay_signature,
    p_method: method,
  });

  if (error || !data || data.length === 0) {
    const outOfStock = Boolean(error?.message?.includes("INSUFFICIENT_STOCK"));
    if (outOfStock) {
      // Preserve the captured payment reference so the admin can immediately refund via /admin/orders.
      await admin
        .from("payments")
        .update({
          razorpay_payment_id,
          razorpay_signature,
          method,
          updated_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", razorpay_order_id);

      await admin
        .from("orders")
        .update({
          notes: `URGENT REFUND NEEDED: Razorpay payment ${razorpay_payment_id} captured, but item stock ran out concurrently.`,
          updated_at: new Date().toISOString(),
        })
        .eq("id", expectedPayment.order_id);
    }

    return NextResponse.json(
      {
        error: outOfStock
          ? "An item went out of stock during checkout. Contact support with your payment ID for an immediate refund."
          : "Could not finalize order. Please contact support with your payment ID.",
      },
      { status: 409 }
    );
  }

  const finalized = data[0] as {
    order_id: string;
    order_number: string;
    access_token: string;
    already_paid?: boolean;
  };

  // Create Tracking ID automatically upon confirmed payment
  const generatedTrackingId = generateTrackingId(finalized.order_number);
  await admin
    .from("orders")
    .update({
      tracking_number: generatedTrackingId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", finalized.order_id)
    .is("tracking_number", null);

  // Send one-time WhatsApp confirmation through Loop Inbox CRM if newly paid
  if (!finalized.already_paid) {
    await notifyOrderConfirmedViaLoopInbox({
      admin,
      orderId: finalized.order_id,
      trackingNumber: generatedTrackingId,
    });
  }

  return NextResponse.json({
    success: true,
    orderId: finalized.order_id,
    orderNumber: finalized.order_number,
    trackingNumber: generatedTrackingId,
    accessToken: finalized.access_token,
  });
}
