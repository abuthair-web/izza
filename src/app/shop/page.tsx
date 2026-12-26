import type { Metadata } from "next";
import { BackButton } from "@/components/layout/BackButton";
import { ProductListing } from "@/components/products/ProductListing";
import { parseCatalogSearchParams, type RawSearchParams } from "@/lib/search-params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Women's Clothing",
  description:
    "Explore women's kurtis, suit sets, western wear, co-ord sets, dresses and everyday bottoms. Shop online with pan-India delivery.",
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
      <div className="mb-5">
        <BackButton fallbackHref="/" label="Back to Home" />
      </div>

      <header className="mb-8 border-b border-border pb-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-teal sm:text-5xl">
          Shop Women&apos;s Clothing
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4A433D] sm:text-[15px]">
          Explore women&apos;s kurtis, suit sets, western wear, co-ord sets, dresses and everyday bottoms. Find your favourite styles for casual outings, work and special occasions. Shop online with pan-India delivery.
        </p>
      </header>

      <ProductListing queryOptions={queryOptions} />
    </div>
  );
}
