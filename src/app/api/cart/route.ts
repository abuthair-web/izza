import { NextResponse } from "next/server";
import {
  emptyCartSummary,
  getOrCreateCartRecord,
  loadCartSummaryByCartId,
} from "@/lib/cart-server";
import { getStoreSettings } from "@/lib/catalog";

export async function GET() {
  try {
    const { cart } = await getOrCreateCartRecord({ createIfMissing: false });
    if (!cart) {
      const settings = await getStoreSettings();
      return NextResponse.json(
        emptyCartSummary(settings.free_shipping_threshold_paise)
      );
    }
    const summary = await loadCartSummaryByCartId(cart.id, cart.coupon_code);
    return NextResponse.json(summary);
  } catch {
    const settings = await getStoreSettings();
    return NextResponse.json(
      emptyCartSummary(settings.free_shipping_threshold_paise)
    );
  }
}
