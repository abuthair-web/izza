import { getActiveCategories, getStoreSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    getActiveCategories(),
  ]);

  const categoryLines = categories
    .map((c) => `- [${c.name}](${base}/categories/${c.slug})`)
    .join("\n");

  const body = `# ${settings.store_name}

> ${settings.tagline} Prices are GST-inclusive in INR. Payments via Razorpay (UPI, Cards, Netbanking).

## Shop
- [All Womenswear](${base}/shop)
${categoryLines}
- Search: ${base}/search?q={query}

## Sizing & Policies
- [Size Guide](${base}/size-guide)
- [Shipping & Returns](${base}/shipping-returns)
- [About](${base}/about)
- [Contact](${base}/contact)
- [Privacy Policy](${base}/privacy-policy)
- [Terms & Conditions](${base}/terms)

## Discovery
- [Sitemap](${base}/sitemap.xml)
`;

  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
