import type { CatalogQueryOptions } from "./catalog";

export type RawSearchParams = Record<string, string | string[] | undefined>;

function toStringArray(val: string | string[] | undefined): string[] {
  if (!val) return [];
  return Array.isArray(val) ? val.filter(Boolean) : [val];
}

function toSingleString(val: string | string[] | undefined): string | undefined {
  if (!val) return undefined;
  return Array.isArray(val) ? val[0] : val;
}

export function parseCatalogSearchParams(
  raw: RawSearchParams,
  overrides: Partial<CatalogQueryOptions> = {}
): CatalogQueryOptions {
  const sizes = toStringArray(raw.size);
  const colors = toStringArray(raw.color);
  const maxPriceRaw = toSingleString(raw.maxPrice);
  const maxPriceNum = maxPriceRaw ? Number(maxPriceRaw) : undefined;
  const sortRaw = toSingleString(raw.sort);
  const pageRaw = toSingleString(raw.page);
  const q = toSingleString(raw.q);
  const subcategory = toSingleString(raw.sub);
  const inStockOnly = toSingleString(raw.inStock) === "true";

  const validSorts = ["featured", "newest", "price-asc", "price-desc"] as const;
  const sort = validSorts.includes(sortRaw as (typeof validSorts)[number])
    ? (sortRaw as CatalogQueryOptions["sort"])
    : "featured";

  const parsedPage = pageRaw ? Math.max(1, Number.parseInt(pageRaw, 10) || 1) : 1;

  return {
    searchQuery: q,
    subcategory,
    sizes,
    colors,
    maxPricePaise:
      maxPriceNum && Number.isFinite(maxPriceNum) && maxPriceNum > 0
        ? Math.round(maxPriceNum * 100)
        : undefined,
    inStockOnly,
    sort,
    page: parsedPage,
    limit: 12,
    ...overrides,
  };
}
