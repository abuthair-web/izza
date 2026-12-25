import { NextResponse } from "next/server";
import { z } from "zod";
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

  let method: string | null = null;
  try {
    const rzp = getRazorpayClient();
    const payment = await rzp.payments.fetch(razorpay_payment_id);
    method = typeof payment.method === "string" ? payment.method : null;
  } catch {
    // Method enrichment is best-effort; signature is already cryptographically verified.
  }

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin.rpc("finalize_paid_order", {
    p_razorpay_order_id: razorpay_order_id,
    p_razorpay_payment_id: razorpay_payment_id,
    p_razorpay_signature: razorpay_signature,
    p_method: method,
  });

  if (error || !data || data.length === 0) {
    return NextResponse.json(
      {
        error:
          error?.message?.includes("INSUFFICIENT_STOCK")
            ? "An item went out of stock during checkout. Contact support for an immediate refund."
            : "Could not finalize order. Please contact support with your payment ID.",
      },
      { status: 409 }
    );
  }

  const finalized = data[0] as {
    order_id: string;
    order_number: string;
    access_token: string;
  };

  return NextResponse.json({
    success: true,
    orderId: finalized.order_id,
    orderNumber: finalized.order_number,
    accessToken: finalized.access_token,
  });
}
