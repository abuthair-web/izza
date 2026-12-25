"use client";

import { useState } from "react";
import { RotateCcw, X } from "lucide-react";
import type { OrderItemRecord, OrderRecord, PaymentRecord } from "@/types/commerce";
import { formatINR } from "@/lib/pricing";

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
  const [refundRupees, setRefundRupees] = useState("");
  const [restoreStock, setRestoreStock] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openOrderModal = (o: AdminOrderRow) => {
    setSelectedOrder(o);
    setFulfillmentStatus(o.fulfillment_status);
    setCourierName(o.courier_name ?? "");
    setTrackingNumber(o.tracking_number ?? "");
    setTrackingUrl(o.tracking_url ?? "");
    const payment = o.payments?.[0];
    const remaining = payment
      ? Math.max(0, payment.amount_paise - payment.refund_amount_paise)
      : 0;
    setRefundRupees(remaining > 0 ? String(Math.round(remaining / 100)) : "");
    setFeedback(null);
  };

  const handleSaveFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment_status: fulfillmentStatus,
          courier_name: courierName.trim() || null,
          tracking_number: trackingNumber.trim() || null,
          tracking_url: trackingUrl.trim() || null,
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
                }
              : o
          )
        );
        setFeedback("Fulfillment status saved.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRefund = async () => {
    if (!selectedOrder) return;
    const rupees = Number(refundRupees);
    if (!Number.isFinite(rupees) || rupees <= 0) {
      setFeedback("Enter a valid refund amount in INR.");
      return;
    }
    if (
      !confirm(
        `Issue ₹${rupees} Razorpay refund for ${selectedOrder.order_number}?`
      )
    ) {
      return;
    }

    setRefunding(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount_paise: Math.round(rupees * 100),
          restore_stock: restoreStock,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Refund failed.");
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === selectedOrder.id
              ? { ...o, payment_status: data.paymentStatus }
              : o
          )
        );
        setFeedback(`Refund ${data.refundId} processed (${data.paymentStatus}).`);
      }
    } finally {
      setRefunding(false);
    }
  };

  const filtered = orders.filter((o) => {
    const matchesQuery =
      !query.trim() ||
      o.order_number.toLowerCase().includes(query.toLowerCase()) ||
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
        <h1 className="font-display text-3xl font-medium text-ink">
          Orders & Fulfillment
        </h1>
        <p className="mt-1 text-xs text-muted">
          Track Razorpay captures, dispatch shipments, and issue refunds.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search order #, email, or phone..."
          className="h-11 w-full max-w-sm border border-border bg-surface px-3.5 text-sm focus:border-ink focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 border border-border bg-surface px-3 text-xs font-medium"
        >
          <option value="ALL">All Orders</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending Payment</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      <div className="overflow-x-auto border border-border bg-surface">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas text-[11px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Fulfillment</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-mono font-semibold text-ink">
                  {o.order_number}
                </td>
                <td className="px-4 py-3 text-muted">
                  {new Date(o.created_at).toLocaleDateString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">
                    {o.shipping_address.full_name}
                  </p>
                  <p className="text-[11px] text-muted">{o.guest_email}</p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 text-[11px] font-medium ${
                      o.payment_status === "PAID"
                        ? "bg-success/10 text-success"
                        : "bg-stone text-muted"
                    }`}
                  >
                    {o.payment_status}
                  </span>
                </td>
                <td className="px-4 py-3">{o.fulfillment_status}</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">
                  {formatINR(o.total_paise)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openOrderModal(o)}
                    className="font-medium text-ink underline underline-offset-4"
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail & Fulfillment Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/50 p-4 py-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.order_number}`}
        >
          <div className="w-full max-w-2xl bg-surface p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-muted">
                  Order Details
                </p>
                <h2 className="font-mono text-xl font-semibold text-ink">
                  {selectedOrder.order_number}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="flex h-10 w-10 items-center justify-center text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div className="border border-border bg-canvas p-4">
                <p className="font-semibold uppercase tracking-[0.12em] text-muted">
                  Customer & Shipping
                </p>
                <p className="mt-2 font-medium text-ink">
                  {selectedOrder.shipping_address.full_name}
                </p>
                <p className="text-muted">{selectedOrder.guest_email}</p>
                <p className="text-muted">{selectedOrder.guest_phone}</p>
                <p className="mt-2 text-muted">
                  {selectedOrder.shipping_address.line1},{" "}
                  {selectedOrder.shipping_address.city},{" "}
                  {selectedOrder.shipping_address.state}{" "}
                  {selectedOrder.shipping_address.postal_code}
                </p>
              </div>

              <div className="border border-border bg-canvas p-4">
                <p className="font-semibold uppercase tracking-[0.12em] text-muted">
                  Razorpay Transaction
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
              <p className="font-semibold uppercase tracking-[0.12em] text-ink">
                Update Fulfillment
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={fulfillmentStatus}
                  onChange={(e) => setFulfillmentStatus(e.target.value)}
                  className="h-11 border border-border bg-canvas px-3 text-sm"
                >
                  {FULFILLMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Courier Name (e.g. Delhivery, BlueDart)"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="h-11 border border-border bg-canvas px-3 text-sm"
                />
                <input
                  placeholder="Tracking Number / AWB"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="h-11 border border-border bg-canvas px-3 text-sm"
                />
                <input
                  placeholder="Tracking URL"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  className="h-11 border border-border bg-canvas px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] bg-ink px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                {saving ? "Saving..." : "Save Shipment Status"}
              </button>
            </form>

            {/* Razorpay Refund Box */}
            {selectedOrder.payments?.[0]?.razorpay_payment_id &&
              selectedOrder.payment_status !== "REFUNDED" && (
                <div className="border-t border-border pt-4 text-xs space-y-3">
                  <p className="font-semibold uppercase tracking-[0.12em] text-danger">
                    Issue Razorpay Refund
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      placeholder="Amount ₹"
                      value={refundRupees}
                      onChange={(e) => setRefundRupees(e.target.value)}
                      className="h-10 w-36 border border-border bg-canvas px-3 text-sm tabular-nums"
                    />
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={restoreStock}
                        onChange={(e) => setRestoreStock(e.target.checked)}
                        className="h-4 w-4 accent-ink"
                      />
                      <span>Restore inventory stock</span>
                    </label>
                    <button
                      type="button"
                      disabled={refunding}
                      onClick={handleRefund}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-danger px-4 font-semibold text-danger hover:bg-danger/5"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{refunding ? "Refunding..." : "Process Refund"}</span>
                    </button>
                  </div>
                </div>
              )}

            {feedback && (
              <p className="text-xs font-medium text-ink">{feedback}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
