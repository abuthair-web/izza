import type { ProductImage, ProductVariant, ProductWithDetails } from "@/types/commerce";

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "FREE SIZE"];

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const idxA = SIZE_ORDER.indexOf(a.trim().toUpperCase());
    const idxB = SIZE_ORDER.indexOf(b.trim().toUpperCase());
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });
}

export interface ColorOption {
  color_name: string;
  color_hex: string;
  in_stock: boolean;
}

export function getColorOptions(variants: ProductVariant[]): ColorOption[] {
  const map = new Map<string, ColorOption>();
  for (const variant of variants) {
    if (!variant.is_active) continue;
    const existing = map.get(variant.color_name);
    const hasStock = variant.stock_count > 0;
    if (!existing) {
      map.set(variant.color_name, {
        color_name: variant.color_name,
        color_hex: variant.color_hex,
        in_stock: hasStock,
      });
    } else if (hasStock) {
      existing.in_stock = true;
    }
  }
  return Array.from(map.values());
}

export interface SizeOption {
  size: string;
  variant: ProductVariant | null;
  in_stock: boolean;
}

export function getSizeOptionsForColor(
  variants: ProductVariant[],
  selectedColor: string
): SizeOption[] {
  const activeVariants = variants.filter((v) => v.is_active);
  const allSizes = sortSizes(Array.from(new Set(activeVariants.map((v) => v.size))));

  return allSizes.map((size) => {
    const match =
      activeVariants.find(
        (v) => v.color_name === selectedColor && v.size === size
      ) ?? null;
    return {
      size,
      variant: match,
      in_stock: Boolean(match && match.stock_count > 0),
    };
  });
}

export function resolveVariant(
  variants: ProductVariant[],
  colorName: string,
  size: string
): ProductVariant | null {
  return (
    variants.find(
      (v) => v.is_active && v.color_name === colorName && v.size === size
    ) ?? null
  );
}

export function getVariantPricePaise(
  product: Pick<ProductWithDetails, "base_price_paise">,
  variant?: ProductVariant | null
): number {
  return variant?.price_paise ?? product.base_price_paise;
}

export function getProductPriceRange(product: ProductWithDetails): {
  minPaise: number;
  maxPaise: number;
  hasRange: boolean;
} {
  const activeVariants = product.variants.filter((v) => v.is_active);
  if (activeVariants.length === 0) {
    return {
      minPaise: product.base_price_paise,
      maxPaise: product.base_price_paise,
      hasRange: false,
    };
  }
  const prices = activeVariants.map((v) => v.price_paise ?? product.base_price_paise);
  const minPaise = Math.min(...prices);
  const maxPaise = Math.max(...prices);
  return { minPaise, maxPaise, hasRange: minPaise !== maxPaise };
}

export function getImagesForColor(
  images: ProductImage[],
  colorName?: string | null
): ProductImage[] {
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  if (!colorName) return sorted;
  const matching = sorted.filter(
    (img) => img.color_name && img.color_name.toLowerCase() === colorName.toLowerCase()
  );
  const general = sorted.filter((img) => !img.color_name);
  if (matching.length > 0) {
    const others = sorted.filter(
      (img) => !matching.includes(img) && !general.includes(img)
    );
    return [...matching, ...general, ...others];
  }
  return sorted;
}

export function getTotalStock(variants: ProductVariant[]): number {
  return variants
    .filter((v) => v.is_active)
    .reduce((sum, v) => sum + Math.max(0, v.stock_count), 0);
}
