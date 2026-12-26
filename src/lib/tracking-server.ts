import { generateTrackingId, getDefaultTrackingLocation } from "@/lib/tracking";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export interface TrackedOrderPayload {
  trackingNumber: string;
  orderNumber: string;
  fulfillmentStatus: string;
  courierName: string | null;
  trackingUrl: string | null;
  statusLocation: string;
  destinationCity: string;
  destinationState: string;
  createdAt: string;
  updatedAt: string;
  itemsCount: number;
  items: Array<{
    title: string;
    size: string;
    color: string;
    quantity: number;
  }>;
}

interface TrackOrderRow {
  order_number: string;
  payment_status: string;
  fulfillment_status: string;
  courier_name: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  notes: string | null;
  shipping_address: {
    city?: string;
    state?: string;
  } | null;
  created_at: string;
  updated_at: string;
  order_items: Array<{
    title_snapshot: string;
    size_snapshot: string;
    color_snapshot: string;
    quantity: number;
  }> | null;
}

export async function lookupOrderTracking(
  queryId: string
): Promise<
  | { ok: true; data: TrackedOrderPayload }
  | { ok: false; status: number; error: string }
> {
  const clean = queryId.trim();
  if (clean.length < 3) {
    return {
      ok: false,
      status: 400,
      error: "Enter a valid Tracking ID or Order ID.",
    };
  }

  if (!hasSupabaseAdminEnv()) {
    return {
      ok: false,
      status: 503,
      error: "Order tracking is currently unavailable.",
    };
  }

  const admin = createAdminSupabaseClient();
  const escaped = clean.replace(/[%_,]/g, "");

  const { data, error } = await admin
    .from("orders")
    .select(
      `
      order_number,
      payment_status,
      fulfillment_status,
      courier_name,
      tracking_number,
      tracking_url,
      notes,
      shipping_address,
      created_at,
      updated_at,
      order_items ( title_snapshot, size_snapshot, color_snapshot, quantity )
      `
    )
    .or(`tracking_number.ilike.${escaped},order_number.ilike.${escaped}`)
    .maybeSingle<TrackOrderRow>();

  if (error || !data) {
    return {
      ok: false,
      status: 404,
      error: `No shipment found matching "${clean}". Please check your Tracking ID from WhatsApp or Order Confirmation.`,
    };
  }

  if (data.payment_status !== "PAID") {
    return {
      ok: false,
      status: 404,
      error: `Order ${data.order_number} does not have a confirmed payment yet.`,
    };
  }

  const items = data.order_items ?? [];
  const cleanNote =
    data.notes && !data.notes.startsWith("URGENT REFUND NEEDED")
      ? data.notes
      : null;

  return {
    ok: true,
    data: {
      trackingNumber: data.tracking_number || generateTrackingId(data.order_number),
      orderNumber: data.order_number,
      fulfillmentStatus: data.fulfillment_status,
      courierName: data.courier_name,
      trackingUrl: data.tracking_url,
      statusLocation:
        cleanNote || getDefaultTrackingLocation(data.fulfillment_status),
      destinationCity: data.shipping_address?.city ?? "",
      destinationState: data.shipping_address?.state ?? "",
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      itemsCount: items.reduce((s, item) => s + item.quantity, 0),
      items: items.map((i) => ({
        title: i.title_snapshot,
        size: i.size_snapshot,
        color: i.color_snapshot,
        quantity: i.quantity,
      })),
    },
  };
}
