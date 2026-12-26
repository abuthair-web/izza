import assert from "node:assert/strict";
import test from "node:test";
import type { ProductWithDetails } from "../../types/commerce.ts";
import {
  extractProductFabrics,
  extractProductOccasions,
  matchColorFamily,
  matchProductType,
} from "../catalog-facets.ts";
import { parseCatalogSearchParams } from "../search-params.ts";

const sampleKurti: ProductWithDetails = {
  id: "p1",
  category_id: "c1",
  subcategory: "Side-Cut Kurti",
  title: "Aanya Modal Side-Cut Kurti",
  slug: "aanya-modal-side-cut-kurti",
  subtitle: "Breathable Modal Cotton",
  description: "Work and daily wear kurti.",
  fabric_care: "100% Modal Cotton",
  fit_notes: null,
  base_price_paise: 129900,
  compare_at_price_paise: 159900,
  gst_rate: 5,
  is_featured: true,
  is_bestseller: true,
  is_active: true,
  meta_title: null,
  meta_description: null,
  created_at: "2026-12-01T00:00:00.000Z",
  category: { id: "c1", name: "Kurtis & Suits", slug: "kurtis-suits" },
  images: [],
  variants: [],
};

test("catalog facets helper", async (t) => {
  await t.test("matches product types accurately", () => {
    assert.equal(matchProductType(sampleKurti, "kurtis"), true);
    assert.equal(matchProductType(sampleKurti, "2-piece-suit-sets"), false);
    assert.equal(matchProductType(sampleKurti, "all"), true);
  });

  await t.test("maps color variants to canonical swatches", () => {
    assert.equal(matchColorFamily("Berry Rose"), "Pink");
    assert.equal(matchColorFamily("Obsidian"), "Black");
    assert.equal(matchColorFamily("Ivory"), "White");
    assert.equal(matchColorFamily("Emerald Teal"), "Green");
    assert.equal(matchColorFamily("Deep Indigo"), "Blue");
    assert.equal(matchColorFamily("Floral Multicolour"), "Multicolour");
  });

  await t.test("extracts fabrics and occasions from product attributes", () => {
    const fabrics = extractProductFabrics(sampleKurti);
    assert.ok(fabrics.includes("Modal"));
    assert.ok(fabrics.includes("Cotton"));

    const occasions = extractProductOccasions(sampleKurti);
    assert.ok(occasions.includes("Office Wear"));
    assert.ok(occasions.includes("Daily Wear"));
    assert.ok(occasions.includes("Ethnic Wear"));
  });

  await t.test("defaults shop availability to in-stock and parses sort options", () => {
    const parsedDefault = parseCatalogSearchParams({});
    assert.equal(parsedDefault.availability, "in-stock");
    assert.equal(parsedDefault.sort, "recommended");

    const parsedCustom = parseCatalogSearchParams({
      availability: "all",
      sort: "discount-desc",
      minPrice: "500",
      maxPrice: "999",
    });
    assert.equal(parsedCustom.availability, "all");
    assert.equal(parsedCustom.sort, "discount-desc");
    assert.equal(parsedCustom.minPricePaise, 50000);
    assert.equal(parsedCustom.maxPricePaise, 99900);
  });
});
