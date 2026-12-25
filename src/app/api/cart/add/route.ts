import { NextResponse } from "next/server";
import { z } from "zod";
import {
  CART_COOKIE_NAME,
  getOrCreateCartRecord,
  loadCartSummaryByCartId,
} from "@/lib/cart-server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

const addSchema = z.object({
  variant_id: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(10).default(1),
});

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");

  if (!hasSupabaseAdminEnv()) {
    if (!isJson) {
      return NextResponse.redirect(new URL("/cart", request.url), 303);
    }
    return NextResponse.json(
      { error: "Store database is not configured yet." },
      { status: 503 }
    );
  }

  let rawBody: Record<string, unknown> = {};
  if (isJson) {
    rawBody = await request.json().catch(() => ({}));
  } else {
    const formData = await request.formData().catch(() => null);
    if (formData) {
      rawBody = {
        variant_id: formData.get("variant_id"),
        quantity: formData.get("quantity") ?? 1,
      };
    }
  }

  const parsed = addSchema.safeParse(rawBody);
  if (!parsed.success) {
    if (!isJson) {
      return NextResponse.redirect(new URL("/shop", request.url), 303);
    }
    return NextResponse.json(
      { error: "Please select a valid size and color." },
      { status: 400 }
    );
  }

  const { variant_id, quantity } = parsed.data;
  const admin = createAdminSupabaseClient();

  const { data: variant, error: variantError } = await admin
    .from("product_variants")
    .select("id, stock_count, is_active, products!inner(is_active)")
    .eq("id", variant_id)
    .maybeSingle<{
      id: string;
      stock_count: number;
      is_active: boolean;
      products: { is_active: boolean };
    }>();

  if (variantError || !variant || !variant.is_active || !variant.products?.is_active) {
    return NextResponse.json(
      { error: "This item is no longer available." },
      { status: 404 }
    );
  }

  if (variant.stock_count < 1) {
    return NextResponse.json(
      { error: "Sorry, this size & color is currently out of stock." },
      { status: 409 }
    );
  }

  const { cart, guestToken, isNewToken } = await getOrCreateCartRecord({
    createIfMissing: true,
  });

  if (!cart) {
    return NextResponse.json(
      { error: "Unable to initialize bag." },
      { status: 500 }
    );
  }

  const { data: existingItem } = await admin
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cart.id)
    .eq("variant_id", variant_id)
    .maybeSingle<{ id: string; quantity: number }>();

  const nextQty = (existingItem?.quantity ?? 0) + quantity;
  if (nextQty > variant.stock_count) {
    return NextResponse.json(
      {
        error: `Only ${variant.stock_count} piece${
          variant.stock_count === 1 ? "" : "s"
        } available in stock.`,
      },
      { status: 409 }
    );
  }

  if (existingItem) {
    await admin
      .from("cart_items")
      .update({ quantity: nextQty, updated_at: new Date().toISOString() })
      .eq("id", existingItem.id);
  } else {
    await admin.from("cart_items").insert({
      cart_id: cart.id,
      variant_id,
      quantity: nextQty,
    });
  }

  const summary = await loadCartSummaryByCartId(cart.id, cart.coupon_code);

  const response = isJson
    ? NextResponse.json({ cart: summary })
    : NextResponse.redirect(new URL("/cart", request.url), 303);

  if (isNewToken && guestToken) {
    response.cookies.set(CART_COOKIE_NAME, guestToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}
