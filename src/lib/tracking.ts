export type TrackingStepKey =
  | "NEW"
  | "CONFIRMED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED";

export interface TrackingStage {
  key: TrackingStepKey;
  label: string;
  description: string;
}

export const TRACKING_STAGES: TrackingStage[] = [
  {
    key: "NEW",
    label: "Order Placed",
    description: "Payment received and order registered",
  },
  {
    key: "CONFIRMED",
    label: "Order Confirmed",
    description: "Product details queued for WhatsApp confirmation",
  },
  {
    key: "PACKED",
    label: "Quality Checked & Packed",
    description: "Inspected and packed at IZZA Salem boutique",
  },
  {
    key: "SHIPPED",
    label: "In Transit",
    description: "Handed over to courier partner",
  },
  {
    key: "DELIVERED",
    label: "Delivered",
    description: "Delivered to your shipping address",
  },
];

export function generateTrackingId(orderNumber: string): string {
  const clean = orderNumber
    .replace(/^IZZA-?/i, "")
    .replace(/[^A-Z0-9]/gi, "")
    .toUpperCase();
  return `IZTRK-${clean || Date.now().toString(36).slice(-5).toUpperCase()}`;
}

export function getTrackingStageIndex(fulfillmentStatus: string): number {
  const upper = fulfillmentStatus.toUpperCase();
  const idx = TRACKING_STAGES.findIndex((s) => s.key === upper);
  return idx >= 0 ? idx : 0;
}

export function getDefaultTrackingLocation(fulfillmentStatus: string): string {
  switch (fulfillmentStatus.toUpperCase()) {
    case "DELIVERED":
      return "Package delivered to destination address.";
    case "SHIPPED":
      return "Dispatched from IZZA Salem Studio — in transit to destination.";
    case "PACKED":
      return "Packed & quality checked at IZZA Salem Studio, awaiting courier pickup.";
    case "CONFIRMED":
      return "Confirmed at IZZA Salem Studio — being prepared for packing.";
    case "CANCELLED":
      return "Order was cancelled.";
    default:
      return "Order placed — awaiting confirmation at IZZA Salem Studio.";
  }
}
