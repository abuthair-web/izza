import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import {
  getProductBySlug,
  getRelatedProducts,
  getStoreSettings,
} from "@/lib/catalog";
import { getTotalStock, getVariantPricePaise } from "@/lib/variants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Piece Not Found" };
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const canonicalUrl = `${baseUrl}/products/${product.slug}`;
  const primaryImage = product.images[0]?.url
    ? product.images[0].url.startsWith("http")
      ? product.images[0].url
      : `${baseUrl}${product.images[0].url}`
    : `${baseUrl}/images/hero-editorial.svg`;

  const inStock = getTotalStock(product.variants) > 0;

  return {
    title: product.meta_title || product.title,
    description:
      product.meta_description || product.subtitle || product.description.slice(0, 155),
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      title: product.meta_title || product.title,
      description: product.meta_description || product.description.slice(0, 155),
      images: [{ url: primaryImage, alt: product.title }],
    },
    other: {
      "product:price:amount": (product.base_price_paise / 100).toFixed(2),
      "product:price:currency": "INR",
      "product:availability": inStock ? "in stock" : "out of stock",
    },
  };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const [{ slug }, { variant: variantId }] = await Promise.all([
    params,
    searchParams,
  ]);

  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getStoreSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.id, product.category_id, 4);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const absImg = (url: string) =>
    url.startsWith("http") ? url : `${baseUrl}${url}`;

  const primaryImage = absImg(
    product.images[0]?.url ?? "/images/products/ivory-linen-dress.svg"
  );

  const productGroupJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: product.title,
    description: product.description,
    image: primaryImage,
    brand: { "@type": "Brand", name: settings.store_name },
    productGroupID: product.id,
    variesBy: ["https://schema.org/size", "https://schema.org/color"],
    hasVariant: product.variants.map((v) => {
      const priceInr = (getVariantPricePaise(product, v) / 100).toFixed(2);
      const colorImg =
        product.images.find(
          (img) =>
            img.color_name &&
            img.color_name.toLowerCase() === v.color_name.toLowerCase()
        )?.url ?? product.images[0]?.url ?? "/images/products/ivory-linen-dress.svg";

      return {
        "@type": "Product",
        name: `${product.title} - ${v.size} / ${v.color_name}`,
        sku: v.sku,
        size: v.size,
        color: v.color_name,
        image: absImg(colorImg),
        offers: {
          "@type": "Offer",
          url: `${baseUrl}/products/${product.slug}?variant=${v.id}`,
          sku: v.sku,
          price: priceInr,
          priceCurrency: "INR",
          availability:
            v.stock_count > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
        },
      };
    }),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      ...(product.category
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: product.category.name,
              item: `${baseUrl}/categories/${product.category.slug}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: product.category ? 3 : 2,
        name: product.title,
        item: `${baseUrl}/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([productGroupJsonLd, breadcrumbJsonLd]),
        }}
      />

      <ProductDetailClient
        product={product}
        settings={settings}
        initialVariantId={variantId}
      />

      {related.length > 0 && (
        <section className="border-t border-border bg-gradient-to-b from-tint-rose/35 to-canvas pb-32 lg:pb-14">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3.5">
              <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                Similar &amp; Related Styles
              </h2>
              <a
                href={
                  product.category
                    ? `/categories/${product.category.slug}`
                    : "/shop"
                }
                className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold text-accent hover:border-accent"
              >
                View More
              </a>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
