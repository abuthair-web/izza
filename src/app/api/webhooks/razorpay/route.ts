import { NextResponse } from "next/server";
import { generateTrackingId } from "@/lib/tracking";
import { notifyOrderConfirmedViaLoopInbox } from "@/lib/loopinbox-notify";
import { getRazorpayWebhookSecret } from "@/lib/razorpay";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay-crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export async function POST(request: Request) {
  if (!hasSupabaseAdminEnv() || !process.env.RAZORPAY_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  const eventId = request.headers.get("x-razorpay-event-id") ?? null;

  const valid = verifyRazorpayWebhookSignature({
    rawBody,
    signature,
    webhookSecret: getRazorpayWebhookSecret(),
  });

  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: {
    event: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          method?: string;
          amount?: number;
          currency?: string;
        };
      };
      refund?: {
        entity?: {
          id?: string;
          payment_id?: string;
          amount?: number;
        };
      };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();

  if (eventId) {
    const { data: existingEvent } = await admin
      .from("payments")
      .select("id")
      .eq("webhook_event_id", eventId)
      .maybeSingle();
    if (existingEvent) {
      return NextResponse.json({ received: true, deduplicated: true });
    }
  }

  const paymentEntity = event.payload?.payment?.entity;

  if (
    (event.event === "payment.captured" || event.event === "order.paid") &&
    paymentEntity?.order_id &&
    paymentEntity?.id
  ) {
    const { data: expectedPayment } = await admin
      .from("payments")
      .select("order_id, amount_paise, currency")
      .eq("razorpay_order_id", paymentEntity.order_id)
      .maybeSingle<{ order_id: string; amount_paise: number; currency: string }>();

    if (!expectedPayment) {
      return NextResponse.json({ received: true, ignored: "unknown_order" });
    }

    if (
      (typeof paymentEntity.amount === "number" &&
        paymentEntity.amount !== expectedPayment.amount_paise) ||
      (paymentEntity.currency &&
        paymentEntity.currency !== (expectedPayment.currency || "INR"))
    ) {
      return NextResponse.json(
        { error: "Webhook payment amount or currency mismatch" },
        { status: 400 }
      );
    }

    const { data: finalizedRows, error: rpcErr } = await admin.rpc(
      "finalize_paid_order",
      {
        p_razorpay_order_id: paymentEntity.order_id,
        p_razorpay_payment_id: paymentEntity.id,
        p_razorpay_signature: null,
        p_method: paymentEntity.method ?? null,
        p_webhook_event_id: eventId,
        p_raw_payload: event,
      }
    );

    if (!rpcErr && Array.isArray(finalizedRows) && finalizedRows.length > 0) {
      const row = finalizedRows[0] as {
        order_id: string;
        order_number: string;
        already_paid?: boolean;
      };
      const generatedTrackingId = generateTrackingId(row.order_number);
      await admin
        .from("orders")
        .update({
          tracking_number: generatedTrackingId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.order_id)
        .is("tracking_number", null);

      if (!row.already_paid) {
        await notifyOrderConfirmedViaLoopInbox({
          admin,
          orderId: row.order_id,
          trackingNumber: generatedTrackingId,
        });
      }
    }

    if (rpcErr?.message?.includes("INSUFFICIENT_STOCK")) {
      await admin
        .from("payments")
        .update({
          razorpay_payment_id: paymentEntity.id,
          method: paymentEntity.method ?? null,
          webhook_event_id: eventId,
          raw_payload: event,
          updated_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", paymentEntity.order_id);

      await admin
        .from("orders")
        .update({
          notes: `URGENT REFUND NEEDED: Webhook captured ${paymentEntity.id}, but item stock ran out concurrently.`,
          updated_at: new Date().toISOString(),
        })
        .eq("id", expectedPayment.order_id);
    }
  } else if (event.event === "payment.failed" && paymentEntity?.order_id) {
    const { data: paymentRow } = await admin
      .from("payments")
      .select("order_id, status")
      .eq("razorpay_order_id", paymentEntity.order_id)
      .maybeSingle<{ order_id: string; status: string }>();

    if (paymentRow && paymentRow.status !== "CAPTURED") {
      await admin
        .from("payments")
        .update({
          razorpay_payment_id: paymentEntity.id ?? null,
          status: "FAILED",
          raw_payload: event,
          updated_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", paymentEntity.order_id);

      await admin
        .from("orders")
        .update({
          payment_status: "FAILED",
          updated_at: new Date().toISOString(),
        })
        .eq("id", paymentRow.order_id)
        .eq("payment_status", "PENDING");
    }
  } else if (
    (event.event === "refund.processed" || event.event === "refund.created") &&
    event.payload?.refund?.entity
  ) {
    const refund = event.payload.refund.entity;
    if (refund.payment_id) {
      const { data: paymentRow } = await admin
        .from("payments")
        .select("id, order_id, refund_id, amount_paise, refund_amount_paise")
        .eq("razorpay_payment_id", refund.payment_id)
        .maybeSingle<{
          id: string;
          order_id: string;
          refund_id: string | null;
          amount_paise: number;
          refund_amount_paise: number;
        }>();

      if (paymentRow && paymentRow.refund_id !== refund.id) {
        const totalRefunded = Math.min(
          paymentRow.amount_paise,
          paymentRow.refund_amount_paise + (refund.amount ?? paymentRow.amount_paise)
        );
        const isFull = totalRefunded >= paymentRow.amount_paise;

        await admin
          .from("payments")
          .update({
            refund_id: refund.id ?? null,
            refund_amount_paise: totalRefunded,
            webhook_event_id: eventId,
            status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
            raw_payload: event,
            updated_at: new Date().toISOString(),
          })
          .eq("id", paymentRow.id);

        await admin
          .from("orders")
          .update({
            payment_status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
            fulfillment_status: isFull ? "CANCELLED" : undefined,
            updated_at: new Date().toISOString(),
          })
          .eq("id", paymentRow.order_id);
      }
    }
  }

  return NextResponse.json({ received: true });
}
