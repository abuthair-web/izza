import Link from "next/link";
import type { ProductWithDetails } from "@/types/commerce";
import { SafeImage } from "@/components/ui/SafeImage";
import { calculateDiscountPercent, formatINR } from "@/lib/pricing";
import {
  getColorOptions,
  getProductPriceRange,
  getTotalStock,
} from "@/lib/variants";

interface ProductCardProps {
  product: ProductWithDetails;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const totalStock = getTotalStock(product.variants);
  const isOutOfStock = totalStock <= 0;
  const colors = getColorOptions(product.variants);
  const { minPaise, maxPaise, hasRange } = getProductPriceRange(product);
  const discountPct = calculateDiscountPercent(
    minPaise,
    product.compare_at_price_paise
  );
  const primaryImage =
    product.images[0]?.url ?? "/images/products/ivory-linen-dress.svg";
  const secondaryImage = product.images[1]?.url ?? null;

  return (
    <article className="group flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-stone"
      >
        <SafeImage
          src={primaryImage}
          fallbackSrc="/images/products/kurti-sidecut-berry.svg"
          alt={product.images[0]?.alt_text || product.title}
          fill
          loading={priority ? "eager" : "lazy"}
          priority={priority}
          sizes="(max-width: 767px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition-transform duration-500 ${
            secondaryImage ? "group-hover:opacity-0" : "group-hover:scale-[1.03]"
          } ${isOutOfStock ? "opacity-75 grayscale-[25%]" : ""}`}
        />

        {secondaryImage && (
          <SafeImage
            src={secondaryImage}
            fallbackSrc="/images/products/kurti-sidecut-berry.svg"
            alt={product.images[1]?.alt_text || `${product.title} alternate color`}
            fill
            loading="lazy"
            sizes="(max-width: 767px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {isOutOfStock ? (
          <span className="absolute left-2.5 top-2.5 bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
            Sold Out
          </span>
        ) : discountPct > 0 ? (
          <span className="absolute left-2.5 top-2.5 bg-surface/95 px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-accent">
            {discountPct}% off
          </span>
        ) : null}
      </Link>

      <div className="mt-3 flex flex-1 flex-col justify-between">
        <div>
          {product.category && (
            <p className="text-[11px] font-medium text-muted">
              {product.category.name}
            </p>
          )}
          <h3 className="mt-0.5 text-sm font-medium leading-snug text-ink line-clamp-2">
            <Link
              href={`/products/${product.slug}`}
              className="transition-colors hover:text-accent"
            >
              {product.title}
            </Link>
          </h3>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-semibold text-ink">
              {hasRange ? `From ${formatINR(minPaise)}` : formatINR(minPaise)}
            </span>
            {product.compare_at_price_paise &&
              product.compare_at_price_paise > maxPaise && (
                <span className="text-xs text-muted line-through">
                  {formatINR(product.compare_at_price_paise)}
                </span>
              )}
          </div>

          {colors.length > 0 && (
            <div
              className="flex items-center gap-1.5"
              aria-label={`Available in ${colors.map((c) => c.color_name).join(", ")}`}
            >
              {colors.slice(0, 4).map((c) => (
                <span
                  key={c.color_name}
                  title={c.color_name}
                  className="h-3 w-3 rounded-full border border-ink/25"
                  style={{ backgroundColor: c.color_hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
