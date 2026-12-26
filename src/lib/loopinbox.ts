export interface OrderConfirmedMessageInput {
  customerName: string;
  phone: string;
  orderNumber: string;
  trackingNumber: string;
  totalPaise: number;
  itemsSummary: string;
  trackUrl: string;
}

export interface LoopInboxTemplateConfig {
  templateName?: string;
  templateLanguage?: string;
}

export interface LoopInboxMessagePayload {
  to: string;
  name: string;
  type: "text" | "template";
  text?: string;
  template?: {
    name: string;
    language: string;
    params: string[];
  };
}

export function hasLoopInboxEnv(): boolean {
  return Boolean(
    process.env.LOOPINBOX_API_URL?.trim() &&
      process.env.LOOPINBOX_API_KEY?.trim()
  );
}

/**
 * Formats Indian mobile numbers (e.g. 9876543210, 09876543210, 919876543210, +919876543210)
 * into E.164 format (+91XXXXXXXXXX) required by Loop Inbox (/api/v1/messages).
 */
export function formatWhatsAppE164(rawPhone: string): string | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("+")) {
    const cleaned = `+${trimmed.slice(1).replace(/\D/g, "")}`;
    return /^\+[1-9]\d{7,14}$/.test(cleaned) ? cleaned : null;
  }

  let digits = trimmed.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }

  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }

  return null;
}

function formatAmountINR(paise: number): string {
  const rupees = paise / 100;
  const hasFraction = paise % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(rupees);
}

/**
 * Builds the exact JSON request body expected by Loop Inbox CRM (POST /api/v1/messages).
 * Uses `type: "template"` when LOOPINBOX_ORDER_TEMPLATE_NAME is configured, or `type: "text"` otherwise.
 */
export function buildOrderConfirmedPayload(
  input: OrderConfirmedMessageInput,
  config: LoopInboxTemplateConfig = {}
): LoopInboxMessagePayload | null {
  const to = formatWhatsAppE164(input.phone);
  if (!to) return null;

  const customerName = input.customerName.trim() || "Valued Customer";
  const amountFormatted = formatAmountINR(input.totalPaise);
  const templateName = config.templateName?.trim();

  if (templateName) {
    return {
      to,
      name: customerName,
      type: "template",
      template: {
        name: templateName,
        language: config.templateLanguage?.trim() || "en_US",
        params: [
          customerName,
          input.orderNumber,
          input.trackingNumber,
          amountFormatted,
          input.itemsSummary,
          input.trackUrl,
        ],
      },
    };
  }

  return {
    to,
    name: customerName,
    type: "text",
    text: [
      `Hi ${customerName}, your order with IZZA has been confirmed!`,
      ``,
      `Order ID: ${input.orderNumber}`,
      `Tracking ID: ${input.trackingNumber}`,
      `Items: ${input.itemsSummary}`,
      `Amount Paid: ${amountFormatted} (GST included)`,
      ``,
      `Track your order: ${input.trackUrl}`,
      `Policy: No return / no refund (all sales final).`,
    ].join("\n"),
  };
}
