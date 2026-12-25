import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { getRazorpayClient, hasRazorpayEnv } from "@/lib/razorpay";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const refundSchema = z.object({
  amount_paise: z.number().int().min(100),
  reason: z.string().trim().max(250).optional(),
  restore_stock: z.boolean().default(false),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
  } catch (err) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: err instanceof Error && err.message === "UNAUTHENTICATED" ? 401 : 403 }
    );
  }

  if (!hasRazorpayEnv()) {
    return NextResponse.json({ error: "Razorpay not configured." }, { status: 503 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = refundSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid refund amount." }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, order_number, total_paise, payment_status, payments(*), order_items(*)")
    .eq("id", id)
    .maybeSingle<{
      id: string;
      order_number: string;
      total_paise: number;
      payment_status: string;
      payments: Array<{
        id: string;
        razorpay_payment_id: string | null;
        amount_paise: number;
        refund_amount_paise: number;
      }>;
      order_items: Array<{ variant_id: string | null; quantity: number }>;
    }>();

  const payment = order?.payments?.[0];
  if (!order || !payment?.razorpay_payment_id) {
    return NextResponse.json(
      { error: "No captured Razorpay payment found for this order." },
      { status: 404 }
    );
  }

  const remainingPaise = payment.amount_paise - payment.refund_amount_paise;
  if (parsed.data.amount_paise > remainingPaise) {
    return NextResponse.json(
      { error: "Refund amount exceeds remaining refundable balance." },
      { status: 400 }
    );
  }

  try {
    const rzp = getRazorpayClient();
    const refund = await rzp.payments.refund(payment.razorpay_payment_id, {
      amount: parsed.data.amount_paise,
      notes: {
        order_number: order.order_number,
        reason: parsed.data.reason || "Admin issued refund",
      },
    });

    const newRefundTotal = payment.refund_amount_paise + parsed.data.amount_paise;
    const isFull = newRefundTotal >= payment.amount_paise;

    await admin
      .from("payments")
      .update({
        refund_id: refund.id,
        refund_amount_paise: newRefundTotal,
        status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    await admin
      .from("orders")
      .update({
        payment_status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
        fulfillment_status: isFull ? "CANCELLED" : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    if (parsed.data.restore_stock) {
      for (const item of order.order_items) {
        if (!item.variant_id) continue;
        const { data: variant } = await admin
          .from("product_variants")
          .select("stock_count")
          .eq("id", item.variant_id)
          .maybeSingle<{ stock_count: number }>();
        if (variant) {
          await admin
            .from("product_variants")
            .update({ stock_count: variant.stock_count + item.quantity })
            .eq("id", item.variant_id);
        }
      }
    }

    return NextResponse.json({
      ok: true,
      refundId: refund.id,
      paymentStatus: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Razorpay refund API returned an error.",
      },
      { status: 502 }
    );
  }
}
