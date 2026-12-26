import type { ProductWithDetails } from "../types/commerce.ts";
import { calculateDiscountPercent } from "./pricing.ts";

export const PRODUCT_TYPE_OPTIONS = [
  { id: "all", label: "All" },
  { id: "kurtis", label: "Kurtis" },
  { id: "2-piece-suit-sets", label: "2-Piece Suit Sets" },
  { id: "3-piece-suit-sets", label: "3-Piece Suit Sets" },
  { id: "unstitched-chudidhar-materials", label: "Unstitched Chudidhar Materials" },
  { id: "western-tops", label: "Western Tops" },
  { id: "co-ord-sets", label: "Co-ord Sets" },
  { id: "maxi-dresses", label: "Maxi Dresses" },
  { id: "bottom-wear", label: "Bottom Wear" },
] as const;

export type ProductTypeId = (typeof PRODUCT_TYPE_OPTIONS)[number]["id"];

export const COLOR_FAMILY_SWATCHES = [
  { name: "Black", hex: "#181615" },
  { name: "White", hex: "#FAF8F5" },
  { name: "Beige", hex: "#D7C9B8" },
  { name: "Pink", hex: "#D85C8A" },
  { name: "Blue", hex: "#274C77" },
  { name: "Green", hex: "#14534B" },
  { name: "Red", hex: "#B91C1C" },
  { name: "Brown", hex: "#5C4033" },
  { name: "Maroon", hex: "#6D1D3A" },
  { name: "Yellow", hex: "#D4A017" },
  { name: "Multicolour", hex: "conic-gradient(from 90deg, #9F1D4C, #D4A017, #14534B, #274C77, #9F1D4C)" },
] as const;

export const PRICE_BAND_OPTIONS = [
  { id: "under-499", label: "Under ₹499", minRupees: 0, maxRupees: 499 },
  { id: "500-999", label: "₹500–₹999", minRupees: 500, maxRupees: 999 },
  { id: "1000-1499", label: "₹1,000–₹1,499", minRupees: 1000, maxRupees: 1499 },
  { id: "1500-1999", label: "₹1,500–₹1,999", minRupees: 1500, maxRupees: 1999 },
  { id: "2000-plus", label: "₹2,000 and above", minRupees: 2000, maxRupees: null },
] as const;

export const FABRIC_OPTIONS = [
  "Cotton",
  "Rayon",
  "Modal",
  "Georgette",
  "Crepe",
  "Polyester",
  "Viscose",
  "Other",
] as const;

export type FabricName = (typeof FABRIC_OPTIONS)[number];

export const OCCASION_OPTIONS = [
  "Casual Wear",
  "Office Wear",
  "Daily Wear",
  "Festive Wear",
  "Party Wear",
  "Ethnic Wear",
] as const;

export type OccasionName = (typeof OCCASION_OPTIONS)[number];

export type AvailabilityFilter = "in-stock" | "all" | "out-of-stock";

export const SORT_OPTIONS = [
  { id: "recommended", label: "Recommended" },
  { id: "newest", label: "Newest Arrivals" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "bestselling", label: "Best Selling" },
  { id: "discount-desc", label: "Discount: High to Low" },
] as const;

export type CatalogSortId = (typeof SORT_OPTIONS)[number]["id"];

export function matchProductType(
  product: ProductWithDetails,
  productType: string
): boolean {
  if (!productType || productType === "all") return true;
  const sub = (product.subcategory ?? "").toLowerCase();
  const catSlug = (product.category?.slug ?? "").toLowerCase();
  const title = product.title.toLowerCase();

  switch (productType) {
    case "kurtis":
      return (
        sub.includes("side-cut") ||
        sub.includes("umbrella-cut") ||
        (sub.includes("kurti") && !sub.includes("2-piece") && !sub.includes("3-piece")) ||
        title.includes("kurti")
      );
    case "2-piece-suit-sets":
      return sub.includes("2-piece") || title.includes("2-piece") || title.includes("2 piece");
    case "3-piece-suit-sets":
      return sub.includes("3-piece") || title.includes("3-piece") || title.includes("3 piece");
    case "unstitched-chudidhar-materials":
      return sub.includes("unstitched") || sub.includes("chudidhar") || title.includes("unstitched");
    case "western-tops":
      return sub.includes("western top") || (catSlug === "western-casual-wear" && title.includes("top"));
    case "co-ord-sets":
      return sub.includes("co-ord") || title.includes("co-ord");
    case "maxi-dresses":
      return sub.includes("maxi") || title.includes("maxi") || title.includes("dress");
    case "bottom-wear":
      return (
        catSlug === "bottom-wear" ||
        ["palazzo", "patiyala", "straight pant", "legging", "jegging", "jeans"].some(
          (k) => sub.includes(k)
        )
      );
    default:
      return catSlug === productType;
  }
}

export function matchColorFamily(colorName: string): string {
  const n = colorName.trim().toLowerCase();
  if (n.includes("multi") || n.includes("print") || n.includes("floral")) return "Multicolour";
  if (n.includes("black") || n.includes("obsidian") || n.includes("charcoal")) return "Black";
  if (n.includes("white") || n.includes("ivory") || n.includes("alabaster") || n.includes("cream") || n.includes("off-white")) return "White";
  if (n.includes("beige") || n.includes("sand") || n.includes("champagne") || n.includes("camel") || n.includes("khaki")) return "Beige";
  if (n.includes("pink") || n.includes("rose") || n.includes("blush") || n.includes("coral") || n.includes("peach")) return "Pink";
  if (n.includes("blue") || n.includes("indigo") || n.includes("navy") || n.includes("denim") || n.includes("sky")) return "Blue";
  if (n.includes("green") || n.includes("emerald") || n.includes("teal") || n.includes("olive") || n.includes("sage") || n.includes("mint")) return "Green";
  if (n.includes("maroon") || n.includes("wine") || n.includes("burgundy") || n.includes("plum")) return "Maroon";
  if (n.includes("red") || n.includes("crimson") || n.includes("rust") || n.includes("scarlet")) return "Red";
  if (n.includes("brown") || n.includes("espresso") || n.includes("chocolate") || n.includes("tan")) return "Brown";
  if (n.includes("yellow") || n.includes("gold") || n.includes("mustard") || n.includes("ochre")) return "Yellow";
  return colorName.trim();
}

export function extractProductFabrics(product: ProductWithDetails): FabricName[] {
  const haystack = `${product.fabric_care ?? ""} ${product.subtitle ?? ""} ${product.description ?? ""}`.toLowerCase();
  const found = new Set<FabricName>();

  if (haystack.includes("cotton") || haystack.includes("cambric") || haystack.includes("mulmul")) {
    found.add("Cotton");
  }
  if (haystack.includes("rayon")) found.add("Rayon");
  if (haystack.includes("modal")) found.add("Modal");
  if (haystack.includes("georgette")) found.add("Georgette");
  if (haystack.includes("crepe")) found.add("Crepe");
  if (haystack.includes("polyester")) found.add("Polyester");
  if (haystack.includes("viscose")) found.add("Viscose");

  if (
    found.size === 0 ||
    haystack.includes("chanderi") ||
    haystack.includes("silk") ||
    haystack.includes("linen") ||
    haystack.includes("denim") ||
    haystack.includes("organza") ||
    haystack.includes("satin")
  ) {
    if (
      haystack.includes("chanderi") ||
      haystack.includes("silk") ||
      haystack.includes("linen") ||
      haystack.includes("denim") ||
      found.size === 0
    ) {
      found.add("Other");
    }
  }

  return FABRIC_OPTIONS.filter((f) => found.has(f));
}

export function extractProductOccasions(product: ProductWithDetails): OccasionName[] {
  const sub = (product.subcategory ?? "").toLowerCase();
  const catSlug = (product.category?.slug ?? "").toLowerCase();
  const text = `${product.title} ${product.subtitle ?? ""} ${product.description ?? ""}`.toLowerCase();
  const found = new Set<OccasionName>();

  if (text.includes("casual") || catSlug === "western-casual-wear" || catSlug === "bottom-wear") {
    found.add("Casual Wear");
  }
  if (
    text.includes("office") ||
    text.includes("work") ||
    sub.includes("side-cut") ||
    sub.includes("western top") ||
    sub.includes("straight pant")
  ) {
    found.add("Office Wear");
  }
  if (
    text.includes("everyday") ||
    text.includes("daily") ||
    sub.includes("side-cut") ||
    sub.includes("palazzo") ||
    sub.includes("legging") ||
    sub.includes("jegging") ||
    sub.includes("jeans")
  ) {
    found.add("Daily Wear");
  }
  if (
    text.includes("festive") ||
    sub.includes("3-piece") ||
    sub.includes("2-piece") ||
    sub.includes("unstitched") ||
    sub.includes("umbrella-cut")
  ) {
    found.add("Festive Wear");
  }
  if (text.includes("party") || text.includes("dinner") || sub.includes("maxi") || sub.includes("co-ord")) {
    found.add("Party Wear");
  }
  if (
    text.includes("ethnic") ||
    catSlug === "kurtis-suits" ||
    sub.includes("kurti") ||
    sub.includes("chudidhar") ||
    sub.includes("palazzo") ||
    sub.includes("patiyala")
  ) {
    found.add("Ethnic Wear");
  }

  return OCCASION_OPTIONS.filter((o) => found.has(o));
}

export function getProductDiscountPercent(product: ProductWithDetails): number {
  return calculateDiscountPercent(
    product.base_price_paise,
    product.compare_at_price_paise
  );
}
