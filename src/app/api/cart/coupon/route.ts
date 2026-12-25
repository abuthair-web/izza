import { NextResponse } from "next/server";
import { z } from "zod";
import type { Coupon } from "@/types/commerce";
import { getOrCreateCartRecord, loadCartSummaryByCartId } from "@/lib/cart-server";
import { evaluateCoupon } from "@/lib/pricing";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

const couponSchema = z.object({
  code: z.string().trim().min(2).max(32),
});

export async function POST(request: Request) {
  if (!hasSupabaseAdminEnv()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid promo code." }, { status: 400 });
  }

  const code = parsed.data.code.toUpperCase();
  const { cart } = await getOrCreateCartRecord({ createIfMissing: false });
  if (!cart) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const currentSummary = await loadCartSummaryByCartId(cart.id, null);
  if (currentSummary.items.length === 0) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  const { data: coupon } = await admin
    .from("coupons")
    .select("*")
    .eq("code", code)
    .maybeSingle<Coupon>();

  if (!coupon) {
    return NextResponse.json({ error: "Promo code not found." }, { status: 404 });
  }

  const result = evaluateCoupon(currentSummary.subtotal_paise, coupon);
  if (!result.valid) {
    return NextResponse.json(
      { error: result.reason || "Promo code cannot be applied." },
      { status: 400 }
    );
  }

  await admin
    .from("carts")
    .update({ coupon_code: coupon.code, updated_at: new Date().toISOString() })
    .eq("id", cart.id);

  const updatedSummary = await loadCartSummaryByCartId(cart.id, coupon.code);
  return NextResponse.json({ cart: updatedSummary });
}

export async function DELETE() {
  if (!hasSupabaseAdminEnv()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { cart } = await getOrCreateCartRecord({ createIfMissing: false });
  if (!cart) {
    return NextResponse.json({ error: "Bag not found." }, { status: 404 });
  }

  const admin = createAdminSupabaseClient();
  await admin
    .from("carts")
    .update({ coupon_code: null, updated_at: new Date().toISOString() })
    .eq("id", cart.id);

  const summary = await loadCartSummaryByCartId(cart.id, null);
  return NextResponse.json({ cart: summary });
}
