import type {
  Category,
  ProductImage,
  ProductVariant,
  ProductWithDetails,
  StoreSettings,
} from "@/types/commerce";
import { hasSupabasePublicEnv } from "./supabase/env";
import { createPublicSupabaseClient } from "./supabase/public";
import { getTotalStock } from "./variants";

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  store_name: "IZZA",
  tagline: "Love Yourself, Everyday.",
  support_email: "care@izza.shop",
  support_phone: "08220847455",
  store_address:
    "Shuttari Complex, Junction Main Rd, Near Sona College, Salem, Tamil Nadu 636005",
  instagram_url:
    "https://www.instagram.com/izzasalemwomenswear?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==",
  gstin: null,
  flat_shipping_paise: 0,
  free_shipping_threshold_paise: 0,
  return_window_days: 7,
  announcement_text:
    "Love Yourself, Everyday. • Salem Flagship • GST-Inclusive Pricing & Razorpay Checkout",
  razorpay_enabled: true,
  hero_image_url: "/images/hero-editorial.svg",
  hero_eyebrow: "Salem Flagship • Love Yourself, Everyday.",
  hero_title: "Effortless Kurtis, Western Wear & Tailored Bottoms.",
  hero_subtitle:
    "Discover side-cut & umbrella-cut kurtis, 2-piece & 3-piece sets, unstitched chudidhar materials, western tops, co-ord sets, maxi dresses, and everyday bottom wear.",
  showcase_cards: [
    {
      id: "kurtis-suits",
      title: "Kurtis & Suits",
      subtitle: "Side-cut, umbrella-cut, 2pc & 3pc kurti sets",
      image_url: "/images/products/kurti-sidecut-berry.svg",
      href: "/categories/kurtis-suits",
    },
    {
      id: "western-casual",
      title: "Western & Casual Wear",
      subtitle: "Western tops, co-ord sets & maxi dresses",
      image_url: "/images/products/coord-sand.svg",
      href: "/categories/western-casual-wear",
    },
    {
      id: "bottom-wear",
      title: "Bottom Wear",
      subtitle: "Palazzo, patiyala, straight pants, leggings & jeans",
      image_url: "/images/products/palazzo-ivory.svg",
      href: "/categories/bottom-wear",
    },
    {
      id: "chudidhar-materials",
      title: "Unstitched & Festive Sets",
      subtitle: "Unstitched chudidhar materials & 3-piece sets",
      image_url: "/images/products/chudidhar-unstitched-emerald.svg",
      href: "/categories/kurtis-suits?sub=Unstitched%20Chudidhar%20Material",
    },
  ],
};

export async function getStoreSettings(): Promise<StoreSettings> {
  if (!hasSupabasePublicEnv()) return DEFAULT_STORE_SETTINGS;
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle<StoreSettings>();
    if (error || !data) return DEFAULT_STORE_SETTINGS;
    return data;
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function getActiveCategories(): Promise<Category[]> {
  if (!hasSupabasePublicEnv()) return [];
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, description, image_url, sort_order, is_active")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error || !data) return [];
    return data as Category[];
  } catch {
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (!hasSupabasePublicEnv()) return null;
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, description, image_url, sort_order, is_active")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle<Category>();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

type RawProductRow = Omit<ProductWithDetails, "category" | "images" | "variants"> & {
  categories: Pick<Category, "id" | "name" | "slug"> | Pick<Category, "id" | "name" | "slug">[] | null;
  product_images: ProductImage[] | null;
  product_variants: ProductVariant[] | null;
};

function normalizeProductRow(row: RawProductRow): ProductWithDetails {
  const category = Array.isArray(row.categories)
    ? row.categories[0] ?? null
    : row.categories ?? null;

  return {
    id: row.id,
    category_id: row.category_id,
    subcategory: row.subcategory ?? null,
    title: row.title,
    slug: row.slug,
    subtitle: row.subtitle,
    description: row.description,
    fabric_care: row.fabric_care,
    fit_notes: row.fit_notes,
    base_price_paise: row.base_price_paise,
    compare_at_price_paise: row.compare_at_price_paise,
    gst_rate: Number(row.gst_rate ?? 12),
    is_featured: row.is_featured,
    is_bestseller: row.is_bestseller,
    is_active: row.is_active,
    meta_title: row.meta_title,
    meta_description: row.meta_description,
    created_at: row.created_at,
    updated_at: row.updated_at,
    category,
    images: [...(row.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    variants: (row.product_variants ?? []).filter((v) => v.is_active),
  };
}

export interface CatalogQueryOptions {
  categorySlug?: string;
  subcategory?: string;
  searchQuery?: string;
  sizes?: string[];
  colors?: string[];
  minPricePaise?: number;
  maxPricePaise?: number;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  bestsellerOnly?: boolean;
  sort?: "featured" | "newest" | "price-asc" | "price-desc";
  page?: number;
  limit?: number;
}

export interface CatalogResult {
  products: ProductWithDetails[];
  totalCount: number;
  availableSizes: string[];
  availableColors: Array<{ color_name: string; color_hex: string }>;
  priceRange: { minPaise: number; maxPaise: number };
  configured: boolean;
}

export async function getCatalogProducts(
  options: CatalogQueryOptions = {}
): Promise<CatalogResult> {
  if (!hasSupabasePublicEnv()) {
    return {
      products: [],
      totalCount: 0,
      availableSizes: [],
      availableColors: [],
      priceRange: { minPaise: 0, maxPaise: 0 },
      configured: false,
    };
  }

  try {
    const supabase = createPublicSupabaseClient();

    let categoryIdFilter: string | undefined;
    if (options.categorySlug) {
      const cat = await getCategoryBySlug(options.categorySlug);
      if (!cat) {
        return {
          products: [],
          totalCount: 0,
          availableSizes: [],
          availableColors: [],
          priceRange: { minPaise: 0, maxPaise: 0 },
          configured: true,
        };
      }
      categoryIdFilter = cat.id;
    }

    let query = supabase
      .from("products")
      .select(
        `
        id, category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
        base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller,
        is_active, meta_title, meta_description, created_at, updated_at,
        categories ( id, name, slug ),
        product_images ( id, product_id, color_name, url, alt_text, sort_order ),
        product_variants ( id, product_id, sku, size, color_name, color_hex, price_paise, stock_count, low_stock_threshold, is_active )
        `
      )
      .eq("is_active", true);

    if (categoryIdFilter) {
      query = query.eq("category_id", categoryIdFilter);
    }
    if (options.subcategory) {
      query = query.ilike("subcategory", options.subcategory);
    }
    if (options.featuredOnly) {
      query = query.eq("is_featured", true);
    }
    if (options.bestsellerOnly) {
      query = query.eq("is_bestseller", true);
    }
    if (options.searchQuery && options.searchQuery.trim().length > 0) {
      const term = options.searchQuery.trim().replace(/[%_,]/g, "");
      if (term.length > 0) {
        query = query.or(
          `title.ilike.%${term}%,subtitle.ilike.%${term}%,description.ilike.%${term}%`
        );
      }
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error || !data) {
      return {
        products: [],
        totalCount: 0,
        availableSizes: [],
        availableColors: [],
        priceRange: { minPaise: 0, maxPaise: 0 },
        configured: true,
      };
    }

    const allProducts = (data as unknown as RawProductRow[]).map(normalizeProductRow);

    // Collect facet options before applying attribute filters
    const sizeSet = new Set<string>();
    const colorMap = new Map<string, string>();
    let minAll = Number.POSITIVE_INFINITY;
    let maxAll = 0;

    for (const prod of allProducts) {
      minAll = Math.min(minAll, prod.base_price_paise);
      maxAll = Math.max(maxAll, prod.base_price_paise);
      for (const v of prod.variants) {
        sizeSet.add(v.size);
        if (!colorMap.has(v.color_name)) {
          colorMap.set(v.color_name, v.color_hex);
        }
      }
    }

    let filtered = allProducts;

    if (options.sizes && options.sizes.length > 0) {
      const wanted = new Set(options.sizes.map((s) => s.toUpperCase()));
      filtered = filtered.filter((p) =>
        p.variants.some((v) => wanted.has(v.size.toUpperCase()) && v.stock_count > 0)
      );
    }

    if (options.colors && options.colors.length > 0) {
      const wanted = new Set(options.colors.map((c) => c.toLowerCase()));
      filtered = filtered.filter((p) =>
        p.variants.some(
          (v) => wanted.has(v.color_name.toLowerCase()) && v.stock_count > 0
        )
      );
    }

    if (typeof options.minPricePaise === "number") {
      filtered = filtered.filter((p) => p.base_price_paise >= options.minPricePaise!);
    }
    if (typeof options.maxPricePaise === "number") {
      filtered = filtered.filter((p) => p.base_price_paise <= options.maxPricePaise!);
    }
    if (options.inStockOnly) {
      filtered = filtered.filter((p) => getTotalStock(p.variants) > 0);
    }

    const sort = options.sort ?? "featured";
    filtered.sort((a, b) => {
      if (sort === "price-asc") return a.base_price_paise - b.base_price_paise;
      if (sort === "price-desc") return b.base_price_paise - a.base_price_paise;
      if (sort === "newest") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      // Featured default: featured & bestseller items first
      const scoreA = (a.is_featured ? 2 : 0) + (a.is_bestseller ? 1 : 0);
      const scoreB = (b.is_featured ? 2 : 0) + (b.is_bestseller ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    const totalCount = filtered.length;
    const limit = Math.max(1, Math.min(48, options.limit ?? 12));
    const page = Math.max(1, options.page ?? 1);
    const start = (page - 1) * limit;
    const paged = filtered.slice(start, start + limit);

    return {
      products: paged,
      totalCount,
      availableSizes: Array.from(sizeSet),
      availableColors: Array.from(colorMap.entries()).map(([color_name, color_hex]) => ({
        color_name,
        color_hex,
      })),
      priceRange: {
        minPaise: Number.isFinite(minAll) ? minAll : 0,
        maxPaise: maxAll,
      },
      configured: true,
    };
  } catch {
    return {
      products: [],
      totalCount: 0,
      availableSizes: [],
      availableColors: [],
      priceRange: { minPaise: 0, maxPaise: 0 },
      configured: true,
    };
  }
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithDetails | null> {
  if (!hasSupabasePublicEnv()) return null;
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        id, category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
        base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller,
        is_active, meta_title, meta_description, created_at, updated_at,
        categories ( id, name, slug ),
        product_images ( id, product_id, color_name, url, alt_text, sort_order ),
        product_variants ( id, product_id, sku, size, color_name, color_hex, price_paise, stock_count, low_stock_threshold, is_active )
        `
      )
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) return null;
    return normalizeProductRow(data as unknown as RawProductRow);
  } catch {
    return null;
  }
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string | null,
  limit = 4
): Promise<ProductWithDetails[]> {
  const result = await getCatalogProducts({ limit: 24 });
  const others = result.products.filter((p) => p.id !== productId);
  const sameCat = categoryId
    ? others.filter((p) => p.category_id === categoryId)
    : [];
  const rest = others.filter((p) => p.category_id !== categoryId);
  return [...sameCat, ...rest].slice(0, limit);
}

export async function getSitemapItems(): Promise<{
  products: Array<{ slug: string; updated_at: string }>;
  categories: Array<{ slug: string }>;
}> {
  if (!hasSupabasePublicEnv()) return { products: [], categories: [] };
  try {
    const supabase = createPublicSupabaseClient();
    const [{ data: products }, { data: categories }] = await Promise.all([
      supabase
        .from("products")
        .select("slug, updated_at")
        .eq("is_active", true)
        .order("updated_at", { ascending: false }),
      supabase
        .from("categories")
        .select("slug")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);

    return {
      products: (products ?? []) as Array<{ slug: string; updated_at: string }>,
      categories: (categories ?? []) as Array<{ slug: string }>,
    };
  } catch {
    return { products: [], categories: [] };
  }
}
