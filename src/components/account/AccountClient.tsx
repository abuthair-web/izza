"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, MapPin, Package, Plus, RotateCw, Trash2 } from "lucide-react";
import type { Address, OrderItemRecord, OrderRecord } from "@/types/commerce";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/pricing";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

type OrderWithItems = OrderRecord & { order_items: OrderItemRecord[] };

interface AccountClientProps {
  userEmail: string | null;
  fullName: string | null;
  isAdmin: boolean;
  initialOrders: OrderWithItems[];
  initialAddresses: Address[];
}

export function AccountClient({
  userEmail,
  fullName,
  isAdmin,
  initialOrders,
  initialAddresses,
}: AccountClientProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const [tab, setTab] = useState<"orders" | "addresses">("orders");
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [showAddForm, setShowAddForm] = useState(false);
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    full_name: fullName ?? "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postal_code: "",
    is_default: true,
  });
  const [addrError, setAddrError] = useState<string | null>(null);
  const [savingAddr, setSavingAddr] = useState(false);

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const handleReorder = async (order: OrderWithItems) => {
    setReorderingId(order.id);
    for (const item of order.order_items) {
      if (item.variant_id) {
        await addItem(item.variant_id, item.quantity);
      }
    }
    setReorderingId(null);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError(null);
    setSavingAddr(true);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addrForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setAddrError(data.error || "Unable to save address.");
      } else if (data.address) {
        setAddresses((prev) => [data.address as Address, ...prev]);
        setShowAddForm(false);
        setAddrForm({
          label: "Home",
          full_name: fullName ?? "",
          phone: "",
          line1: "",
          line2: "",
          city: "",
          state: "",
          postal_code: "",
          is_default: false,
        });
      }
    } catch {
      setAddrError("Network error saving address.");
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            My Account
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-ink sm:text-4xl">
            {fullName ? `Welcome back, ${fullName}` : "Your IZZA Wardrobe"}
          </h1>
          <p className="mt-1 text-xs text-muted">{userEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center border border-ink bg-ink px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[44px] items-center gap-2 border border-border bg-surface px-4 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex gap-6 border-b border-border">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-[0.14em] ${
            tab === "orders"
              ? "border-b-2 border-ink text-ink"
              : "text-muted hover:text-ink"
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          <span>Orders ({initialOrders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("addresses")}
          className={`inline-flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-[0.14em] ${
            tab === "addresses"
              ? "border-b-2 border-ink text-ink"
              : "text-muted hover:text-ink"
          }`}
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>Saved Addresses ({addresses.length})</span>
        </button>
      </div>

      {tab === "orders" ? (
        <div className="mt-8 space-y-6">
          {initialOrders.length === 0 ? (
            <div className="border border-border bg-surface p-10 text-center">
              <p className="font-display text-2xl text-ink">No orders placed yet</p>
              <p className="mt-2 text-sm text-muted">
                Your order confirmations, tracking links, and receipts will appear here.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex min-h-[46px] items-center bg-ink px-7 text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            initialOrders.map((order) => (
              <div
                key={order.id}
                className="border border-border bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <span className="text-muted">Order </span>
                      <span className="font-mono font-semibold text-ink">
                        {order.order_number}
                      </span>
                    </div>
                    <span className="text-muted">
                      {new Date(order.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink">
                      {order.fulfillment_status}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${
                        order.payment_status === "PAID"
                          ? "bg-success/10 text-success"
                          : "bg-stone text-muted"
                      }`}
                    >
                      {order.payment_status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-semibold text-ink tabular-nums">
                      {formatINR(order.total_paise)}
                    </span>
                  </div>
                </div>

                <ul className="divide-y divide-border py-2">
                  {order.order_items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-3">
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-stone">
                        <Image
                          src={
                            item.image_snapshot ||
                            "/images/products/ivory-linen-dress.svg"
                          }
                          alt={item.title_snapshot}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">
                          {item.title_snapshot}
                        </p>
                        <p className="text-xs text-muted">
                          Size: {item.size_snapshot} · Color: {item.color_snapshot} · Qty{" "}
                          {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-ink tabular-nums">
                        {formatINR(item.line_total_paise)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
                  <div className="text-muted">
                    {order.tracking_number ? (
                      <span>
                        Courier: <strong className="text-ink">{order.courier_name}</strong>{" "}
                        · Tracking:{" "}
                        {order.tracking_url ? (
                          <a
                            href={order.tracking_url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-ink underline"
                          >
                            {order.tracking_number}
                          </a>
                        ) : (
                          <span className="font-mono text-ink">
                            {order.tracking_number}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span>
                        Shipping to {order.shipping_address.city},{" "}
                        {order.shipping_address.state}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={reorderingId === order.id}
                      onClick={() => handleReorder(order)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-border px-4 font-medium text-ink hover:border-ink disabled:opacity-45"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {reorderingId === order.id ? "Adding..." : "Reorder"}
                      </span>
                    </button>
                    <Link
                      href={`/order-confirmation/${order.order_number}`}
                      className="inline-flex min-h-[40px] items-center bg-ink px-4 font-medium text-white"
                    >
                      View Receipt
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink">Address Book</h2>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Address</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddAddress}
              className="mb-8 grid grid-cols-1 gap-4 border border-border bg-surface p-5 sm:grid-cols-2"
            >
              <input
                placeholder="Label (Home / Work)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                className="h-11 border border-border bg-canvas px-3 text-sm"
              />
              <input
                placeholder="Full Name *"
                required
                value={addrForm.full_name}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, full_name: e.target.value })
                }
                className="h-11 border border-border bg-canvas px-3 text-sm"
              />
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                placeholder="10-digit Mobile (numbers only) *"
                required
                value={addrForm.phone}
                onChange={(e) =>
                  setAddrForm({
                    ...addrForm,
                    phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                  })
                }
                className="h-11 border border-border bg-canvas px-3 text-sm tabular-nums"
              />
              <input
                placeholder="PIN Code *"
                required
                maxLength={6}
                value={addrForm.postal_code}
                onChange={(e) =>
                  setAddrForm({
                    ...addrForm,
                    postal_code: e.target.value.replace(/\D/g, ""),
                  })
                }
                className="h-11 border border-border bg-canvas px-3 text-sm"
              />
              <input
                placeholder="Address Line 1 *"
                required
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="h-11 border border-border bg-canvas px-3 text-sm sm:col-span-2"
              />
              <input
                placeholder="City *"
                required
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                className="h-11 border border-border bg-canvas px-3 text-sm"
              />
              <input
                placeholder="State *"
                required
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                className="h-11 border border-border bg-canvas px-3 text-sm"
              />
              {addrError && (
                <p className="text-xs text-danger sm:col-span-2">{addrError}</p>
              )}
              <div className="flex gap-3 sm:col-span-2">
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="min-h-[44px] bg-ink px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                >
                  {savingAddr ? "Saving..." : "Save Address"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[44px] border border-border px-5 text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-start justify-between border border-border bg-surface p-5 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">
                    {addr.full_name}{" "}
                    {addr.label ? (
                      <span className="ml-1 text-xs font-normal text-muted">
                        ({addr.label})
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-xs text-muted">{addr.line1}</p>
                  <p className="text-xs text-muted">
                    {addr.city}, {addr.state} {addr.postal_code}
                  </p>
                  <p className="mt-1 text-xs text-muted">Phone: {addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr.id)}
                  aria-label="Delete address"
                  className="flex h-10 w-10 items-center justify-center text-muted hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
