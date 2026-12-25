import type { Category, ProductWithDetails } from "@/types/commerce";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  if (!hasSupabaseAdminEnv()) {
    return <p className="text-sm text-muted">Supabase not configured.</p>;
  }

  const admin = createAdminSupabaseClient();
  const [{ data: productsData }, { data: catData }] = await Promise.all([
    admin
      .from("products")
      .select(
        `
        *,
        categories ( id, name, slug ),
        product_images ( * ),
        product_variants ( * )
        `
      )
      .order("created_at", { ascending: false }),
    admin.from("categories").select("*").order("sort_order", { ascending: true }),
  ]);

  const products = (productsData ?? []).map((row: Record<string, unknown>) => ({
    ...(row as unknown as ProductWithDetails),
    category: (row.categories as Category | null) ?? null,
    images: ((row.product_images as ProductWithDetails["images"]) ?? []).sort(
      (a, b) => a.sort_order - b.sort_order
    ),
    variants: (row.product_variants as ProductWithDetails["variants"]) ?? [],
  }));

  return (
    <AdminProductsClient
      initialProducts={products}
      categories={(catData ?? []) as Category[]}
    />
  );
}
