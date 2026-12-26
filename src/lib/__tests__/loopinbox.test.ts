import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildOrderConfirmedPayload,
  formatWhatsAppE164,
} from "../loopinbox.ts";

describe("Loop Inbox CRM WhatsApp helper", () => {
  it("normalizes Indian mobile numbers into E.164 format with +91", () => {
    assert.equal(formatWhatsAppE164("9876543210"), "+919876543210");
    assert.equal(formatWhatsAppE164("09876543210"), "+919876543210");
    assert.equal(formatWhatsAppE164("919876543210"), "+919876543210");
    assert.equal(formatWhatsAppE164("+91 98765 43210"), "+919876543210");
    assert.equal(formatWhatsAppE164("12345"), null);
  });

  it("builds a valid /api/v1/messages text payload when no template is specified", () => {
    const payload = buildOrderConfirmedPayload({
      customerName: "Priya Lakshmi",
      phone: "9876543210",
      orderNumber: "IZZA-01001",
      trackingNumber: "IZTRK-01001",
      totalPaise: 129900,
      itemsSummary: "Aanya Kurti (M/Berry Rose) x1",
      trackUrl: "https://izza-wine.vercel.app/track?id=IZTRK-01001",
    });

    assert.ok(payload);
    assert.equal(payload.to, "+919876543210");
    assert.equal(payload.name, "Priya Lakshmi");
    assert.equal(payload.type, "text");
    assert.match(payload.text ?? "", /Order ID: IZZA-01001/);
    assert.match(payload.text ?? "", /Tracking ID: IZTRK-01001/);
    assert.match(payload.text ?? "", /No return \/ no refund/i);
  });

  it("builds a valid /api/v1/messages template payload when LOOPINBOX_ORDER_TEMPLATE_NAME is set", () => {
    const payload = buildOrderConfirmedPayload(
      {
        customerName: "Priya Lakshmi",
        phone: "9876543210",
        orderNumber: "IZZA-01001",
        trackingNumber: "IZTRK-01001",
        totalPaise: 129900,
        itemsSummary: "Aanya Kurti (M/Berry Rose) x1",
        trackUrl: "https://izza-wine.vercel.app/track?id=IZTRK-01001",
      },
      { templateName: "izza_order_confirmed", templateLanguage: "en" }
    );

    assert.ok(payload);
    assert.equal(payload.type, "template");
    assert.equal(payload.template?.name, "izza_order_confirmed");
    assert.equal(payload.template?.language, "en");
    assert.deepEqual(payload.template?.params, [
      "Priya Lakshmi",
      "IZZA-01001",
      "IZTRK-01001",
      "₹1,299",
      "Aanya Kurti (M/Berry Rose) x1",
      "https://izza-wine.vercel.app/track?id=IZTRK-01001",
    ]);
  });
});
