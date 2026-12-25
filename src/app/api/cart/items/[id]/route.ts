import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrCreateCartRecord, loadCartSummaryByCartId } from "@/lib/cart-server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

const patchSchema = z.object({
  quantity: z.number().int().min(1).max(20),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!hasSupabaseAdminEnv()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quantity." }, { status: 400 });
  }

  const { cart } = await getOrCreateCartRecord({ createIfMissing: false });
  if (!cart) {
    return NextResponse.json({ error: "Bag not found." }, { status: 404 });
  }

  const admin = createAdminSupabaseClient();
  const { data: item } = await admin
    .from("cart_items")
    .select("id, variant_id, product_variants(stock_count)")
    .eq("id", id)
    .eq("cart_id", cart.id)
    .maybeSingle<{
      id: string;
      variant_id: string;
      product_variants: { stock_count: number } | null;
    }>();

  if (!item) {
    return NextResponse.json({ error: "Item not found in bag." }, { status: 404 });
  }

  const maxStock = item.product_variants?.stock_count ?? 0;
  if (parsed.data.quantity > maxStock) {
    return NextResponse.json(
      { error: `Only ${maxStock} available in stock.` },
      { status: 409 }
    );
  }

  await admin
    .from("cart_items")
    .update({
      quantity: parsed.data.quantity,
      updated_at: new Date().toISOString(),
    })
    .eq("id", item.id);

  const summary = await loadCartSummaryByCartId(cart.id, cart.coupon_code);
  return NextResponse.json({ cart: summary });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!hasSupabaseAdminEnv()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { id } = await params;
  const { cart } = await getOrCreateCartRecord({ createIfMissing: false });
  if (!cart) {
    return NextResponse.json({ error: "Bag not found." }, { status: 404 });
  }

  const admin = createAdminSupabaseClient();
  await admin
    .from("cart_items")
    .delete()
    .eq("id", id)
    .eq("cart_id", cart.id);

  const summary = await loadCartSummaryByCartId(cart.id, cart.coupon_code);
  return NextResponse.json({ cart: summary });
}
