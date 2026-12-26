"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { Category, ProductWithDetails } from "@/types/commerce";
import {
  PRICE_BAND_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  SORT_OPTIONS,
  type AvailabilityFilter,
  type FabricName,
  type OccasionName,
} from "@/lib/catalog-facets";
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
  availableFabrics: FabricName[];
  availableOccasions: OccasionName[];
  catalogPriceRange: { minPaise: number; maxPaise: number };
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
  availableSizes,
  availableColors,
  availableFabrics,
  availableOccasions,
  catalogPriceRange,
  hideCategoryFilter = false,
  emptyHeading = "No styles match your current selection",
  emptyMessage = "Try clearing one or more filters to view more from the IZZA collection.",
  configured,
}: ProductListingClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeTypes = searchParams.getAll("type");
  const activeSizes = searchParams.getAll("size");
  const activeColors = searchParams.getAll("color");
  const activeFabrics = searchParams.getAll("fabric");
  const activeOccasions = searchParams.getAll("occasion");
  const minPriceParam = searchParams.get("minPrice") ?? "";
  const maxPriceParam = searchParams.get("maxPrice") ?? "";
  const availabilityParam = (searchParams.get("availability") ?? "in-stock") as AvailabilityFilter;
  const rawSort = searchParams.get("sort") ?? "recommended";
  const activeSort = rawSort === "featured" ? "recommended" : rawSort;

  const sliderFloor = 0;
  const sliderCeil = Math.max(
    4000,
    Math.ceil((catalogPriceRange.maxPaise || 400000) / 100 / 500) * 500
  );

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [draftTypes, setDraftTypes] = useState<string[]>(activeTypes);
  const [draftSizes, setDraftSizes] = useState<string[]>(activeSizes);
  const [draftColors, setDraftColors] = useState<string[]>(activeColors);
  const [draftFabrics, setDraftFabrics] = useState<string[]>(activeFabrics);
  const [draftOccasions, setDraftOccasions] = useState<string[]>(activeOccasions);
  const [draftMinPrice, setDraftMinPrice] = useState<string>(minPriceParam);
  const [draftMaxPrice, setDraftMaxPrice] = useState<string>(maxPriceParam);
  const [draftAvailability, setDraftAvailability] =
    useState<AvailabilityFilter>(availabilityParam);

  const sortedSizes = sortSizes(availableSizes);
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const activeFilterCount =
    (!hideCategoryFilter ? activeTypes.length : 0) +
    activeSizes.length +
    activeColors.length +
    activeFabrics.length +
    activeOccasions.length +
    (minPriceParam || maxPriceParam ? 1 : 0) +
    (availabilityParam !== "in-stock" ? 1 : 0);

  const updateUrlParams = (mutator: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams.toString());
    mutator(next);
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const toggleMultiParam = (
    key: "type" | "size" | "color" | "fabric" | "occasion",
    val: string
  ) => {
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

  const setPriceRange = (minRupees: string, maxRupees: string) => {
    updateUrlParams((params) => {
      if (minRupees && Number(minRupees) > 0) params.set("minPrice", minRupees);
      else params.delete("minPrice");
      if (maxRupees && Number(maxRupees) > 0) params.set("maxPrice", maxRupees);
      else params.delete("maxPrice");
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
    setDraftTypes(activeTypes);
    setDraftSizes(activeSizes);
    setDraftColors(activeColors);
    setDraftFabrics(activeFabrics);
    setDraftOccasions(activeOccasions);
    setDraftMinPrice(minPriceParam);
    setDraftMaxPrice(maxPriceParam);
    setDraftAvailability(availabilityParam);
    setMobileFiltersOpen(true);
  };

  const applyMobileDrawer = () => {
    updateUrlParams((params) => {
      for (const k of ["type", "size", "color", "fabric", "occasion"] as const) {
        params.delete(k);
      }
      draftTypes.forEach((v) => params.append("type", v));
      draftSizes.forEach((v) => params.append("size", v));
      draftColors.forEach((v) => params.append("color", v));
      draftFabrics.forEach((v) => params.append("fabric", v));
      draftOccasions.forEach((v) => params.append("occasion", v));

      if (draftMinPrice && Number(draftMinPrice) > 0) {
        params.set("minPrice", draftMinPrice);
      } else {
        params.delete("minPrice");
      }
      if (draftMaxPrice && Number(draftMaxPrice) > 0) {
        params.set("maxPrice", draftMaxPrice);
      } else {
        params.delete("maxPrice");
      }

      if (draftAvailability === "in-stock") {
        params.delete("availability");
      } else {
        params.set("availability", draftAvailability);
      }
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

  const sliderValue = maxPriceParam ? Math.min(sliderCeil, Number(maxPriceParam)) : sliderCeil;
  const draftSliderValue = draftMaxPrice ? Math.min(sliderCeil, Number(draftMaxPrice)) : sliderCeil;

  return (
    <div>
      {/* Top Toolbar: Mobile Filter Trigger + Product Count + Separate Sort Control */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openMobileDrawer}
            className="izza-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-xs font-semibold uppercase tracking-[0.12em] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>
              Filter Products{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>
          <p className="text-xs font-medium text-muted tabular-nums">
            Showing {products.length} of {totalCount}{" "}
            {totalCount === 1 ? "product" : "products"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label
            htmlFor="catalog-sort-select"
            className="text-xs font-medium text-muted"
          >
            Sort:
          </label>
          <select
            id="catalog-sort-select"
            value={activeSort}
            onChange={(e) =>
              updateUrlParams((params) => {
                params.set("sort", e.target.value);
              })
            }
            className="h-10 rounded-full border border-border bg-canvas px-4 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Summary Strip */}
      {activeFilterCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {!hideCategoryFilter &&
            activeTypes.map((t) => {
              const label =
                PRODUCT_TYPE_OPTIONS.find((o) => o.id === t)?.label ?? t;
              return (
                <button
                  key={`pill-type-${t}`}
                  type="button"
                  onClick={() => toggleMultiParam("type", t)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-accent/30 bg-tint-rose px-3.5 text-xs font-medium text-accent"
                >
                  <span>{label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              );
            })}
          {activeSizes.map((s) => (
            <button
              key={`pill-size-${s}`}
              type="button"
              onClick={() => toggleMultiParam("size", s)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-plum/30 bg-tint-plum px-3.5 text-xs font-medium text-plum"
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
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-teal/30 bg-tint-teal px-3.5 text-xs font-medium text-teal"
            >
              <span>Colour: {c}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {activeFabrics.map((f) => (
            <button
              key={`pill-fabric-${f}`}
              type="button"
              onClick={() => toggleMultiParam("fabric", f)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-medium text-ink"
            >
              <span>Fabric: {f}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {activeOccasions.map((o) => (
            <button
              key={`pill-occasion-${o}`}
              type="button"
              onClick={() => toggleMultiParam("occasion", o)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-medium text-ink"
            >
              <span>{o}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {(minPriceParam || maxPriceParam) && (
            <button
              type="button"
              onClick={() => setPriceRange("", "")}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-medium text-ink tabular-nums"
            >
              <span>
                Price:{" "}
                {minPriceParam && maxPriceParam
                  ? `₹${minPriceParam}–₹${maxPriceParam}`
                  : maxPriceParam
                  ? `Up to ₹${maxPriceParam}`
                  : `₹${minPriceParam}+`}
              </span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {availabilityParam !== "in-stock" && (
            <button
              type="button"
              onClick={() =>
                updateUrlParams((params) => {
                  params.delete("availability");
                })
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-medium text-ink"
            >
              <span>
                {availabilityParam === "all"
                  ? "Including Out of Stock"
                  : "Out of Stock Only"}
              </span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="ml-1 rounded-full bg-tint-rose px-3 py-1 text-xs font-semibold text-accent hover:bg-accent hover:text-white"
          >
            Clear All
          </button>
        </div>
      )}

      <div className="flex flex-col gap-7 lg:flex-row">
        {/* Desktop Rounded Filter Sidebar */}
        <aside
          aria-label="Filter products"
          className="hidden w-64 shrink-0 lg:block"
        >
          <div className="sticky top-24 space-y-5 rounded-3xl border border-border bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-plum">
                Filter Products
              </h2>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-full bg-tint-rose px-2.5 py-0.5 text-[11px] font-semibold text-accent hover:bg-accent hover:text-white"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* 1. Category / Product Type */}
            {!hideCategoryFilter && (
              <div className="border-b border-border pb-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Category
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs">
                  {PRODUCT_TYPE_OPTIONS.map((opt) => {
                    const selected =
                      opt.id === "all"
                        ? activeTypes.length === 0
                        : activeTypes.includes(opt.id);
                    return (
                      <li key={opt.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (opt.id === "all") {
                              updateUrlParams((params) => {
                                params.delete("type");
                              });
                            } else {
                              toggleMultiParam("type", opt.id);
                            }
                          }}
                          className={`flex w-full items-center justify-between rounded-full px-2.5 py-1 text-left transition-colors ${
                            selected
                              ? "bg-tint-rose font-semibold text-accent"
                              : "text-muted hover:bg-canvas hover:text-ink"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {selected && opt.id !== "all" && (
                            <span aria-hidden="true" className="text-[11px]">
                              ✓
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* 2. Size (only sizes present in catalogue) */}
            {sortedSizes.length > 0 && (
              <div className="border-b border-border pb-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Size
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {sortedSizes.map((size) => {
                    const selected = activeSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleMultiParam("size", size)}
                        aria-pressed={selected}
                        className={`min-h-[38px] rounded-full border px-2 text-xs font-semibold transition-colors ${
                          selected
                            ? "border-plum bg-plum text-white"
                            : "border-border bg-canvas text-ink hover:border-plum hover:bg-tint-plum"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Colour Swatches with Names */}
            {availableColors.length > 0 && (
              <div className="border-b border-border pb-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Colour
                </h3>
                <ul className="mt-3 grid grid-cols-2 gap-x-2 gap-y-2">
                  {availableColors.map((c) => {
                    const selected = activeColors.includes(c.color_name);
                    return (
                      <li key={c.color_name}>
                        <button
                          type="button"
                          onClick={() => toggleMultiParam("color", c.color_name)}
                          aria-pressed={selected}
                          className={`flex w-full items-center gap-2 py-1 text-left text-xs transition-colors ${
                            selected ? "font-semibold text-ink" : "text-muted hover:text-ink"
                          }`}
                        >
                          <span
                            className={`h-3.5 w-3.5 shrink-0 rounded-full border ${
                              selected
                                ? "ring-2 ring-ink ring-offset-1 border-transparent"
                                : "border-ink/25"
                            }`}
                            style={{ background: c.color_hex }}
                          />
                          <span className="truncate">{c.color_name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* 4. Price Slider & Bands */}
            <div className="border-b border-border pb-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Price
                </h3>
                <span className="text-[11px] font-medium text-ink tabular-nums">
                  {maxPriceParam ? `Up to ₹${maxPriceParam}` : `Up to ₹${sliderCeil}+`}
                </span>
              </div>
              <div className="mt-3">
                <label htmlFor="desktop-price-slider" className="sr-only">
                  Maximum price filter
                </label>
                <input
                  id="desktop-price-slider"
                  type="range"
                  min={499}
                  max={sliderCeil}
                  step={100}
                  value={sliderValue}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPriceRange(minPriceParam, val >= sliderCeil ? "" : String(val));
                  }}
                  className="w-full cursor-pointer accent-accent"
                />
                <div className="mt-1 flex justify-between text-[11px] text-muted tabular-nums">
                  <span>₹{sliderFloor}</span>
                  <span>₹{sliderCeil}+</span>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                {PRICE_BAND_OPTIONS.map((band) => {
                  const selected =
                    minPriceParam === (band.minRupees > 0 ? String(band.minRupees) : "") &&
                    maxPriceParam === (band.maxRupees ? String(band.maxRupees) : "");
                  return (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => {
                        if (selected) {
                          setPriceRange("", "");
                        } else {
                          setPriceRange(
                            band.minRupees > 0 ? String(band.minRupees) : "",
                            band.maxRupees ? String(band.maxRupees) : ""
                          );
                        }
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        selected
                          ? "border-accent bg-tint-rose font-semibold text-accent"
                          : "border-border bg-canvas text-muted hover:border-accent/50 hover:text-ink"
                      }`}
                    >
                      {band.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Fabric (only fabrics actually available in products) */}
            {availableFabrics.length > 0 && (
              <div className="border-b border-border pb-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Fabric
                </h3>
                <div className="mt-3 space-y-2 text-xs">
                  {availableFabrics.map((fabric) => {
                    const checked = activeFabrics.includes(fabric);
                    return (
                      <label
                        key={fabric}
                        className="flex cursor-pointer items-center gap-2.5 py-0.5"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMultiParam("fabric", fabric)}
                          className="h-4 w-4 accent-ink"
                        />
                        <span className={checked ? "font-semibold text-ink" : "text-muted"}>
                          {fabric}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. Occasion */}
            {availableOccasions.length > 0 && (
              <div className="border-b border-border pb-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Occasion
                </h3>
                <div className="mt-3 space-y-2 text-xs">
                  {availableOccasions.map((occ) => {
                    const checked = activeOccasions.includes(occ);
                    return (
                      <label
                        key={occ}
                        className="flex cursor-pointer items-center gap-2.5 py-0.5"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMultiParam("occasion", occ)}
                          className="h-4 w-4 accent-ink"
                        />
                        <span className={checked ? "font-semibold text-ink" : "text-muted"}>
                          {occ}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. Availability (In Stock by default, optionally include unavailable) */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                Availability
              </h3>
              <div className="mt-3 space-y-2 text-xs">
                {[
                  { id: "in-stock" as const, label: "In Stock" },
                  { id: "all" as const, label: "Include Out of Stock" },
                  { id: "out-of-stock" as const, label: "Out of Stock Only" },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className="flex cursor-pointer items-center gap-2.5 py-0.5"
                  >
                    <input
                      type="radio"
                      name="desktop-availability"
                      checked={availabilityParam === opt.id}
                      onChange={() =>
                        updateUrlParams((params) => {
                          if (opt.id === "in-stock") params.delete("availability");
                          else params.set("availability", opt.id);
                        })
                      }
                      className="accent-ink"
                    />
                    <span
                      className={
                        availabilityParam === opt.id
                          ? "font-semibold text-ink"
                          : "text-muted"
                      }
                    >
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {products.length === 0 ? (
            <div className="rounded-3xl border border-border bg-surface px-6 py-16 text-center">
              <h2 className="font-display text-3xl text-ink">{emptyHeading}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">{emptyMessage}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="izza-btn-primary min-h-[44px] rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em]"
                  >
                    Clear All
                  </button>
                )}
                <Link
                  href="/shop"
                  className="inline-flex min-h-[44px] items-center rounded-full border border-teal px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-teal hover:bg-tint-teal"
                >
                  View In-Stock Collection
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-5">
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
                  className="mt-10 flex items-center justify-center gap-2 border-t border-border pt-6"
                >
                  {page > 1 && (
                    <Link
                      href={buildPageHref(page - 1)}
                      rel="prev"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-5 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:border-accent hover:text-accent"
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
                      className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-5 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:border-accent hover:text-accent"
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

      {/* Mobile Bottom-Sheet Filter Drawer (bounded SVH height + shrink-0 sticky Apply footer for iPhone Safari) */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-ink/45"
          />
          <div className="relative z-10 flex h-[82svh] max-h-[700px] w-full flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl">
            <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border" aria-hidden="true" />
            <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Filter Products
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-tint-rose"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5">
              {!hideCategoryFilter && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                    Category
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {PRODUCT_TYPE_OPTIONS.map((opt) => {
                      const active =
                        opt.id === "all"
                          ? draftTypes.length === 0
                          : draftTypes.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            if (opt.id === "all") {
                              setDraftTypes([]);
                            } else {
                              setDraftTypes((prev) =>
                                prev.includes(opt.id)
                                  ? prev.filter((x) => x !== opt.id)
                                  : [...prev, opt.id]
                              );
                            }
                          }}
                          className={`min-h-[40px] rounded-full border px-3.5 text-xs font-medium ${
                            active
                              ? "border-accent bg-accent text-white"
                              : "border-border bg-surface text-ink"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {sortedSizes.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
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
                          className={`min-h-[44px] rounded-full border text-xs font-semibold ${
                            active
                              ? "border-plum bg-plum text-white"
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
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                    Colour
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
                          className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-3.5 text-xs ${
                            active ? "border-teal bg-tint-teal font-semibold text-teal" : "border-border"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-ink/25"
                            style={{ background: c.color_hex }}
                          />
                          <span>{c.color_name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                    Price
                  </p>
                  <span className="text-xs font-medium text-ink tabular-nums">
                    {draftMaxPrice ? `Up to ₹${draftMaxPrice}` : `Up to ₹${sliderCeil}+`}
                  </span>
                </div>
                <input
                  type="range"
                  min={499}
                  max={sliderCeil}
                  step={100}
                  value={draftSliderValue}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setDraftMaxPrice(val >= sliderCeil ? "" : String(val));
                  }}
                  aria-label="Mobile maximum price slider"
                  className="mt-2.5 w-full accent-accent"
                />
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {PRICE_BAND_OPTIONS.map((band) => {
                    const minStr = band.minRupees > 0 ? String(band.minRupees) : "";
                    const maxStr = band.maxRupees ? String(band.maxRupees) : "";
                    const active = draftMinPrice === minStr && draftMaxPrice === maxStr;
                    return (
                      <button
                        key={band.id}
                        type="button"
                        onClick={() => {
                          if (active) {
                            setDraftMinPrice("");
                            setDraftMaxPrice("");
                          } else {
                            setDraftMinPrice(minStr);
                            setDraftMaxPrice(maxStr);
                          }
                        }}
                        className={`min-h-[42px] rounded-full border px-3 text-xs font-medium ${
                          active
                            ? "border-accent bg-accent text-white"
                            : "border-border text-ink"
                        }`}
                      >
                        {band.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {availableFabrics.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                    Fabric
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {availableFabrics.map((fabric) => {
                      const active = draftFabrics.includes(fabric);
                      return (
                        <button
                          key={fabric}
                          type="button"
                          onClick={() =>
                            setDraftFabrics((prev) =>
                              prev.includes(fabric)
                                ? prev.filter((x) => x !== fabric)
                                : [...prev, fabric]
                            )
                          }
                          className={`min-h-[42px] rounded-full border px-3.5 text-xs font-medium ${
                            active
                              ? "border-plum bg-plum text-white"
                              : "border-border bg-surface text-ink"
                          }`}
                        >
                          {fabric}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {availableOccasions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                    Occasion
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {availableOccasions.map((occ) => {
                      const active = draftOccasions.includes(occ);
                      return (
                        <button
                          key={occ}
                          type="button"
                          onClick={() =>
                            setDraftOccasions((prev) =>
                              prev.includes(occ)
                                ? prev.filter((x) => x !== occ)
                                : [...prev, occ]
                            )
                          }
                          className={`min-h-[42px] rounded-full border px-3.5 text-xs font-medium ${
                            active
                              ? "border-teal bg-teal text-white"
                              : "border-border bg-surface text-ink"
                          }`}
                        >
                          {occ}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Availability
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    { id: "in-stock" as const, label: "In Stock" },
                    { id: "all" as const, label: "Include Out of Stock" },
                    { id: "out-of-stock" as const, label: "Out of Stock Only" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraftAvailability(opt.id)}
                      className={`min-h-[42px] rounded-full border px-3.5 text-xs font-medium ${
                        draftAvailability === opt.id
                          ? "border-ink bg-ink text-white"
                          : "border-border bg-surface text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="shrink-0 grid grid-cols-2 gap-3 border-t border-border bg-canvas px-5 pt-3.5 pb-[max(1.75rem,calc(env(safe-area-inset-bottom)+1.15rem))] shadow-[0_-6px_20px_rgba(32,18,28,0.06)]">
              <button
                type="button"
                onClick={() => {
                  setDraftTypes([]);
                  setDraftSizes([]);
                  setDraftColors([]);
                  setDraftFabrics([]);
                  setDraftOccasions([]);
                  setDraftMinPrice("");
                  setDraftMaxPrice("");
                  setDraftAvailability("in-stock");
                }}
                className="min-h-[48px] rounded-full border border-border bg-surface text-xs font-semibold uppercase tracking-[0.14em] text-ink"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={applyMobileDrawer}
                className="izza-btn-primary min-h-[48px] rounded-full text-xs font-semibold uppercase tracking-[0.14em]"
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
