import type { Coupon, StoreSettings } from "@/types/commerce";

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  const hasFraction = paise % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(rupees);
}

export function calculateDiscountPercent(
  pricePaise: number,
  compareAtPaise?: number | null
): number {
  if (!compareAtPaise || compareAtPaise <= pricePaise) return 0;
  return Math.round(((compareAtPaise - pricePaise) / compareAtPaise) * 100);
}

export function calculateIncludedGstPaise(
  inclusiveAmountPaise: number,
  gstRate: number
): number {
  if (inclusiveAmountPaise <= 0 || gstRate <= 0) return 0;
  return Math.round((inclusiveAmountPaise * gstRate) / (100 + gstRate));
}

export interface CouponValidationResult {
  valid: boolean;
  discountPaise: number;
  reason?: string;
}

export function evaluateCoupon(
  subtotalPaise: number,
  coupon: Pick<
    Coupon,
    | "discount_type"
    | "value"
    | "min_order_paise"
    | "max_discount_paise"
    | "usage_limit"
    | "used_count"
    | "starts_at"
    | "expires_at"
    | "is_active"
  >,
  now: Date = new Date()
): CouponValidationResult {
  if (!coupon.is_active) {
    return { valid: false, discountPaise: 0, reason: "This promo code is inactive." };
  }
  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return { valid: false, discountPaise: 0, reason: "This promo code is not active yet." };
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return { valid: false, discountPaise: 0, reason: "This promo code has expired." };
  }
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    return { valid: false, discountPaise: 0, reason: "This promo code has reached its usage limit." };
  }
  if (subtotalPaise < coupon.min_order_paise) {
    return {
      valid: false,
      discountPaise: 0,
      reason: `Minimum order of ${formatINR(coupon.min_order_paise)} required.`,
    };
  }

  let discountPaise = 0;
  if (coupon.discount_type === "PERCENT") {
    discountPaise = Math.round((subtotalPaise * coupon.value) / 100);
    if (coupon.max_discount_paise !== null) {
      discountPaise = Math.min(discountPaise, coupon.max_discount_paise);
    }
  } else {
    discountPaise = coupon.value;
  }

  discountPaise = Math.max(0, Math.min(discountPaise, subtotalPaise));
  return { valid: true, discountPaise };
}

export function calculateShippingPaise(
  discountedSubtotalPaise: number,
  settings: Pick<StoreSettings, "flat_shipping_paise" | "free_shipping_threshold_paise">
): number {
  if (discountedSubtotalPaise <= 0) return 0;
  if (settings.flat_shipping_paise <= 0) return 0;
  if (
    settings.free_shipping_threshold_paise > 0 &&
    discountedSubtotalPaise >= settings.free_shipping_threshold_paise
  ) {
    return 0;
  }
  return settings.flat_shipping_paise;
}

export function computeCartTotals(params: {
  items: Array<{ unit_price_paise: number; quantity: number; gst_rate: number }>;
  discountPaise: number;
  settings: Pick<StoreSettings, "flat_shipping_paise" | "free_shipping_threshold_paise">;
}) {
  const subtotalPaise = params.items.reduce(
    (sum, item) => sum + item.unit_price_paise * item.quantity,
    0
  );
  const discountPaise = Math.min(Math.max(0, params.discountPaise), subtotalPaise);
  const discountedSubtotal = subtotalPaise - discountPaise;
  const shippingPaise = calculateShippingPaise(discountedSubtotal, params.settings);
  const totalPaise = discountedSubtotal + shippingPaise;

  // Proportionally compute GST included across GST-inclusive line items after discount
  const discountRatio = subtotalPaise > 0 ? discountedSubtotal / subtotalPaise : 1;
  const includedTaxPaise = params.items.reduce((sum, item) => {
    const lineNetInclusive = Math.round(item.unit_price_paise * item.quantity * discountRatio);
    return sum + calculateIncludedGstPaise(lineNetInclusive, item.gst_rate);
  }, 0);

  const amountToFreeShippingPaise =
    params.settings.flat_shipping_paise > 0 &&
    params.settings.free_shipping_threshold_paise > discountedSubtotal
      ? params.settings.free_shipping_threshold_paise - discountedSubtotal
      : 0;

  return {
    subtotalPaise,
    discountPaise,
    shippingPaise,
    includedTaxPaise,
    totalPaise,
    amountToFreeShippingPaise,
  };
}
