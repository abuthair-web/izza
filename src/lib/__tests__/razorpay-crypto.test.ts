import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createRazorpayPaymentSignature,
  createRazorpayWebhookSignature,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "../razorpay-crypto.ts";

describe("Razorpay signature verification", () => {
  it("validates genuine payment signatures and rejects tampered values", () => {
    const secret = "rzp_test_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const signature = createRazorpayPaymentSignature(orderId, paymentId, secret);

    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
        keySecret: secret,
      }),
      true
    );

    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: "pay_TAMPERED",
        razorpaySignature: signature,
        keySecret: secret,
      }),
      false
    );

    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: "deadbeef",
        keySecret: secret,
      }),
      false
    );
  });

  it("validates raw-body webhook signatures and rejects modified payloads", () => {
    const webhookSecret = "whsec_izza_test";
    const payload = JSON.stringify({
      event: "payment.captured",
      payload: { payment: { entity: { id: "pay_1", order_id: "order_1" } } },
    });
    const sig = createRazorpayWebhookSignature(payload, webhookSecret);

    assert.equal(
      verifyRazorpayWebhookSignature({
        rawBody: payload,
        signature: sig,
        webhookSecret,
      }),
      true
    );

    assert.equal(
      verifyRazorpayWebhookSignature({
        rawBody: payload + " ",
        signature: sig,
        webhookSecret,
      }),
      false
    );
  });
});
