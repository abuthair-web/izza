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
    <article className="izza-card-glow group flex flex-col rounded-2xl border border-border/80 bg-white p-2 sm:p-2.5">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-stone"
      >
        <SafeImage
          src={primaryImage}
          fallbackSrc="/images/products/kurti-sidecut-berry.svg"
          alt={product.images[0]?.alt_text || product.title}
          fill
          loading={priority ? "eager" : "lazy"}
          priority={priority}
          sizes="(max-width: 767px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition duration-500 ${
            secondaryImage ? "group-hover:opacity-0" : "group-hover:scale-[1.04]"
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
            className="object-cover opacity-0 transition duration-500 group-hover:opacity-100"
          />
        )}

        {/* Max 1 primary badge */}
        {isOutOfStock ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-white shadow-xs">
            Sold Out
          </span>
        ) : discountPct > 0 ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-white shadow-xs">
            -{discountPct}%
          </span>
        ) : product.is_featured ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-plum shadow-xs ring-1 ring-plum/20">
            Featured
          </span>
        ) : null}
      </Link>

      <div className="mt-3 flex flex-1 flex-col justify-between px-1 pb-1">
        <div>
          {product.category && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-plum">
              {product.category.name}
            </p>
          )}
          <h3 className="mt-1 text-sm font-semibold leading-snug text-ink line-clamp-2">
            <Link
              href={`/products/${product.slug}`}
              className="transition hover:text-accent"
            >
              {product.title}
            </Link>
          </h3>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-bold text-ink">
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
                  className="h-3.5 w-3.5 rounded-full border border-white ring-1 ring-ink/20 shadow-2xs"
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
