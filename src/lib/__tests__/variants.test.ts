import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ProductImage, ProductVariant } from "../../types/commerce.ts";
import {
  getColorOptions,
  getImagesForColor,
  getSizeOptionsForColor,
  resolveVariant,
  sortSizes,
} from "../variants.ts";

const sampleVariants: ProductVariant[] = [
  {
    id: "v1",
    product_id: "p1",
    sku: "SKU-L-IV",
    size: "L",
    color_name: "Ivory",
    color_hex: "#F5F0E6",
    price_paise: null,
    stock_count: 3,
    low_stock_threshold: 5,
    is_active: true,
  },
  {
    id: "v2",
    product_id: "p1",
    sku: "SKU-XS-IV",
    size: "XS",
    color_name: "Ivory",
    color_hex: "#F5F0E6",
    price_paise: null,
    stock_count: 0,
    low_stock_threshold: 5,
    is_active: true,
  },
  {
    id: "v3",
    product_id: "p1",
    sku: "SKU-S-SG",
    size: "S",
    color_name: "Sage",
    color_hex: "#8E9B87",
    price_paise: 369900,
    stock_count: 5,
    low_stock_threshold: 5,
    is_active: true,
  },
];

describe("womenswear variant helpers", () => {
  it("sorts fashion sizes in XS -> XL order", () => {
    assert.deepEqual(sortSizes(["XL", "S", "XS", "L", "M"]), [
      "XS",
      "S",
      "M",
      "L",
      "XL",
    ]);
  });

  it("extracts color options and per-color size availability", () => {
    const colors = getColorOptions(sampleVariants);
    assert.equal(colors.length, 2);
    assert.equal(colors[0].color_name, "Ivory");
    assert.equal(colors[0].in_stock, true);

    const ivorySizes = getSizeOptionsForColor(sampleVariants, "Ivory");
    const xs = ivorySizes.find((s) => s.size === "XS");
    const l = ivorySizes.find((s) => s.size === "L");
    assert.equal(xs?.in_stock, false);
    assert.equal(l?.in_stock, true);
  });

  it("resolves exact variant and prioritizes color-matched images", () => {
    const v = resolveVariant(sampleVariants, "Sage", "S");
    assert.equal(v?.id, "v3");

    const imgs: ProductImage[] = [
      { id: "1", product_id: "p1", color_name: "Ivory", url: "/ivory.svg", alt_text: "", sort_order: 1 },
      { id: "2", product_id: "p1", color_name: "Sage", url: "/sage.svg", alt_text: "", sort_order: 2 },
    ];
    const sorted = getImagesForColor(imgs, "Sage");
    assert.equal(sorted[0].url, "/sage.svg");
  });
});
