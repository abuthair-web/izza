import type { StoreSettings } from "@/types/commerce";

function formatShippingINR(paise: number): string {
  const rupees = Math.round(paise / 100);
  return `₹${rupees.toLocaleString("en-IN")}`;
}

export interface PincodeCheckResult {
  status: "invalid" | "available" | "unavailable";
  serviceable: boolean;
  pincode: string;
  deliveryEstimate?: string;
  shippingPaise: number;
  message: string;
}

export function checkPincodeServiceability(
  rawPincode: string,
  settings: Pick<StoreSettings, "flat_shipping_paise" | "free_shipping_threshold_paise">
): PincodeCheckResult {
  const pin = rawPincode.replace(/\D/g, "").trim();

  // Field validation: Indian PIN codes are 6 digits starting with 1-9
  if (!/^[1-9]\d{5}$/.test(pin)) {
    return {
      status: "invalid",
      serviceable: false,
      pincode: pin,
      shippingPaise: settings.flat_shipping_paise,
      message: "Enter a valid 6-digit Indian PIN code.",
    };
  }

  // Non-serviceable ranges: APO/FPO military (9xxxxx) or placeholder repeated digits
  if (pin.startsWith("9") || /^(\d)\1{5}$/.test(pin)) {
    return {
      status: "unavailable",
      serviceable: false,
      pincode: pin,
      shippingPaise: settings.flat_shipping_paise,
      message: `Sorry, courier delivery is currently unavailable for PIN ${pin}.`,
    };
  }

  let deliveryEstimate = "Estimated delivery in 4–6 business days across India";
  if (pin.startsWith("636")) {
    deliveryEstimate = "Fast delivery in 1–2 business days (Salem express)";
  } else if (/^6[0-4]/.test(pin)) {
    deliveryEstimate = "Estimated delivery in 2–3 business days (Tamil Nadu)";
  }

  const shippingLabel =
    settings.flat_shipping_paise === 0
      ? "Complimentary shipping"
      : settings.free_shipping_threshold_paise > 0
        ? `Shipping ${formatShippingINR(settings.flat_shipping_paise)} (Free above ${formatShippingINR(settings.free_shipping_threshold_paise)})`
        : `Shipping ${formatShippingINR(settings.flat_shipping_paise)}`;

  return {
    status: "available",
    serviceable: true,
    pincode: pin,
    deliveryEstimate,
    shippingPaise: settings.flat_shipping_paise,
    message: `Delivery available to ${pin} — ${deliveryEstimate} · ${shippingLabel}.`,
  };
}
