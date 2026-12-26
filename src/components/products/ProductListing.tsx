import { Suspense } from "react";
import { getActiveCategories, getCatalogProducts, type CatalogQueryOptions } from "@/lib/catalog";
import { ProductListingClient } from "./ProductListingClient";

interface ProductListingProps {
  queryOptions: CatalogQueryOptions;
  hideCategoryFilter?: boolean;
  emptyHeading?: string;
  emptyMessage?: string;
}

export async function ProductListing({
  queryOptions,
  hideCategoryFilter = false,
  emptyHeading,
  emptyMessage,
}: ProductListingProps) {
  const limit = queryOptions.limit ?? 12;
  const page = queryOptions.page ?? 1;

  const [catalog, categories] = await Promise.all([
    getCatalogProducts({ ...queryOptions, limit, page }),
    getActiveCategories(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse bg-stone" />
          ))}
        </div>
      }
    >
      <ProductListingClient
        products={catalog.products}
        totalCount={catalog.totalCount}
        page={page}
        limit={limit}
        categories={categories}
        availableSizes={catalog.availableSizes}
        availableColors={catalog.availableColors}
        availableFabrics={catalog.availableFabrics}
        availableOccasions={catalog.availableOccasions}
        catalogPriceRange={catalog.priceRange}
        hideCategoryFilter={hideCategoryFilter}
        emptyHeading={emptyHeading}
        emptyMessage={emptyMessage}
        configured={catalog.configured}
      />
    </Suspense>
  );
}
