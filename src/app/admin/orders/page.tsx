import type { OrderItemRecord, OrderRecord, PaymentRecord } from "@/types/commerce";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  if (!hasSupabaseAdminEnv()) {
    return <p className="text-sm text-muted">Supabase not configured.</p>;
  }

  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from("orders")
    .select("*, order_items(*), payments(*)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AdminOrdersClient
      initialOrders={
        (data ?? []) as Array<
          OrderRecord & {
            order_items: OrderItemRecord[];
            payments: PaymentRecord[];
          }
        >
      }
    />
  );
}
