import type { Metadata } from "next";
import { BackButton } from "@/components/layout/BackButton";
import { ProductListing } from "@/components/products/ProductListing";
import { parseCatalogSearchParams, type RawSearchParams } from "@/lib/search-params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Womenswear",
  description:
    "Explore IZZA minimal luxury womenswear — dresses, co-ord sets, kurtas, blouses, and tailored trousers.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  const queryOptions = parseCatalogSearchParams(raw);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-4">
        <BackButton fallbackHref="/" label="Back to Home" />
      </div>
      <div className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Collection
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium text-ink">
          All Womenswear
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Effortless luxury pieces in natural linens, mulberry silk, and handwoven Chanderi. Filter by size, color, or price.
        </p>
      </div>

      <ProductListing queryOptions={queryOptions} />
    </div>
  );
}
