import type { CatalogQueryOptions } from "./catalog.ts";
import {
  SORT_OPTIONS,
  type AvailabilityFilter,
  type CatalogSortId,
} from "./catalog-facets.ts";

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
  const productTypes = toStringArray(raw.type);
  const sizes = toStringArray(raw.size);
  const colors = toStringArray(raw.color);
  const fabrics = toStringArray(raw.fabric);
  const occasions = toStringArray(raw.occasion);

  const minPriceRaw = toSingleString(raw.minPrice);
  const minPriceNum = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPriceRaw = toSingleString(raw.maxPrice);
  const maxPriceNum = maxPriceRaw ? Number(maxPriceRaw) : undefined;

  const sortRaw = toSingleString(raw.sort);
  const pageRaw = toSingleString(raw.page);
  const q = toSingleString(raw.q);
  const subcategory = toSingleString(raw.sub);

  const availRaw = toSingleString(raw.availability);
  const legacyInStock = toSingleString(raw.inStock);
  const availability: AvailabilityFilter =
    availRaw === "all" || availRaw === "out-of-stock" || availRaw === "in-stock"
      ? availRaw
      : legacyInStock === "false"
      ? "all"
      : "in-stock";

  const mappedSort = sortRaw === "featured" ? "recommended" : sortRaw;
  const validSorts = SORT_OPTIONS.map((s) => s.id) as readonly string[];
  const sort: CatalogSortId = validSorts.includes(mappedSort ?? "")
    ? (mappedSort as CatalogSortId)
    : "recommended";

  const parsedPage = pageRaw ? Math.max(1, Number.parseInt(pageRaw, 10) || 1) : 1;

  return {
    searchQuery: q,
    productTypes,
    subcategory,
    sizes,
    colors,
    fabrics,
    occasions,
    minPricePaise:
      minPriceNum !== undefined && Number.isFinite(minPriceNum) && minPriceNum >= 0
        ? Math.round(minPriceNum * 100)
        : undefined,
    maxPricePaise:
      maxPriceNum !== undefined && Number.isFinite(maxPriceNum) && maxPriceNum > 0
        ? Math.round(maxPriceNum * 100)
        : undefined,
    availability,
    sort,
    page: parsedPage,
    limit: 12,
    ...overrides,
  };
}
