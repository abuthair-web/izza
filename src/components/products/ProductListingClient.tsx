"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { Category, ProductWithDetails } from "@/types/commerce";
import { formatINR } from "@/lib/pricing";
import { sortSizes } from "@/lib/variants";
import { ProductCard } from "./ProductCard";

interface ProductListingClientProps {
  products: ProductWithDetails[];
  totalCount: number;
  page: number;
  limit: number;
  categories: Category[];
  availableSizes: string[];
  availableColors: Array<{ color_name: string; color_hex: string }>;
  hideCategoryFilter?: boolean;
  emptyHeading?: string;
  emptyMessage?: string;
  configured: boolean;
}

export function ProductListingClient({
  products,
  totalCount,
  page,
  limit,
  categories,
  availableSizes,
  availableColors,
  hideCategoryFilter = false,
  emptyHeading = "No pieces match your selection",
  emptyMessage = "Try clearing one or more filters to view more of the IZZA collection.",
  configured,
}: ProductListingClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSizes = searchParams.getAll("size");
  const activeColors = searchParams.getAll("color");
  const activeSort = searchParams.get("sort") ?? "featured";
  const inStockOnly = searchParams.get("inStock") === "true";
  const maxPriceParam = searchParams.get("maxPrice") ?? "";

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [draftSizes, setDraftSizes] = useState<string[]>(activeSizes);
  const [draftColors, setDraftColors] = useState<string[]>(activeColors);
  const [draftInStock, setDraftInStock] = useState<boolean>(inStockOnly);
  const [draftMaxPrice, setDraftMaxPrice] = useState<string>(maxPriceParam);

  const sortedSizes = sortSizes(availableSizes);
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const activeFilterCount =
    activeSizes.length +
    activeColors.length +
    (inStockOnly ? 1 : 0) +
    (maxPriceParam ? 1 : 0) +
    (!hideCategoryFilter && activeCategory ? 1 : 0);

  const updateUrlParams = (mutator: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams.toString());
    mutator(next);
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const toggleMultiParam = (key: "size" | "color", val: string) => {
    updateUrlParams((params) => {
      const current = params.getAll(key);
      params.delete(key);
      if (current.includes(val)) {
        current.filter((v) => v !== val).forEach((v) => params.append(key, v));
      } else {
        [...current, val].forEach((v) => params.append(key, v));
      }
    });
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    const q = searchParams.get("q");
    if (q) next.set("q", q);
    const sort = searchParams.get("sort");
    if (sort) next.set("sort", sort);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const openMobileDrawer = () => {
    setDraftSizes(activeSizes);
    setDraftColors(activeColors);
    setDraftInStock(inStockOnly);
    setDraftMaxPrice(maxPriceParam);
    setMobileFiltersOpen(true);
  };

  const applyMobileDrawer = () => {
    updateUrlParams((params) => {
      params.delete("size");
      params.delete("color");
      draftSizes.forEach((s) => params.append("size", s));
      draftColors.forEach((c) => params.append("color", c));
      if (draftInStock) params.set("inStock", "true");
      else params.delete("inStock");
      if (draftMaxPrice) params.set("maxPrice", draftMaxPrice);
      else params.delete("maxPrice");
    });
    setMobileFiltersOpen(false);
  };

  const buildPageHref = (targetPage: number) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set("page", String(targetPage));
    return `${pathname}?${next.toString()}`;
  };

  if (!configured) {
    return (
      <div className="border border-border bg-surface p-8 text-center">
        <p className="font-display text-2xl text-ink">
          Connect Supabase to Load the IZZA Catalog
        </p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          Add your Supabase credentials in <code className="text-ink">.env.local</code> and
          run <code className="text-ink">supabase/setup_all.sql</code> to populate the
          women&apos;s wear collection.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Top Toolbar: Result count + Mobile Filter Trigger + Sort */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openMobileDrawer}
            className="inline-flex min-h-[44px] items-center gap-2 border border-border bg-surface px-4 text-xs font-medium uppercase tracking-[0.14em] text-ink lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>
          <p className="text-xs text-muted tabular-nums">
            Showing {products.length} of {totalCount}{" "}
            {totalCount === 1 ? "piece" : "pieces"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="catalog-sort-select"
            className="text-xs uppercase tracking-[0.12em] text-muted"
          >
            Sort
          </label>
          <select
            id="catalog-sort-select"
            value={activeSort}
            onChange={(e) =>
              updateUrlParams((params) => {
                params.set("sort", e.target.value);
              })
            }
            className="h-11 border border-border bg-surface px-3 text-xs font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Active filter pills */}
      {activeFilterCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {activeSizes.map((s) => (
            <button
              key={`pill-size-${s}`}
              type="button"
              onClick={() => toggleMultiParam("size", s)}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-ink/30 bg-surface px-3 text-xs text-ink hover:border-ink"
            >
              <span>Size: {s}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {activeColors.map((c) => (
            <button
              key={`pill-color-${c}`}
              type="button"
              onClick={() => toggleMultiParam("color", c)}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-ink/30 bg-surface px-3 text-xs text-ink hover:border-ink"
            >
              <span>Color: {c}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {inStockOnly && (
            <button
              type="button"
              onClick={() =>
                updateUrlParams((params) => {
                  params.delete("inStock");
                })
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-ink/30 bg-surface px-3 text-xs text-ink hover:border-ink"
            >
              <span>In Stock Only</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {maxPriceParam && (
            <button
              type="button"
              onClick={() =>
                updateUrlParams((params) => {
                  params.delete("maxPrice");
                })
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-ink/30 bg-surface px-3 text-xs text-ink hover:border-ink"
            >
              <span>Under {formatINR(Number(maxPriceParam) * 100)}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="ml-1 text-xs font-medium text-muted underline underline-offset-4 hover:text-ink"
          >
            Clear All
          </button>
        </div>
      )}

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Desktop Sidebar Filters */}
        <aside
          aria-label="Filter collection"
          className="hidden w-60 shrink-0 lg:block"
        >
          <div className="sticky top-28 space-y-6">
            {!hideCategoryFilter && categories.length > 0 && (
              <div className="border-b border-border pb-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Category
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>
                    <Link
                      href="/shop"
                      className={`block py-0.5 ${
                        !activeCategory ? "font-semibold text-ink" : "text-muted hover:text-ink"
                      }`}
                    >
                      All Womenswear
                    </Link>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/categories/${cat.slug}`}
                        className="block py-0.5 text-muted hover:text-ink"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {sortedSizes.length > 0 && (
              <div className="border-b border-border pb-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Size
                </h2>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {sortedSizes.map((size) => {
                    const selected = activeSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleMultiParam("size", size)}
                        aria-pressed={selected}
                        className={`min-h-[40px] border px-2 text-xs font-medium transition ${
                          selected
                            ? "border-ink bg-ink text-white"
                            : "border-border bg-surface text-ink hover:border-ink"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {availableColors.length > 0 && (
              <div className="border-b border-border pb-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Color
                </h2>
                <ul className="mt-3 space-y-2">
                  {availableColors.map((c) => {
                    const selected = activeColors.includes(c.color_name);
                    return (
                      <li key={c.color_name}>
                        <button
                          type="button"
                          onClick={() => toggleMultiParam("color", c.color_name)}
                          aria-pressed={selected}
                          className={`flex w-full items-center gap-2.5 py-1 text-left text-xs transition ${
                            selected ? "font-semibold text-ink" : "text-muted hover:text-ink"
                          }`}
                        >
                          <span
                            className={`h-4 w-4 rounded-full border ${
                              selected ? "ring-2 ring-ink ring-offset-1" : "border-ink/25"
                            }`}
                            style={{ backgroundColor: c.color_hex }}
                          />
                          <span>{c.color_name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="border-b border-border pb-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                Price Ceiling
              </h2>
              <div className="mt-3 space-y-2 text-xs">
                {[
                  { label: "All Prices", val: "" },
                  { label: "Under ₹2,500", val: "2500" },
                  { label: "Under ₹4,000", val: "4000" },
                  { label: "Under ₹5,000", val: "5000" },
                ].map((opt) => (
                  <label key={opt.label} className="flex cursor-pointer items-center gap-2.5 py-0.5">
                    <input
                      type="radio"
                      name="desktop-price"
                      checked={maxPriceParam === opt.val}
                      onChange={() =>
                        updateUrlParams((params) => {
                          if (opt.val) params.set("maxPrice", opt.val);
                          else params.delete("maxPrice");
                        })
                      }
                      className="accent-ink"
                    />
                    <span className={maxPriceParam === opt.val ? "font-medium text-ink" : "text-muted"}>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) =>
                    updateUrlParams((params) => {
                      if (e.target.checked) params.set("inStock", "true");
                      else params.delete("inStock");
                    })
                  }
                  className="h-4 w-4 accent-ink"
                />
                <span>In stock only</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {products.length === 0 ? (
            <div className="border border-border bg-surface px-6 py-16 text-center">
              <h2 className="font-display text-3xl text-ink">{emptyHeading}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">{emptyMessage}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="min-h-[44px] bg-ink px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
                  >
                    Clear All Filters
                  </button>
                )}
                <Link
                  href="/shop"
                  className="inline-flex min-h-[44px] items-center border border-ink px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-ink"
                >
                  Browse All Womenswear
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-6 lg:gap-y-10">
                {products.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={idx < 4}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-12 flex items-center justify-center gap-2 border-t border-border pt-6"
                >
                  {page > 1 && (
                    <Link
                      href={buildPageHref(page - 1)}
                      rel="prev"
                      className="inline-flex min-h-[44px] items-center border border-border px-4 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink"
                    >
                      Previous
                    </Link>
                  )}
                  <span className="px-3 text-xs text-muted tabular-nums">
                    Page {page} of {totalPages}
                  </span>
                  {page < totalPages && (
                    <Link
                      href={buildPageHref(page + 1)}
                      rel="next"
                      className="inline-flex min-h-[44px] items-center border border-border px-4 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink"
                    >
                      Next
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Batch-Apply Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex h-dvh lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter collection"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-ink/40"
          />
          <div className="relative z-10 flex h-full w-[88%] max-w-sm flex-col bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-2xl text-ink">Refine Edit</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-11 w-11 items-center justify-center text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {sortedSizes.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                    Size
                  </p>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {sortedSizes.map((s) => {
                      const active = draftSizes.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() =>
                            setDraftSizes((prev) =>
                              prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                            )
                          }
                          className={`min-h-[44px] border text-xs font-medium ${
                            active
                              ? "border-ink bg-ink text-white"
                              : "border-border bg-surface text-ink"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {availableColors.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                    Color
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {availableColors.map((c) => {
                      const active = draftColors.includes(c.color_name);
                      return (
                        <button
                          key={c.color_name}
                          type="button"
                          onClick={() =>
                            setDraftColors((prev) =>
                              prev.includes(c.color_name)
                                ? prev.filter((x) => x !== c.color_name)
                                : [...prev, c.color_name]
                            )
                          }
                          className={`inline-flex min-h-[44px] items-center gap-2 border px-3 text-xs ${
                            active ? "border-ink bg-stone font-semibold" : "border-border"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-ink/25"
                            style={{ backgroundColor: c.color_hex }}
                          />
                          <span>{c.color_name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Price Ceiling
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[
                    { label: "All", val: "" },
                    { label: "Under ₹2,500", val: "2500" },
                    { label: "Under ₹4,000", val: "4000" },
                    { label: "Under ₹5,000", val: "5000" },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setDraftMaxPrice(opt.val)}
                      className={`min-h-[44px] border px-3 text-xs ${
                        draftMaxPrice === opt.val
                          ? "border-ink bg-ink text-white"
                          : "border-border text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draftInStock}
                  onChange={(e) => setDraftInStock(e.target.checked)}
                  className="h-5 w-5 accent-ink"
                />
                <span>Show in-stock pieces only</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border bg-canvas px-5 py-4 pb-safe">
              <button
                type="button"
                onClick={() => {
                  setDraftSizes([]);
                  setDraftColors([]);
                  setDraftInStock(false);
                  setDraftMaxPrice("");
                }}
                className="min-h-[48px] border border-ink/30 bg-surface text-xs font-medium uppercase tracking-[0.14em] text-ink"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={applyMobileDrawer}
                className="min-h-[48px] bg-ink text-xs font-medium uppercase tracking-[0.14em] text-white"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
