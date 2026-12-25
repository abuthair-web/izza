import type { Metadata } from "next";
import { Search } from "lucide-react";
import { BackButton } from "@/components/layout/BackButton";
import { ProductListing } from "@/components/products/ProductListing";
import { parseCatalogSearchParams, type RawSearchParams } from "@/lib/search-params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Collection",
  description: "Search IZZA womenswear dresses, co-ord sets, kurtas, and tops.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q.trim() : "";
  const queryOptions = parseCatalogSearchParams(raw, { searchQuery: q });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-4">
        <BackButton fallbackHref="/shop" label="Back" />
      </div>
      <div className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Search
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium text-ink">
          {q ? `Results for “${q}”` : "Search IZZA"}
        </h1>

        <form
          role="search"
          method="get"
          action="/search"
          className="mt-5 flex max-w-lg items-center gap-2"
        >
          <label htmlFor="search-page-input" className="sr-only">
            Search womenswear
          </label>
          <input
            id="search-page-input"
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by dress, linen, kurta, satin..."
            className="h-12 flex-1 border border-border bg-surface px-4 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-12 items-center gap-2 bg-ink px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search</span>
          </button>
        </form>
      </div>

      <ProductListing
        queryOptions={queryOptions}
        emptyHeading={q ? `No results for “${q}”` : "Search the collection"}
        emptyMessage="Check spelling, try a fabric like linen or Chanderi, or browse all womenswear."
      />
    </div>
  );
}
