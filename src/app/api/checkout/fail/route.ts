import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

const failSchema = z.object({
  razorpay_order_id: z.string().min(1),
  reason: z.string().max(300).optional(),
});

export async function POST(request: Request) {
  if (!hasSupabaseAdminEnv()) {
    return NextResponse.json({ ok: true });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = failSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  const { data: payment } = await admin
    .from("payments")
    .select("order_id, status")
    .eq("razorpay_order_id", parsed.data.razorpay_order_id)
    .maybeSingle<{ order_id: string; status: string }>();

  if (payment && payment.status === "CREATED") {
    await admin
      .from("payments")
      .update({ status: "FAILED", updated_at: new Date().toISOString() })
      .eq("razorpay_order_id", parsed.data.razorpay_order_id);

    await admin
      .from("orders")
      .update({
        payment_status: "FAILED",
        notes: parsed.data.reason ?? "Payment cancelled or failed at Razorpay checkout",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.order_id)
      .eq("payment_status", "PENDING");
  }

  return NextResponse.json({ ok: true });
}
