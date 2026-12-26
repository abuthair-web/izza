import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { ProductCard } from "@/components/products/ProductCard";
import { SafeImage } from "@/components/ui/SafeImage";
import { DEFAULT_STORE_SETTINGS, getCatalogProducts, getStoreSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featuredCatalog, bestsellerCatalog] = await Promise.all([
    getStoreSettings(),
    getCatalogProducts({ featuredOnly: true, limit: 8 }),
    getCatalogProducts({ bestsellerOnly: true, limit: 8 }),
  ]);

  const showcaseCards =
    Array.isArray(settings.showcase_cards) && settings.showcase_cards.length > 0
      ? settings.showcase_cards
      : DEFAULT_STORE_SETTINGS.showcase_cards;

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: settings.store_name,
    slogan: settings.tagline,
    url: baseUrl,
    email: settings.support_email,
    telephone: settings.support_phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Shuttari Complex, Junction Main Rd, Near Sona College",
      addressLocality: "Salem",
      addressRegion: "TN",
      postalCode: "636005",
      addressCountry: "IN",
    },
    sameAs: [settings.instagram_url],
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "IN",
      returnPolicyCategory:
        "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: settings.return_window_days,
      returnMethod: "https://schema.org/ReturnByMail",
    },
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url: baseUrl,
    name: settings.store_name,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([orgJsonLd, websiteJsonLd]),
        }}
      />

      {/* 1. Editorial Hero Showcase: Admin-Editable Photo + Locked "Shop Now" Button */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-10">
          <div className="order-2 space-y-6 lg:order-1 lg:col-span-6">
            <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem] text-balance">
              {settings.hero_title}
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              {settings.hero_subtitle}
            </p>

            {/* Locked Shop Now CTA + Visit Our Store anchor */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/shop"
                className="inline-flex min-h-[48px] items-center justify-center bg-ink px-8 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-accent"
              >
                Shop Now
              </Link>
              <a
                href="#visit-salem"
                className="inline-flex min-h-[48px] items-center justify-center border border-ink/30 bg-surface px-7 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-stone"
              >
                Visit Our Store
              </a>
            </div>

            {/* Clean Department Directory */}
            <div className="grid grid-cols-1 divide-y divide-border border-y border-border pt-1 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <Link
                href="/categories/kurtis-suits"
                className="group py-3 sm:pr-4"
              >
                <p className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                  Kurtis &amp; Suits
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Side-cut, umbrella &amp; sets
                </p>
              </Link>
              <Link
                href="/categories/western-casual-wear"
                className="group py-3 sm:px-4"
              >
                <p className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                  Western &amp; Casual
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Tops, co-ords &amp; dresses
                </p>
              </Link>
              <Link
                href="/categories/bottom-wear"
                className="group py-3 sm:pl-4"
              >
                <p className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                  Bottom Wear
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Palazzos, pants &amp; jeans
                </p>
              </Link>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden bg-stone lg:aspect-[5/5.5] lg:max-h-[560px] lg:max-w-none">
              <SafeImage
                src={settings.hero_image_url || "/images/hero-editorial.svg"}
                fallbackSrc="/images/hero-editorial.svg"
                alt="IZZA Womenswear Showcase"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              {/* Editorial caption strip with locked Shop Now button */}
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 border border-border/80 bg-surface/95 px-4 py-3 sm:inset-x-5 sm:bottom-5">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-accent">
                    New Arrivals
                  </p>
                  <p className="truncate font-display text-lg font-semibold text-ink">
                    {settings.tagline}
                  </p>
                </div>
                <Link
                  href="/shop"
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center bg-teal px-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-ink"
                >
                  Shop Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Silhouette — 4 Showcase Collection Cards (Admin-editable image + locked Shop Now button) */}
      <section
        aria-labelledby="showcase-heading"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <h2
            id="showcase-heading"
            className="font-display text-3xl font-semibold text-ink sm:text-4xl"
          >
            Shop by Silhouette
          </h2>
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-ink underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            View All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {showcaseCards.slice(0, 4).map((card) => (
            <article
              key={card.id}
              className="group flex flex-col border border-border bg-surface"
            >
              <Link
                href={card.href}
                className="relative aspect-[3/4] w-full overflow-hidden bg-stone"
              >
                <SafeImage
                  src={card.image_url || "/images/products/kurti-sidecut-berry.svg"}
                  fallbackSrc="/images/products/kurti-sidecut-berry.svg"
                  alt={card.title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted line-clamp-2">
                    {card.subtitle}
                  </p>
                </div>

                {/* Locked Shop Now Button */}
                <Link
                  href={card.href}
                  className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center border border-ink bg-ink px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-accent hover:bg-accent"
                >
                  Shop Now
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Editorial Service Promises */}
      <section aria-label="Store promises" className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="py-5 sm:px-6 sm:first:pl-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
              Pan-India Dispatch
            </p>
            <p className="mt-1 text-xs text-muted">
              Quality checked at our Salem studio prior to dispatch.
            </p>
          </div>
          <div className="py-5 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
              {settings.return_window_days}-Day Size Exchanges
            </p>
            <p className="mt-1 text-xs text-muted">
              Simple size exchange &amp; return support on unworn styles.
            </p>
          </div>
          <div className="py-5 sm:px-6 sm:last:pr-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
              GST-Inclusive Pricing
            </p>
            <p className="mt-1 text-xs text-muted">
              Displayed prices include applicable GST with online UPI &amp; card payment.
            </p>
          </div>
        </div>
      </section>

      {/* Setup Notice if Supabase env isn't added yet */}
      {!featuredCatalog.configured && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="border border-accent/40 bg-stone p-6 sm:p-8">
            <h2 className="font-display text-2xl font-medium text-ink">
              Connect Your Supabase Project to Load Live Inventory
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Add your Supabase credentials to <code className="text-ink">.env.local</code> and run{" "}
              <code className="text-ink">supabase/setup_all.sql</code> to populate the collection.
            </p>
          </div>
        </section>
      )}

      {/* 3. Trending Styles (Admin curated via is_featured) */}
      {featuredCatalog.products.length > 0 && (
        <section className="bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
                Trending Styles
              </h2>
              <Link
                href="/shop?sort=recommended"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-ink underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                Shop All
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:gap-x-6">
              {featuredCatalog.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Customer Favorites (Admin curated via is_bestseller) */}
      {bestsellerCatalog.products.length > 0 && (
        <section className="border-t border-border bg-canvas">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
                Customer Favorites
              </h2>
              <Link
                href="/shop?sort=bestselling"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-ink underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                View Collection
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:gap-x-6">
              {bestsellerCatalog.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Visit Our Store — Salem Flagship & Embedded Google Map */}
      <section
        id="visit-salem"
        className="border-t border-border bg-surface text-ink"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="space-y-5 lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
              Visit Our Store
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Step into our Salem boutique for in-person fittings, fresh kurti drops, and unstitched salwar fabric assistance.
            </p>
            <div className="space-y-3 border-t border-border pt-4 text-sm">
              <p className="flex items-start gap-2.5 text-ink">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{settings.store_address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <a
                  href={`tel:${settings.support_phone.replace(/\s+/g, "")}`}
                  className="font-medium text-ink underline decoration-border underline-offset-4 hover:text-accent"
                >
                  {settings.support_phone}
                </a>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 bg-ink px-6 text-xs font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-accent"
              >
                <InstagramIcon className="h-4 w-4" />
                <span>Follow on Instagram</span>
              </a>
              <Link
                href="/size-guide"
                className="inline-flex min-h-[46px] items-center border border-ink/30 bg-surface px-6 text-xs font-semibold uppercase tracking-[0.13em] text-ink transition-colors hover:border-ink"
              >
                Size Guide
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden border border-border bg-stone p-1.5">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15629.112084325516!2d78.10605943789082!3d11.674698125464793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3babf06f855c392f%3A0xbae06745186917ab!2sIZZA%20Womens%20Wear!5e0!3m2!1sen!2sin!4v1798269726172!5m2!1sen!2sin"
                width="600"
                height="450"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="IZZA Womens Wear Salem Store Google Map"
                className="h-[280px] w-full sm:h-[340px] lg:h-[360px]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
