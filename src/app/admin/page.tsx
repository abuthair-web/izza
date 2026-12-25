import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  IndianRupee,
  Package,
  ShoppingBag,
  TrendingUp,
  Truck,
} from "lucide-react";
import {
  AdminSalesChart,
  type DailySalesPoint,
} from "@/components/admin/AdminSalesChart";
import { formatINR } from "@/lib/pricing";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  if (!hasSupabaseAdminEnv()) {
    return (
      <div className="border border-border bg-white p-6">
        <h1 className="font-display text-2xl text-ink">
          Sales &amp; Analytics Board
        </h1>
        <p className="mt-2 text-sm text-muted">
          Configure Supabase service keys in <code className="text-ink">.env.local</code> to load live store sales and analytics.
        </p>
      </div>
    );
  }

  const admin = createAdminSupabaseClient();
  const [
    { data: orders },
    { data: orderItems },
    { data: lowStockVariants },
    { count: productCount },
  ] = await Promise.all([
    admin
      .from("orders")
      .select(
        "id, order_number, guest_email, total_paise, payment_status, fulfillment_status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("order_items")
      .select(
        "product_id, title_snapshot, quantity, line_total_paise, orders!inner(payment_status), products(categories(name))"
      )
      .limit(1000),
    admin
      .from("product_variants")
      .select(
        "id, sku, size, color_name, stock_count, low_stock_threshold, products(title)"
      )
      .eq("is_active", true)
      .order("stock_count", { ascending: true })
      .limit(20),
    admin
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
  ]);

  const orderRows = (orders ?? []) as Array<{
    id: string;
    order_number: string;
    guest_email: string;
    total_paise: number;
    payment_status: string;
    fulfillment_status: string;
    created_at: string;
  }>;

  const paidOrders = orderRows.filter((o) => o.payment_status === "PAID");
  const totalSalesPaise = paidOrders.reduce((s, o) => s + o.total_paise, 0);
  const aovPaise =
    paidOrders.length > 0 ? Math.round(totalSalesPaise / paidOrders.length) : 0;

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const last7Date = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const last30Date = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const todaySalesPaise = paidOrders
    .filter((o) => new Date(o.created_at) >= startOfToday)
    .reduce((s, o) => s + o.total_paise, 0);

  const last7SalesPaise = paidOrders
    .filter((o) => new Date(o.created_at) >= last7Date)
    .reduce((s, o) => s + o.total_paise, 0);

  const last30SalesPaise = paidOrders
    .filter((o) => new Date(o.created_at) >= last30Date)
    .reduce((s, o) => s + o.total_paise, 0);

  const pendingShipment = paidOrders.filter((o) =>
    ["NEW", "CONFIRMED", "PACKED"].includes(o.fulfillment_status)
  ).length;

  const captureRate =
    orderRows.length > 0
      ? Math.round((paidOrders.length / orderRows.length) * 100)
      : 0;

  // Build 14-day daily sales series
  const dailySeries: DailySalesPoint[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const nextDay = new Date(day.getTime() + 24 * 60 * 60 * 1000);
    const matching = paidOrders.filter((o) => {
      const d = new Date(o.created_at);
      return d >= day && d < nextDay;
    });
    dailySeries.push({
      dateLabel: `${day.getDate()}/${day.getMonth() + 1}`,
      revenuePaise: matching.reduce((s, o) => s + o.total_paise, 0),
      orderCount: matching.length,
    });
  }

  // Sales by Category + Top Selling Products
  const categoryRevenue = new Map<string, number>();
  const productSales = new Map<
    string,
    { title: string; units: number; revenuePaise: number }
  >();

  for (const row of (orderItems ?? []) as unknown as Array<{
    product_id: string | null;
    title_snapshot: string;
    quantity: number;
    line_total_paise: number;
    orders: { payment_status: string } | null;
    products: { categories: { name: string } | null } | null;
  }>) {
    if (row.orders?.payment_status !== "PAID") continue;
    const catName = row.products?.categories?.name ?? "Other";
    categoryRevenue.set(
      catName,
      (categoryRevenue.get(catName) ?? 0) + row.line_total_paise
    );

    const key = row.product_id ?? row.title_snapshot;
    const prev = productSales.get(key) ?? {
      title: row.title_snapshot,
      units: 0,
      revenuePaise: 0,
    };
    prev.units += row.quantity;
    prev.revenuePaise += row.line_total_paise;
    productSales.set(key, prev);
  }

  const categoryBreakdown = Array.from(categoryRevenue.entries())
    .map(([name, revenuePaise]) => ({ name, revenuePaise }))
    .sort((a, b) => b.revenuePaise - a.revenuePaise);

  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.revenuePaise - a.revenuePaise)
    .slice(0, 5);

  const lowStock = (
    (lowStockVariants ?? []) as unknown as Array<{
      id: string;
      sku: string;
      size: string;
      color_name: string;
      stock_count: number;
      low_stock_threshold: number;
      products: { title: string } | null;
    }>
  ).filter((v) => v.stock_count <= v.low_stock_threshold);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Analytics Board
          </p>
          <h1 className="mt-0.5 font-display text-3xl font-medium text-ink">
            Total Sales &amp; Store Performance
          </h1>
          <p className="mt-1 text-xs text-muted">
            Real-time Razorpay revenue, order velocity, top silhouettes, and stock alerts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products"
            className="inline-flex min-h-[42px] items-center bg-ink px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-accent"
          >
            + Add Product
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex min-h-[42px] items-center border border-border bg-white px-4 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:border-ink"
          >
            Edit Home Photos
          </Link>
        </div>
      </div>

      {/* Top 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-border bg-white p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Total Gross Sales</span>
            <IndianRupee className="h-4 w-4 text-accent" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink tabular-nums">
            {formatINR(totalSalesPaise)}
          </p>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            Today: {formatINR(todaySalesPaise)} &middot; 30d: {formatINR(last30SalesPaise)}
          </p>
        </div>

        <div className="border border-border bg-white p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Last 7 Days Revenue</span>
            <TrendingUp className="h-4 w-4 text-teal" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink tabular-nums">
            {formatINR(last7SalesPaise)}
          </p>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            Avg Order Value: {formatINR(aovPaise)}
          </p>
        </div>

        <div className="border border-border bg-white p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Orders &amp; Capture Rate</span>
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink tabular-nums">
            {paidOrders.length} Paid{" "}
            <span className="text-sm font-normal text-muted">
              / {orderRows.length} total
            </span>
          </p>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            Razorpay capture rate: {captureRate}%
          </p>
        </div>

        <div className="border border-border bg-white p-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>To Pack &amp; Active Catalog</span>
            <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-ink tabular-nums">
            {pendingShipment} Pending
          </p>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            {productCount ?? 0} active garments &middot; {lowStock.length} low-stock
          </p>
        </div>
      </div>

      {/* 14-Day Sales Trend + Department Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AdminSalesChart data={dailySeries} />
        </div>

        <div className="border border-border bg-white p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-medium text-ink">
              Sales by Category
            </h2>
            <BarChart3 className="h-4 w-4 text-accent" aria-hidden="true" />
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="mt-6 text-xs text-muted">
              Category revenue shares appear here once orders are paid via Razorpay.
            </p>
          ) : (
            <ul className="mt-5 space-y-4 text-xs">
              {categoryBreakdown.map((cat) => {
                const pct =
                  totalSalesPaise > 0
                    ? Math.round((cat.revenuePaise / totalSalesPaise) * 100)
                    : 0;
                return (
                  <li key={cat.name}>
                    <div className="flex justify-between font-medium text-ink">
                      <span>{cat.name}</span>
                      <span className="tabular-nums">
                        {formatINR(cat.revenuePaise)} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full bg-stone">
                      <div
                        className="izza-gradient-bar h-full"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Top Selling Products */}
          <div className="mt-7 border-t border-border pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Top Selling Styles
            </h3>
            {topProducts.length === 0 ? (
              <p className="mt-2 text-xs text-muted">No completed sales yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border text-xs">
                {topProducts.map((tp) => (
                  <li
                    key={tp.title}
                    className="flex items-center justify-between py-2"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-medium text-ink">{tp.title}</p>
                      <p className="text-[11px] text-muted">{tp.units} sold</p>
                    </div>
                    <span className="font-semibold tabular-nums text-ink">
                      {formatINR(tp.revenuePaise)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="border border-border bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-ink underline underline-offset-4"
            >
              Manage All Orders
            </Link>
          </div>
          {orderRows.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center text-xs text-muted">
              <ShoppingBag className="mb-2 h-6 w-6" aria-hidden="true" />
              <p>No orders yet. Orders placed via Razorpay appear here immediately.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] uppercase tracking-[0.1em] text-muted">
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Payment</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orderRows.slice(0, 8).map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 pr-3 font-mono font-medium text-ink">
                        {o.order_number}
                      </td>
                      <td className="py-3 pr-3 text-muted">{o.guest_email}</td>
                      <td className="py-3 pr-3">{o.payment_status}</td>
                      <td className="py-3 pr-3">{o.fulfillment_status}</td>
                      <td className="py-3 text-right font-medium tabular-nums">
                        {formatINR(o.total_paise)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="border border-border bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink">Low Stock Alerts</h2>
            <AlertTriangle className="h-4 w-4 text-accent" aria-hidden="true" />
          </div>
          {lowStock.length === 0 ? (
            <div className="mt-4 flex items-center gap-2 text-xs text-muted">
              <Package className="h-4 w-4 text-success" aria-hidden="true" />
              <span>All size &amp; color variants are well stocked.</span>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border text-xs">
              {lowStock.slice(0, 8).map((v) => (
                <li key={v.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-ink">
                      {v.products?.title || v.sku}
                    </p>
                    <p className="text-muted">
                      {v.size} / {v.color_name} &middot; {v.sku}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 font-semibold tabular-nums ${
                      v.stock_count === 0
                        ? "bg-danger/10 text-danger"
                        : "bg-stone text-accent"
                    }`}
                  >
                    {v.stock_count} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
