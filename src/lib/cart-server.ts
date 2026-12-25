import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { CartItemView, CartSummary, Coupon } from "@/types/commerce";
import { getCurrentSession } from "./auth";
import { getStoreSettings } from "./catalog";
import { computeCartTotals, evaluateCoupon } from "./pricing";
import { createAdminSupabaseClient } from "./supabase/admin";
import { hasSupabaseAdminEnv } from "./supabase/env";

export const CART_COOKIE_NAME = "izza_cart_token";

export function emptyCartSummary(
  freeShippingThresholdPaise = 0
): CartSummary {
  return {
    cart_id: null,
    items: [],
    item_count: 0,
    subtotal_paise: 0,
    coupon_code: null,
    discount_paise: 0,
    shipping_paise: 0,
    included_tax_paise: 0,
    total_paise: 0,
    free_shipping_threshold_paise: freeShippingThresholdPaise,
    amount_to_free_shipping_paise: 0,
  };
}

export async function getOrCreateCartRecord(options?: { createIfMissing?: boolean }) {
  if (!hasSupabaseAdminEnv()) {
    return { cart: null, guestToken: null, isNewToken: false };
  }

  const admin = createAdminSupabaseClient();
  const session = await getCurrentSession();
  const cookieStore = await cookies();
  let guestToken = cookieStore.get(CART_COOKIE_NAME)?.value ?? null;
  let isNewToken = false;

  if (session?.userId) {
    // Look for user's cart
    const { data: userCart } = await admin
      .from("carts")
      .select("id, user_id, guest_token, coupon_code")
      .eq("user_id", session.userId)
      .maybeSingle();

    // Merge guest cart if present and distinct
    if (guestToken) {
      const { data: guestCart } = await admin
        .from("carts")
        .select("id, coupon_code")
        .eq("guest_token", guestToken)
        .is("user_id", null)
        .maybeSingle();

      if (guestCart) {
        let targetCart = userCart;
        if (!targetCart) {
          const { data: adopted } = await admin
            .from("carts")
            .update({ user_id: session.userId, guest_token: null, updated_at: new Date().toISOString() })
            .eq("id", guestCart.id)
            .select("id, user_id, guest_token, coupon_code")
            .single();
          targetCart = adopted;
          return { cart: targetCart, guestToken, isNewToken: false };
        }

        // Copy guest items into user's existing cart
        const { data: guestItems } = await admin
          .from("cart_items")
          .select("variant_id, quantity")
          .eq("cart_id", guestCart.id);

        if (guestItems && guestItems.length > 0) {
          for (const gi of guestItems) {
            const { data: existingItem } = await admin
              .from("cart_items")
              .select("id, quantity")
              .eq("cart_id", targetCart.id)
              .eq("variant_id", gi.variant_id)
              .maybeSingle();

            if (existingItem) {
              await admin
                .from("cart_items")
                .update({
                  quantity: existingItem.quantity + gi.quantity,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", existingItem.id);
            } else {
              await admin.from("cart_items").insert({
                cart_id: targetCart.id,
                variant_id: gi.variant_id,
                quantity: gi.quantity,
              });
            }
          }
        }
        await admin.from("carts").delete().eq("id", guestCart.id);
      }
    }

    if (userCart) {
      return { cart: userCart, guestToken, isNewToken: false };
    }

    if (!options?.createIfMissing) {
      return { cart: null, guestToken, isNewToken: false };
    }

    const { data: created } = await admin
      .from("carts")
      .insert({ user_id: session.userId })
      .select("id, user_id, guest_token, coupon_code")
      .single();

    return { cart: created, guestToken, isNewToken: false };
  }

  // Guest shopper
  if (guestToken) {
    const { data: guestCart } = await admin
      .from("carts")
      .select("id, user_id, guest_token, coupon_code")
      .eq("guest_token", guestToken)
      .maybeSingle();
    if (guestCart) {
      return { cart: guestCart, guestToken, isNewToken: false };
    }
  }

  if (!options?.createIfMissing) {
    return { cart: null, guestToken, isNewToken: false };
  }

  guestToken = crypto.randomUUID();
  isNewToken = true;
  const { data: created } = await admin
    .from("carts")
    .insert({ guest_token: guestToken })
    .select("id, user_id, guest_token, coupon_code")
    .single();

  return { cart: created, guestToken, isNewToken };
}

export async function loadCartSummaryByCartId(
  cartId: string | null,
  couponCode: string | null
): Promise<CartSummary> {
  const settings = await getStoreSettings();
  if (!cartId || !hasSupabaseAdminEnv()) {
    return emptyCartSummary(settings.free_shipping_threshold_paise);
  }

  const admin = createAdminSupabaseClient();
  const { data: rows, error } = await admin
    .from("cart_items")
    .select(
      `
      id, variant_id, quantity,
      product_variants (
        id, sku, size, color_name, color_hex, price_paise, stock_count, is_active,
        products (
          id, title, slug, base_price_paise, compare_at_price_paise, gst_rate, is_active,
          product_images ( url, color_name, sort_order )
        )
      )
      `
    )
    .eq("cart_id", cartId)
    .order("created_at", { ascending: true });

  if (error || !rows) {
    return emptyCartSummary(settings.free_shipping_threshold_paise);
  }

  const items: CartItemView[] = [];
  for (const row of rows as unknown as Array<{
    id: string;
    variant_id: string;
    quantity: number;
    product_variants: {
      id: string;
      sku: string;
      size: string;
      color_name: string;
      color_hex: string;
      price_paise: number | null;
      stock_count: number;
      is_active: boolean;
      products: {
        id: string;
        title: string;
        slug: string;
        base_price_paise: number;
        compare_at_price_paise: number | null;
        gst_rate: number;
        is_active: boolean;
        product_images: Array<{
          url: string;
          color_name: string | null;
          sort_order: number;
        }>;
      };
    } | null;
  }>) {
    const v = row.product_variants;
    const p = v?.products;
    if (!v || !p || !v.is_active || !p.is_active) continue;

    const unitPricePaise = v.price_paise ?? p.base_price_paise;
    const sortedImgs = [...(p.product_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    const colorImg =
      sortedImgs.find(
        (img) =>
          img.color_name &&
          img.color_name.toLowerCase() === v.color_name.toLowerCase()
      ) ?? sortedImgs[0];

    items.push({
      id: row.id,
      variant_id: v.id,
      quantity: Math.min(row.quantity, Math.max(0, v.stock_count)),
      product_id: p.id,
      product_title: p.title,
      product_slug: p.slug,
      size: v.size,
      color_name: v.color_name,
      color_hex: v.color_hex,
      sku: v.sku,
      unit_price_paise: unitPricePaise,
      compare_at_price_paise: p.compare_at_price_paise,
      gst_rate: Number(p.gst_rate ?? 12),
      stock_count: v.stock_count,
      image_url: colorImg?.url ?? "/images/products/ivory-linen-dress.svg",
      line_total_paise: unitPricePaise * Math.min(row.quantity, Math.max(0, v.stock_count)),
    });
  }

  const subtotalBeforeCoupon = items.reduce((s, i) => s + i.line_total_paise, 0);
  let validCouponCode: string | null = null;
  let discountPaise = 0;

  if (couponCode && subtotalBeforeCoupon > 0) {
    const { data: coupon } = await admin
      .from("coupons")
      .select("*")
      .eq("code", couponCode.toUpperCase())
      .maybeSingle<Coupon>();

    if (coupon) {
      const evalResult = evaluateCoupon(subtotalBeforeCoupon, coupon);
      if (evalResult.valid) {
        validCouponCode = coupon.code;
        discountPaise = evalResult.discountPaise;
      } else {
        await admin
          .from("carts")
          .update({ coupon_code: null })
          .eq("id", cartId);
      }
    }
  }

  const totals = computeCartTotals({
    items,
    discountPaise,
    settings,
  });

  return {
    cart_id: cartId,
    items,
    item_count: items.reduce((s, i) => s + i.quantity, 0),
    subtotal_paise: totals.subtotalPaise,
    coupon_code: validCouponCode,
    discount_paise: totals.discountPaise,
    shipping_paise: totals.shippingPaise,
    included_tax_paise: totals.includedTaxPaise,
    total_paise: totals.totalPaise,
    free_shipping_threshold_paise: settings.free_shipping_threshold_paise,
    amount_to_free_shipping_paise: totals.amountToFreeShippingPaise,
  };
}
