"use client";

import { formatINR } from "@/lib/pricing";

export interface DailySalesPoint {
  dateLabel: string;
  revenuePaise: number;
  orderCount: number;
}

export function AdminSalesChart({ data }: { data: DailySalesPoint[] }) {
  const maxRevenue = Math.max(1, ...data.map((d) => d.revenuePaise));

  return (
    <div className="border border-border bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-medium text-ink">
            14-Day Sales Trend
          </h2>
          <p className="text-xs text-muted">
            Daily captured Razorpay revenue across the last 14 days
          </p>
        </div>
        <span className="text-xs font-medium text-muted tabular-nums">
          Peak: {formatINR(Math.max(0, ...data.map((d) => d.revenuePaise)))}
        </span>
      </div>

      <div
        className="mt-6 flex h-48 items-end gap-1.5 sm:gap-2.5"
        role="img"
        aria-label="14 day daily sales bar chart"
      >
        {data.map((point) => {
          const pct = Math.max(
            point.revenuePaise > 0 ? 8 : 3,
            Math.round((point.revenuePaise / maxRevenue) * 100)
          );
          return (
            <div
              key={point.dateLabel}
              className="group relative flex flex-1 flex-col items-center justify-end h-full"
            >
              {/* Hover tooltip */}
              <div className="pointer-events-none absolute -top-9 z-10 hidden whitespace-nowrap bg-ink px-2 py-1 text-[10px] font-medium text-white shadow-md group-hover:block">
                {point.dateLabel}: {formatINR(point.revenuePaise)} ({point.orderCount})
              </div>

              <div className="flex w-full flex-1 items-end">
                <div
                  style={{ height: `${pct}%` }}
                  className={`w-full transition-all ${
                    point.revenuePaise > 0
                      ? "bg-ink group-hover:bg-accent"
                      : "bg-stone"
                  }`}
                />
              </div>
              <span className="mt-2 text-[9px] text-muted sm:text-[10px]">
                {point.dateLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
