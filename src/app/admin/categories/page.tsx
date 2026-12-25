import type { Category } from "@/types/commerce";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  if (!hasSupabaseAdminEnv()) {
    return <p className="text-sm text-muted">Supabase not configured.</p>;
  }

  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <AdminCategoriesClient initialCategories={(data ?? []) as Category[]} />
  );
}
