import { NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (q.length < 2) {
    return NextResponse.json({ items: [] });
  }

  const catalog = await getCatalogProducts({ searchQuery: q, limit: 6 });
  const items = catalog.products.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    base_price_paise: p.base_price_paise,
    image_url: p.images[0]?.url ?? "/images/products/ivory-linen-dress.svg",
  }));

  return NextResponse.json({ items });
}
