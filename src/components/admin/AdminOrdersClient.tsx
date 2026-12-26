"use client";

import { useState } from "react";
import { Sparkles, Truck, X } from "lucide-react";
import type { OrderItemRecord, OrderRecord, PaymentRecord } from "@/types/commerce";
import { formatINR } from "@/lib/pricing";
import { generateTrackingId } from "@/lib/tracking";

type AdminOrderRow = OrderRecord & {
  order_items: OrderItemRecord[];
  payments: PaymentRecord[];
};

const FULFILLMENT_STATUSES = [
  "NEW",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: AdminOrderRow[];
}) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);

  const [fulfillmentStatus, setFulfillmentStatus] = useState<string>("CONFIRMED");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [locationNote, setLocationNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openOrderModal = (o: AdminOrderRow) => {
    setSelectedOrder(o);
    setFulfillmentStatus(o.fulfillment_status);
    setCourierName(o.courier_name ?? "");
    setTrackingNumber(
      o.tracking_number ?? generateTrackingId(o.order_number)
    );
    setTrackingUrl(o.tracking_url ?? "");
    setLocationNote(o.notes ?? "");
    setFeedback(null);
  };

  const handleSaveFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    setFeedback(null);
    try {
      const cleanTracking =
        trackingNumber.trim() || generateTrackingId(selectedOrder.order_number);

      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment_status: fulfillmentStatus,
          courier_name: courierName.trim() || null,
          tracking_number: cleanTracking,
          tracking_url: trackingUrl.trim() || null,
          notes: locationNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Update failed.");
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === selectedOrder.id
              ? {
                  ...o,
                  fulfillment_status:
                    data.order.fulfillment_status ?? o.fulfillment_status,
                  courier_name: data.order.courier_name,
                  tracking_number: data.order.tracking_number,
                  tracking_url: data.order.tracking_url,
                  notes: data.order.notes,
                }
              : o
          )
        );
        setSelectedOrder((prev) =>
          prev
            ? {
                ...prev,
                fulfillment_status:
                  data.order.fulfillment_status ?? prev.fulfillment_status,
                courier_name: data.order.courier_name,
                tracking_number: data.order.tracking_number,
                tracking_url: data.order.tracking_url,
                notes: data.order.notes,
              }
            : null
        );
        setTrackingNumber(cleanTracking);
        setFeedback("Shipment tracking & status saved.");
      }
    } finally {
      setSaving(false);
    }
  };

  const filtered = orders.filter((o) => {
    const matchesQuery =
      !query.trim() ||
      o.order_number.toLowerCase().includes(query.toLowerCase()) ||
      (o.tracking_number ?? "").toLowerCase().includes(query.toLowerCase()) ||
      o.guest_email.toLowerCase().includes(query.toLowerCase()) ||
      o.guest_phone.includes(query);

    const matchesStatus =
      statusFilter === "ALL" ||
      o.payment_status === statusFilter ||
      o.fulfillment_status === statusFilter;

    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-display text-3xl font-semibold text-plum">
          Orders &amp; Tracking
        </h1>
        <p className="mt-1 text-xs text-muted">
          Manage confirmed orders, assign Tracking IDs, and update live shipment location for WhatsApp &amp; website tracking.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search order #, Tracking ID, WhatsApp #, or email..."
          className="h-11 w-full max-w-sm rounded-full border border-border bg-surface px-4 text-sm focus:border-plum focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-full border border-border bg-surface px-4 text-xs font-medium"
        >
          <option value="ALL">All Orders</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending Payment</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PACKED">Packed</option>
          <option value="SHIPPED">Shipped / In Transit</option>
          <option value="DELIVERED">Delivered</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas text-[11px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3">Order &amp; Tracking ID</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Customer / WhatsApp</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Shipment</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  No orders yet.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <p className="font-mono font-semibold text-ink">
                      {o.order_number}
                    </p>
                    <p className="font-mono text-[11px] text-teal">
                      {o.tracking_number ?? "Not assigned"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(o.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">
                      {o.shipping_address.full_name}
                    </p>
                    <p className="text-[11px] text-muted">
                      WhatsApp: {o.guest_phone}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        o.payment_status === "PAID"
                          ? "bg-success/10 text-success"
                          : "bg-stone text-muted"
                      }`}
                    >
                      {o.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">
                    {o.fulfillment_status}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatINR(o.total_paise)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openOrderModal(o)}
                      className="font-semibold text-plum underline underline-offset-4"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail & Tracking Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/50 p-4 py-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.order_number}`}
        >
          <div className="w-full max-w-2xl rounded-3xl bg-surface p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-muted">
                  Order &amp; Tracking
                </p>
                <h2 className="font-mono text-xl font-semibold text-ink">
                  {selectedOrder.order_number}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-canvas"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-canvas p-4">
                <p className="font-semibold uppercase tracking-[0.12em] text-muted">
                  Customer &amp; WhatsApp
                </p>
                <p className="mt-2 font-medium text-ink">
                  {selectedOrder.shipping_address.full_name}
                </p>
                <p className="font-semibold text-teal">
                  WhatsApp: +91 {selectedOrder.guest_phone}
                </p>
                <p className="text-muted">{selectedOrder.guest_email}</p>
                <p className="mt-2 text-muted">
                  {selectedOrder.shipping_address.line1},{" "}
                  {selectedOrder.shipping_address.city},{" "}
                  {selectedOrder.shipping_address.state}{" "}
                  {selectedOrder.shipping_address.postal_code}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-canvas p-4">
                <p className="font-semibold uppercase tracking-[0.12em] text-muted">
                  Razorpay Payment
                </p>
                <p className="mt-2 text-ink">
                  Status: <strong>{selectedOrder.payment_status}</strong>
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  Order: {selectedOrder.payments?.[0]?.razorpay_order_id ?? "—"}
                </p>
                <p className="font-mono text-[11px] text-muted">
                  Payment: {selectedOrder.payments?.[0]?.razorpay_payment_id ?? "—"}
                </p>
                <p className="mt-2 font-semibold text-ink tabular-nums">
                  Total: {formatINR(selectedOrder.total_paise)}
                </p>
              </div>
            </div>

            <ul className="divide-y divide-border border-y border-border text-xs">
              {selectedOrder.order_items.map((item) => (
                <li key={item.id} className="flex justify-between py-2.5">
                  <span>
                    <strong className="text-ink">{item.title_snapshot}</strong> (
                    {item.size_snapshot} / {item.color_snapshot}) &times;{" "}
                    {item.quantity}
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatINR(item.line_total_paise)}
                  </span>
                </li>
              ))}
            </ul>

            <form onSubmit={handleSaveFulfillment} className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em] text-plum">
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  <span>Shipment &amp; Live Tracking</span>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setTrackingNumber(
                      generateTrackingId(selectedOrder.order_number)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-teal/40 bg-tint-teal px-3 py-1 text-[11px] font-semibold text-teal hover:bg-teal hover:text-white"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Generate Tracking ID
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={fulfillmentStatus}
                  onChange={(e) => setFulfillmentStatus(e.target.value)}
                  className="h-11 rounded-xl border border-border bg-canvas px-3 text-sm"
                >
                  {FULFILLMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Courier Partner (e.g. Delhivery, ST Courier)"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="h-11 rounded-xl border border-border bg-canvas px-3 text-sm"
                />
                <input
                  placeholder="Tracking ID (e.g. IZTRK-01001 or AWB)"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="h-11 rounded-xl border border-border bg-canvas px-3 font-mono text-sm"
                />
                <input
                  placeholder="Courier Tracking URL (Optional)"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  className="h-11 rounded-xl border border-border bg-canvas px-3 text-sm"
                />
                <input
                  placeholder="Where is it now? (e.g. Dispatched from Salem Hub to Chennai)"
                  value={locationNote}
                  onChange={(e) => setLocationNote(e.target.value)}
                  className="h-11 rounded-xl border border-border bg-canvas px-3 text-sm sm:col-span-2"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="izza-btn-primary min-h-[44px] rounded-full px-6 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                {saving ? "Saving…" : "Save Tracking Update"}
              </button>
            </form>

            <div className="rounded-2xl border border-border bg-tint-rose/40 px-4 py-3 text-xs text-ink-muted">
              <strong className="text-danger">Store Policy:</strong> No returns or refunds after order confirmation. Send the Tracking ID above to customer&apos;s WhatsApp (+91 {selectedOrder.guest_phone}).
            </div>

            {feedback && (
              <p className="text-xs font-semibold text-teal">{feedback}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
