"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Coupon } from "@/types/commerce";
import { formatINR } from "@/lib/pricing";

export function AdminCouponsClient({
  initialCoupons,
}: {
  initialCoupons: Coupon[];
}) {
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FLAT">("PERCENT");
  const [value, setValue] = useState("10");
  const [minOrderRupees, setMinOrderRupees] = useState("1999");
  const [maxDiscountRupees, setMaxDiscountRupees] = useState("500");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const numericVal = Number.parseInt(value, 10) || 10;
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          description: description.trim() || null,
          discount_type: discountType,
          value: discountType === "FLAT" ? numericVal * 100 : numericVal,
          min_order_paise: (Number.parseInt(minOrderRupees, 10) || 0) * 100,
          max_discount_paise: maxDiscountRupees
            ? (Number.parseInt(maxDiscountRupees, 10) || 0) * 100
            : null,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create coupon.");
      } else if (data.coupon) {
        setCoupons((prev) => [data.coupon as Coupon, ...prev]);
        setCode("");
        setDescription("");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: Coupon) => {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !c.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setCoupons((prev) =>
        prev.map((x) => (x.id === c.id ? (data.coupon as Coupon) : x))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this promo code?")) return;
    const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    if (res.ok) setCoupons((prev) => prev.filter((x) => x.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-border pb-4">
        <h1 className="font-display text-3xl font-medium text-ink">
          Promo Codes
        </h1>
        <p className="mt-1 text-xs text-muted">
          Create percentage or flat INR discounts verified server-side at Razorpay checkout.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 border border-border bg-surface p-5 sm:grid-cols-3"
      >
        <input
          required
          placeholder="Code (e.g. IZZA15) *"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="h-11 border border-border bg-canvas px-3 font-mono text-sm uppercase"
        />
        <select
          value={discountType}
          onChange={(e) =>
            setDiscountType(e.target.value as "PERCENT" | "FLAT")
          }
          className="h-11 border border-border bg-canvas px-3 text-sm"
        >
          <option value="PERCENT">Percentage (%)</option>
          <option value="FLAT">Flat Discount (₹)</option>
        </select>
        <input
          type="number"
          required
          min={1}
          placeholder={discountType === "PERCENT" ? "Percent e.g. 10" : "Amount ₹"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-11 border border-border bg-canvas px-3 text-sm tabular-nums"
        />
        <input
          type="number"
          min={0}
          placeholder="Min order ₹"
          value={minOrderRupees}
          onChange={(e) => setMinOrderRupees(e.target.value)}
          className="h-11 border border-border bg-canvas px-3 text-sm tabular-nums"
        />
        <input
          type="number"
          min={0}
          placeholder="Max discount cap ₹"
          value={maxDiscountRupees}
          onChange={(e) => setMaxDiscountRupees(e.target.value)}
          className="h-11 border border-border bg-canvas px-3 text-sm tabular-nums"
        />
        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="h-11 border border-border bg-canvas px-3 text-sm"
        />
        {error && <p className="text-xs text-danger sm:col-span-3">{error}</p>}
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? "Creating..." : "Create Promo Code"}</span>
          </button>
        </div>
      </form>

      <div className="overflow-x-auto border border-border bg-surface">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas text-[11px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono font-semibold text-ink">
                  {c.code}
                </td>
                <td className="px-4 py-3">
                  {c.discount_type === "PERCENT"
                    ? `${c.value}%`
                    : formatINR(c.value)}
                </td>
                <td className="px-4 py-3 tabular-nums">
                  {formatINR(c.min_order_paise)}
                </td>
                <td className="px-4 py-3 tabular-nums">{c.used_count}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(c)}
                    className={`px-2.5 py-1 text-[11px] font-medium ${
                      c.is_active
                        ? "bg-success/10 text-success"
                        : "bg-stone text-muted"
                    }`}
                  >
                    {c.is_active ? "Active" : "Paused"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    aria-label={`Delete ${c.code}`}
                    className="inline-flex h-8 w-8 items-center justify-center text-danger"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
