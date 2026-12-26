import { unstable_cache } from "next/cache";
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
import {
  COLOR_FAMILY_SWATCHES,
  extractProductFabrics,
  extractProductOccasions,
  getProductDiscountPercent,
  matchColorFamily,
  matchProductType,
  type AvailabilityFilter,
  type CatalogSortId,
  type FabricName,
  type OccasionName,
} from "./catalog-facets";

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
  return_window_days: 0,
  announcement_text: "",
  razorpay_enabled: true,
  hero_image_url: "/images/hero-editorial.svg",
  hero_eyebrow: "",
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

const getCachedStoreSettings = unstable_cache(
  async (): Promise<StoreSettings> => {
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
  },
  ["izza-store-settings"],
  { tags: ["store-settings"], revalidate: 60 }
);

export async function getStoreSettings(): Promise<StoreSettings> {
  return getCachedStoreSettings();
}

const getCachedActiveCategories = unstable_cache(
  async (): Promise<Category[]> => {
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
  },
  ["izza-active-categories"],
  { tags: ["categories"], revalidate: 60 }
);

export async function getActiveCategories(): Promise<Category[]> {
  return getCachedActiveCategories();
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getActiveCategories();
  return categories.find((c) => c.slug === slug) ?? null;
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
  productTypes?: string[];
  subcategory?: string;
  searchQuery?: string;
  sizes?: string[];
  colors?: string[];
  fabrics?: string[];
  occasions?: string[];
  minPricePaise?: number;
  maxPricePaise?: number;
  availability?: AvailabilityFilter;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  bestsellerOnly?: boolean;
  sort?: CatalogSortId;
  page?: number;
  limit?: number;
}

export interface CatalogResult {
  products: ProductWithDetails[];
  totalCount: number;
  availableSizes: string[];
  availableColors: Array<{ color_name: string; color_hex: string }>;
  availableFabrics: FabricName[];
  availableOccasions: OccasionName[];
  priceRange: { minPaise: number; maxPaise: number };
  configured: boolean;
}

const getCachedAllActiveProducts = unstable_cache(
  async (): Promise<ProductWithDetails[]> => {
    if (!hasSupabasePublicEnv()) return [];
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
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return (data as unknown as RawProductRow[]).map(normalizeProductRow);
  },
  ["izza-all-active-products"],
  { tags: ["catalog"], revalidate: 60 }
);

export async function getCatalogProducts(
  options: CatalogQueryOptions = {}
): Promise<CatalogResult> {
  if (!hasSupabasePublicEnv()) {
    return {
      products: [],
      totalCount: 0,
      availableSizes: [],
      availableColors: [],
      availableFabrics: [],
      availableOccasions: [],
      priceRange: { minPaise: 0, maxPaise: 0 },
      configured: false,
    };
  }

  try {
    let categoryIdFilter: string | undefined;
    if (options.categorySlug) {
      const cat = await getCategoryBySlug(options.categorySlug);
      if (!cat) {
        return {
          products: [],
          totalCount: 0,
          availableSizes: [],
          availableColors: [],
          availableFabrics: [],
          availableOccasions: [],
          priceRange: { minPaise: 0, maxPaise: 0 },
          configured: true,
        };
      }
      categoryIdFilter = cat.id;
    }

    let baseProducts = await getCachedAllActiveProducts();

    if (categoryIdFilter) {
      baseProducts = baseProducts.filter((p) => p.category_id === categoryIdFilter);
    }
    if (options.subcategory) {
      const targetSub = options.subcategory.trim().toLowerCase();
      baseProducts = baseProducts.filter(
        (p) => (p.subcategory ?? "").trim().toLowerCase() === targetSub
      );
    }
    if (options.featuredOnly) {
      baseProducts = baseProducts.filter((p) => p.is_featured);
    }
    if (options.bestsellerOnly) {
      baseProducts = baseProducts.filter((p) => p.is_bestseller);
    }
    if (options.searchQuery && options.searchQuery.trim().length > 0) {
      const term = options.searchQuery.trim().toLowerCase();
      baseProducts = baseProducts.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          (p.subtitle ?? "").toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    const allProducts = baseProducts;

    // Collect facet options strictly from what is actually present in the catalog
    const sizeSet = new Set<string>();
    const colorFamilySet = new Set<string>();
    const fabricSet = new Set<FabricName>();
    const occasionSet = new Set<OccasionName>();
    let minAll = Number.POSITIVE_INFINITY;
    let maxAll = 0;

    for (const prod of allProducts) {
      minAll = Math.min(minAll, prod.base_price_paise);
      maxAll = Math.max(maxAll, prod.base_price_paise);
      for (const v of prod.variants) {
        sizeSet.add(v.size);
        colorFamilySet.add(matchColorFamily(v.color_name));
      }
      for (const fab of extractProductFabrics(prod)) {
        fabricSet.add(fab);
      }
      for (const occ of extractProductOccasions(prod)) {
        occasionSet.add(occ);
      }
    }

    let filtered = allProducts;

    if (options.productTypes && options.productTypes.length > 0) {
      const types = options.productTypes.filter((t) => t !== "all");
      if (types.length > 0) {
        filtered = filtered.filter((p) =>
          types.some((t) => matchProductType(p, t))
        );
      }
    }

    if (options.sizes && options.sizes.length > 0) {
      const wanted = new Set(options.sizes.map((s) => s.toUpperCase()));
      filtered = filtered.filter((p) =>
        p.variants.some((v) => wanted.has(v.size.toUpperCase()) && v.stock_count > 0)
      );
    }

    if (options.colors && options.colors.length > 0) {
      const wanted = new Set(options.colors.map((c) => c.toLowerCase()));
      filtered = filtered.filter((p) =>
        p.variants.some((v) => {
          const family = matchColorFamily(v.color_name).toLowerCase();
          return (
            (wanted.has(family) || wanted.has(v.color_name.toLowerCase())) &&
            v.stock_count > 0
          );
        })
      );
    }

    if (options.fabrics && options.fabrics.length > 0) {
      const wantedFabrics = new Set(options.fabrics.map((f) => f.toLowerCase()));
      filtered = filtered.filter((p) =>
        extractProductFabrics(p).some((f) => wantedFabrics.has(f.toLowerCase()))
      );
    }

    if (options.occasions && options.occasions.length > 0) {
      const wantedOccasions = new Set(options.occasions.map((o) => o.toLowerCase()));
      filtered = filtered.filter((p) =>
        extractProductOccasions(p).some((o) => wantedOccasions.has(o.toLowerCase()))
      );
    }

    if (typeof options.minPricePaise === "number") {
      filtered = filtered.filter((p) => p.base_price_paise >= options.minPricePaise!);
    }
    if (typeof options.maxPricePaise === "number") {
      filtered = filtered.filter((p) => p.base_price_paise <= options.maxPricePaise!);
    }

    const availability: AvailabilityFilter =
      options.availability ?? (options.inStockOnly ? "in-stock" : "in-stock");
    if (availability === "in-stock") {
      filtered = filtered.filter((p) => getTotalStock(p.variants) > 0);
    } else if (availability === "out-of-stock") {
      filtered = filtered.filter((p) => getTotalStock(p.variants) <= 0);
    }

    const sort: CatalogSortId = options.sort ?? "recommended";
    filtered.sort((a, b) => {
      if (sort === "price-asc") return a.base_price_paise - b.base_price_paise;
      if (sort === "price-desc") return b.base_price_paise - a.base_price_paise;
      if (sort === "newest") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (sort === "bestselling") {
        const bestDiff = (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0);
        if (bestDiff !== 0) return bestDiff;
      }
      if (sort === "discount-desc") {
        const discDiff = getProductDiscountPercent(b) - getProductDiscountPercent(a);
        if (discDiff !== 0) return discDiff;
      }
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

    const availableColors = COLOR_FAMILY_SWATCHES.filter((c) =>
      colorFamilySet.has(c.name)
    ).map((c) => ({ color_name: c.name, color_hex: c.hex }));

    return {
      products: paged,
      totalCount,
      availableSizes: Array.from(sizeSet),
      availableColors,
      availableFabrics: Array.from(fabricSet),
      availableOccasions: Array.from(occasionSet),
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
      availableFabrics: [],
      availableOccasions: [],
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
    const allProducts = await getCachedAllActiveProducts();
    const cachedMatch = allProducts.find((p) => p.slug === slug);
    if (cachedMatch) return cachedMatch;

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
