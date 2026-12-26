"use client";

import { useState } from "react";
import {
  Check,
  ExternalLink,
  MapPin,
  Package,
  Search,
  Truck,
} from "lucide-react";
import {
  TRACKING_STAGES,
  getTrackingStageIndex,
} from "@/lib/tracking";
import type { TrackedOrderPayload } from "@/lib/tracking-server";

export function TrackOrderClient({
  initialQuery = "",
  initialResult = null,
  initialError = null,
  supportPhone,
}: {
  initialQuery?: string;
  initialResult?: TrackedOrderPayload | null;
  initialError?: string | null;
  supportPhone: string;
}) {
  const [trackingInput, setTrackingInput] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [result, setResult] = useState<TrackedOrderPayload | null>(initialResult);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = trackingInput.trim();
    if (clean.length < 3) {
      setError("Please enter your Tracking ID (e.g. IZTRK-01001) or Order ID.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?id=${encodeURIComponent(clean)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to find shipment.");
        setResult(null);
      } else {
        setResult(data as TrackedOrderPayload);
      }
    } catch {
      setError("Network error while checking order status. Please try again.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const activeIndex = result ? getTrackingStageIndex(result.fulfillmentStatus) : 0;
  const isCancelled = result?.fulfillmentStatus === "CANCELLED";

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-7"
      >
        <label
          htmlFor="tracking-id-input"
          className="block text-xs font-bold uppercase tracking-[0.14em] text-plum"
        >
          Tracking ID or Order ID
        </label>
        <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
          <input
            id="tracking-id-input"
            type="text"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="e.g. IZTRK-01001 or IZZA-01001"
            className="h-12 flex-1 rounded-full border border-border bg-canvas px-5 font-mono text-sm uppercase text-ink placeholder:normal-case placeholder:font-sans placeholder:text-muted/70 focus:border-plum focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="izza-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 text-xs font-semibold uppercase tracking-[0.16em] disabled:opacity-50"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? "Checking…" : "Track Order"}</span>
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger"
          >
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="space-y-6 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-teal px-3 py-1 text-xs font-semibold text-teal">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                {isCancelled
                  ? "Cancelled"
                  : TRACKING_STAGES[activeIndex]?.label ?? result.fulfillmentStatus}
              </span>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
                Tracking ID:{" "}
                <span className="font-mono text-plum select-all">
                  {result.trackingNumber}
                </span>
              </h2>
              <p className="mt-1 text-xs text-muted">
                Order ID:{" "}
                <span className="font-mono font-semibold text-ink">
                  {result.orderNumber}
                </span>
                {result.destinationCity ? (
                  <>
                    {" "}
                    &middot; Destination: {result.destinationCity}
                    {result.destinationState ? `, ${result.destinationState}` : ""}
                  </>
                ) : null}
              </p>
            </div>

            {result.trackingUrl && (
              <a
                href={result.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="izza-btn-teal inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 text-xs font-semibold uppercase tracking-[0.12em]"
              >
                <span>Open Courier Link</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Current Location / Status Banner */}
          <div className="flex items-start gap-3 rounded-2xl border border-plum/20 bg-tint-plum/40 p-4">
            <MapPin
              className="mt-0.5 h-5 w-5 shrink-0 text-plum"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-plum">
                Current Status
              </p>
              <p className="mt-1 text-sm font-medium text-ink">
                {result.statusLocation}
              </p>
              {result.courierName && (
                <p className="mt-1 text-xs text-muted">
                  Courier Partner:{" "}
                  <strong className="text-ink">{result.courierName}</strong>
                </p>
              )}
              <p className="mt-1 text-[11px] text-muted">
                Last updated:{" "}
                {new Date(result.updatedAt).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </div>

          {/* 5-Stage Shipment Timeline */}
          {!isCancelled && (
            <ol className="space-y-3 pt-1">
              {TRACKING_STAGES.map((stage, idx) => {
                const done = idx <= activeIndex;
                const current = idx === activeIndex;
                return (
                  <li key={stage.key} className="flex items-start gap-3.5">
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        done
                          ? "border-teal bg-teal text-white"
                          : "border-border bg-canvas text-muted"
                      } ${current ? "ring-4 ring-teal/15" : ""}`}
                    >
                      {done ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div className="min-w-0 flex-1 pb-2 border-b border-border/60 last:border-b-0">
                      <p
                        className={`text-sm font-semibold ${
                          done ? "text-ink" : "text-muted"
                        }`}
                      >
                        {stage.label}
                      </p>
                      <p className="text-xs text-muted">{stage.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Items inside shipment */}
          <div className="rounded-2xl border border-border bg-canvas p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-ink">
              <Package className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Items in Shipment ({result.itemsCount})</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-muted">
              {result.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="font-medium text-ink">
                    {item.title} ({item.size} / {item.color})
                  </span>
                  <span className="tabular-nums">&times; {item.quantity}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-center text-xs text-muted">
            Questions about dispatch? Reach our Salem team at{" "}
            <a
              href={`tel:${supportPhone.replace(/\s+/g, "")}`}
              className="font-semibold text-plum underline underline-offset-4"
            >
              {supportPhone}
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}
