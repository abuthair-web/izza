import type { SupabaseClient } from "@supabase/supabase-js";
import {
  buildOrderConfirmedPayload,
  hasLoopInboxEnv,
} from "@/lib/loopinbox";

interface OrderNotifyRow {
  id: string;
  order_number: string;
  guest_phone: string;
  total_paise: number;
  tracking_number: string | null;
  shipping_address: { full_name?: string } | null;
  order_items: Array<{
    title_snapshot: string;
    size_snapshot: string;
    color_snapshot: string;
    quantity: number;
  }> | null;
}

export async function notifyOrderConfirmedViaLoopInbox({
  admin,
  orderId,
  trackingNumber,
}: {
  admin: SupabaseClient;
  orderId: string;
  trackingNumber: string;
}): Promise<{ sent: boolean; reason?: string; messageId?: string }> {
  if (!hasLoopInboxEnv()) {
    return { sent: false, reason: "loopinbox_not_configured" };
  }

  const baseUrl = process.env.LOOPINBOX_API_URL!.trim().replace(/\/+$/, "");
  const apiKey = process.env.LOOPINBOX_API_KEY!.trim();

  try {
    const { data: order, error } = await admin
      .from("orders")
      .select(
        `
        id,
        order_number,
        guest_phone,
        total_paise,
        tracking_number,
        shipping_address,
        order_items ( title_snapshot, size_snapshot, color_snapshot, quantity )
        `
      )
      .eq("id", orderId)
      .maybeSingle<OrderNotifyRow>();

    if (error || !order) {
      return { sent: false, reason: "order_not_found" };
    }

    const items = order.order_items ?? [];
    const itemsSummary =
      items
        .map(
          (i) =>
            `${i.title_snapshot} (${i.size_snapshot}/${i.color_snapshot}) x${i.quantity}`
        )
        .join(", ") || "IZZA Garment";

    const finalTracking = order.tracking_number || trackingNumber;
    const siteBase = (
      process.env.NEXT_PUBLIC_BASE_URL || "https://izza-wine.vercel.app"
    ).replace(/\/+$/, "");
    const trackUrl = `${siteBase}/track?id=${encodeURIComponent(finalTracking)}`;

    const payload = buildOrderConfirmedPayload(
      {
        customerName: order.shipping_address?.full_name || "Customer",
        phone: order.guest_phone,
        orderNumber: order.order_number,
        trackingNumber: finalTracking,
        totalPaise: order.total_paise,
        itemsSummary,
        trackUrl,
      },
      {
        templateName: process.env.LOOPINBOX_ORDER_TEMPLATE_NAME,
        templateLanguage: process.env.LOOPINBOX_ORDER_TEMPLATE_LANGUAGE,
      }
    );

    if (!payload) {
      return { sent: false, reason: "invalid_whatsapp_number" };
    }

    const res = await fetch(`${baseUrl}/api/v1/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    const json = (await res.json().catch(() => null)) as
      | { data?: { message_id?: string }; error?: { code?: string; message?: string } }
      | null;

    if (!res.ok) {
      console.warn(
        "[loopinbox] Order confirmation rejected:",
        res.status,
        json?.error?.code,
        json?.error?.message
      );
      return { sent: false, reason: json?.error?.code || `http_${res.status}` };
    }

    return { sent: true, messageId: json?.data?.message_id };
  } catch (err) {
    console.warn("[loopinbox] Failed to send Order Confirmed WhatsApp:", err);
    return { sent: false, reason: "network_or_timeout" };
  }
}
