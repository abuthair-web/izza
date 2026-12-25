import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateDiscountPercent,
  calculateIncludedGstPaise,
  calculateShippingPaise,
  computeCartTotals,
  evaluateCoupon,
  formatINR,
} from "../pricing.ts";

describe("pricing helpers", () => {
  it("formats INR paise cleanly", () => {
    assert.equal(formatINR(249900), "₹2,499");
    assert.equal(formatINR(199950), "₹1,999.50");
  });

  it("extracts included GST from GST-inclusive prices", () => {
    // ₹1,120 inclusive of 12% GST => tax is ₹120 (12000 paise)
    assert.equal(calculateIncludedGstPaise(112000, 12), 12000);
    assert.equal(calculateIncludedGstPaise(0, 12), 0);
  });

  it("computes discount percentage safely", () => {
    assert.equal(calculateDiscountPercent(349900, 429900), 19);
    assert.equal(calculateDiscountPercent(349900, 349900), 0);
    assert.equal(calculateDiscountPercent(349900, null), 0);
  });

  it("evaluates percentage coupons with cap and min order", () => {
    const coupon = {
      discount_type: "PERCENT" as const,
      value: 10,
      min_order_paise: 199900,
      max_discount_paise: 50000,
      usage_limit: 100,
      used_count: 5,
      starts_at: null,
      expires_at: null,
      is_active: true,
    };

    const tooLow = evaluateCoupon(150000, coupon);
    assert.equal(tooLow.valid, false);

    const eligible = evaluateCoupon(349900, coupon);
    assert.equal(eligible.valid, true);
    assert.equal(eligible.discountPaise, 34990);

    const capped = evaluateCoupon(800000, coupon);
    assert.equal(capped.valid, true);
    assert.equal(capped.discountPaise, 50000);
  });

  it("calculates free shipping when flat_shipping_paise is 0 or threshold met", () => {
    assert.equal(
      calculateShippingPaise(250000, {
        flat_shipping_paise: 0,
        free_shipping_threshold_paise: 0,
      }),
      0
    );
    assert.equal(
      calculateShippingPaise(150000, {
        flat_shipping_paise: 9900,
        free_shipping_threshold_paise: 199900,
      }),
      9900
    );
    assert.equal(
      calculateShippingPaise(200000, {
        flat_shipping_paise: 9900,
        free_shipping_threshold_paise: 199900,
      }),
      0
    );
  });

  it("computes full cart totals with GST-inclusive items", () => {
    const totals = computeCartTotals({
      items: [{ unit_price_paise: 224000, quantity: 1, gst_rate: 12 }],
      discountPaise: 0,
      settings: { flat_shipping_paise: 0, free_shipping_threshold_paise: 0 },
    });
    assert.equal(totals.subtotalPaise, 224000);
    assert.equal(totals.shippingPaise, 0);
    assert.equal(totals.includedTaxPaise, 24000);
    assert.equal(totals.totalPaise, 224000);
  });
});
