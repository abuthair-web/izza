import type { Coupon } from "@/types/commerce";
import { AdminCouponsClient } from "@/components/admin/AdminCouponsClient";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  if (!hasSupabaseAdminEnv()) {
    return <p className="text-sm text-muted">Supabase not configured.</p>;
  }
  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return <AdminCouponsClient initialCoupons={(data ?? []) as Coupon[]} />;
}
