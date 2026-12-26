import type { ProductImage, ProductVariant, ProductWithDetails } from "@/types/commerce";

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "FREE SIZE"];

const COLOR_NAME_TO_HEX: Record<string, string> = {
  red: "#DC2626",
  crimson: "#B91C1C",
  scarlet: "#E11D48",
  maroon: "#7F1D1D",
  wine: "#722F37",
  burgundy: "#6D1D3A",
  pink: "#EC4899",
  "baby pink": "#F9A8D4",
  "hot pink": "#DB2777",
  rose: "#E11D48",
  "berry rose": "#D82E6F",
  "dusty rose": "#C87D8F",
  blush: "#F4C2C2",
  magenta: "#C82563",
  coral: "#F97316",
  "sunset coral": "#E06D53",
  peach: "#FDBA74",
  orange: "#EA580C",
  rust: "#B45309",
  yellow: "#EAB308",
  mustard: "#CA8A04",
  gold: "#D4AF37",
  "champagne gold": "#E8D5B7",
  champagne: "#F1E3CD",
  green: "#16A34A",
  emerald: "#10B981",
  "emerald teal": "#138A72",
  "deep emerald": "#1B6B5A",
  olive: "#65A30D",
  mint: "#6EE7B7",
  sage: "#9CAF88",
  teal: "#0F766E",
  turquoise: "#14B8A6",
  blue: "#2563EB",
  "sky blue": "#38BDF8",
  "royal blue": "#1D4ED8",
  navy: "#1E3A8A",
  indigo: "#312E81",
  "deep indigo": "#273852",
  purple: "#7E22CE",
  plum: "#6D287B",
  "royal plum": "#5D2E5E",
  lavender: "#C4B5FD",
  violet: "#7C3AED",
  brown: "#78350F",
  espresso: "#4A382E",
  chocolate: "#5C4033",
  tan: "#D2B48C",
  beige: "#E6D7C3",
  "warm sand": "#D7C9B8",
  sand: "#D7C9B8",
  cream: "#FFFDD0",
  ivory: "#F5F0E6",
  white: "#FFFFFF",
  alabaster: "#FAF8F5",
  grey: "#6B7280",
  gray: "#6B7280",
  silver: "#CBD5E1",
  charcoal: "#374151",
  black: "#181615",
  obsidian: "#1E1A1D",
};

export function resolveColorHex(colorName: string): string | null {
  const normalized = colorName.trim().toLowerCase();
  if (!normalized) return null;
  if (COLOR_NAME_TO_HEX[normalized]) return COLOR_NAME_TO_HEX[normalized];
  for (const [key, hex] of Object.entries(COLOR_NAME_TO_HEX)) {
    if (normalized.includes(key)) return hex;
  }
  return null;
}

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
      const resolvedHex =
        variant.color_hex && variant.color_hex !== "#F5F0E6"
          ? variant.color_hex
          : resolveColorHex(variant.color_name) ?? variant.color_hex;
      map.set(variant.color_name, {
        color_name: variant.color_name,
        color_hex: resolvedHex,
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
