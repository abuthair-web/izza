import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { getOrCreateCartRecord, loadCartSummaryByCartId } from "@/lib/cart-server";
import { getStoreSettings } from "@/lib/catalog";
import { getRazorpayClient, getRazorpayPublicKey, hasRazorpayEnv } from "@/lib/razorpay";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

const checkoutSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""))
    .refine((v) => /^[6-9]\d{9}$/.test(v), {
      message: "Please enter a valid 10-digit Indian mobile number.",
    }),
  full_name: z.string().trim().min(2, "Full name is required.").max(100),
  address_type: z.enum(["Home", "Work"]).optional().default("Home"),
  line1: z.string().trim().min(4, "Street address is required.").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  landmark: z.string().trim().max(150).optional().default(""),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  postal_code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit PIN code."),
  country: z.string().trim().default("IN"),
  save_address: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  if (!hasSupabaseAdminEnv() || !hasRazorpayEnv()) {
    return NextResponse.json(
      {
        error:
          "Payment gateway or database environment variables are not configured yet.",
      },
      { status: 503 }
    );
  }

  const rawBody = await request.json().catch(() => ({}));
  const parsed = checkoutSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please review your shipping details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const [{ cart }, session, settings] = await Promise.all([
    getOrCreateCartRecord({ createIfMissing: false }),
    getCurrentSession(),
    getStoreSettings(),
  ]);

  if (!settings.razorpay_enabled) {
    return NextResponse.json(
      { error: "Online checkout is temporarily paused. Please contact support." },
      { status: 503 }
    );
  }

  if (!cart) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const summary = await loadCartSummaryByCartId(cart.id, cart.coupon_code);
  if (summary.items.length === 0 || summary.total_paise < 100) {
    return NextResponse.json(
      {
        error:
          summary.items.length === 0
            ? "Your bag is empty."
            : "Minimum online payable total is ₹1.00.",
      },
      { status: 400 }
    );
  }

  // Re-verify live stock right before creating the Razorpay order
  for (const item of summary.items) {
    if (item.stock_count < item.quantity || item.quantity <= 0) {
      return NextResponse.json(
        {
          error: `${item.product_title} (${item.size} / ${item.color_name}) has insufficient stock (${item.stock_count} available).`,
        },
        { status: 409 }
      );
    }
  }

  const admin = createAdminSupabaseClient();

  if (session?.userId && input.save_address) {
    await admin.from("addresses").insert({
      user_id: session.userId,
      label: input.address_type,
      full_name: input.full_name,
      phone: input.phone,
      line1: input.line1,
      line2: input.line2 || null,
      city: input.city,
      state: input.state,
      postal_code: input.postal_code,
      country: input.country,
      is_default: false,
    });
  }

  const { data: seqNumber, error: seqErr } = await admin.rpc("next_order_number");
  const orderNumber =
    !seqErr && typeof seqNumber === "string"
      ? seqNumber
      : `IZZA-${Date.now().toString().slice(-6)}`;

  const shippingSnapshot = {
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    address_type: input.address_type,
    line1: input.line1,
    line2: input.line2,
    landmark: input.landmark,
    city: input.city,
    state: input.state,
    postal_code: input.postal_code,
    country: input.country,
  };

  const { data: createdOrder, error: orderError } = await admin
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: session?.userId ?? null,
      cart_id: cart.id,
      guest_email: input.email,
      guest_phone: input.phone,
      shipping_address: shippingSnapshot,
      subtotal_paise: summary.subtotal_paise,
      discount_paise: summary.discount_paise,
      shipping_paise: summary.shipping_paise,
      included_tax_paise: summary.included_tax_paise,
      total_paise: summary.total_paise,
      coupon_code: summary.coupon_code,
      payment_method: "RAZORPAY",
      payment_status: "PENDING",
      fulfillment_status: "NEW",
    })
    .select("id, order_number, access_token")
    .single<{ id: string; order_number: string; access_token: string }>();

  if (orderError || !createdOrder) {
    return NextResponse.json(
      { error: "Unable to create order. Please try again." },
      { status: 500 }
    );
  }

  const orderItemsPayload = summary.items.map((item) => ({
    order_id: createdOrder.id,
    product_id: item.product_id,
    variant_id: item.variant_id,
    title_snapshot: item.product_title,
    size_snapshot: item.size,
    color_snapshot: item.color_name,
    sku_snapshot: item.sku,
    image_snapshot: item.image_url,
    unit_price_paise: item.unit_price_paise,
    gst_rate_snapshot: item.gst_rate,
    quantity: item.quantity,
    line_total_paise: item.line_total_paise,
  }));

  const { error: itemsError } = await admin
    .from("order_items")
    .insert(orderItemsPayload);

  if (itemsError) {
    await admin.from("orders").delete().eq("id", createdOrder.id);
    return NextResponse.json(
      { error: "Unable to reserve order items. Please try again." },
      { status: 500 }
    );
  }

  try {
    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: summary.total_paise,
      currency: "INR",
      receipt: createdOrder.order_number,
      notes: {
        order_id: createdOrder.id,
        order_number: createdOrder.order_number,
      },
    });

    await admin.from("payments").insert({
      order_id: createdOrder.id,
      razorpay_order_id: rzpOrder.id,
      amount_paise: summary.total_paise,
      currency: "INR",
      status: "CREATED",
    });

    return NextResponse.json({
      orderId: createdOrder.id,
      orderNumber: createdOrder.order_number,
      accessToken: createdOrder.access_token,
      razorpayOrderId: rzpOrder.id,
      amountPaise: summary.total_paise,
      currency: "INR",
      keyId: getRazorpayPublicKey(),
      storeName: settings.store_name,
      prefill: {
        name: input.full_name,
        email: input.email,
        contact: input.phone,
      },
    });
  } catch {
    await admin
      .from("orders")
      .update({ payment_status: "FAILED" })
      .eq("id", createdOrder.id);
    return NextResponse.json(
      {
        error:
          "Unable to reach Razorpay right now. Your bag is safe — please try again.",
      },
      { status: 502 }
    );
  }
}
