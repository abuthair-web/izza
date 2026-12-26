import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import { getActiveCategories, getStoreSettings } from "@/lib/catalog";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export interface AdminHomepageProductOption {
  id: string;
  title: string;
  slug: string;
  base_price_paise: number;
  is_featured: boolean;
  is_bestseller: boolean;
  is_active: boolean;
  image_url: string;
}

export default async function AdminSettingsPage() {
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    getActiveCategories(),
  ]);

  let products: AdminHomepageProductOption[] = [];
  if (hasSupabaseAdminEnv()) {
    const admin = createAdminSupabaseClient();
    const { data } = await admin
      .from("products")
      .select(
        "id, title, slug, base_price_paise, is_featured, is_bestseller, is_active, product_images(url, sort_order)"
      )
      .order("created_at", { ascending: false });

    products = ((data ?? []) as Array<{
      id: string;
      title: string;
      slug: string;
      base_price_paise: number;
      is_featured: boolean;
      is_bestseller: boolean;
      is_active: boolean;
      product_images?: Array<{ url: string; sort_order: number }>;
    }>).map((p) => {
      const sorted = [...(p.product_images ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      );
      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        base_price_paise: p.base_price_paise,
        is_featured: p.is_featured,
        is_bestseller: p.is_bestseller,
        is_active: p.is_active,
        image_url: sorted[0]?.url || "/images/products/kurti-sidecut-berry.svg",
      };
    });
  }

  return (
    <AdminSettingsClient
      initialSettings={settings}
      products={products}
      categories={categories}
    />
  );
}
