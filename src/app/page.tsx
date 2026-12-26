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
        "https://schema.org/MerchantReturnNotPermitted",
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

      {/* 1. Hero Showcase: Admin-Editable Photo + Locked "Shop Now" Button */}
      <section className="izza-hero-surface border-b border-border">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-5 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-8">
          <div className="order-2 space-y-5 lg:order-1 lg:col-span-6">
            <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem] text-balance">
              {settings.hero_title}
            </h1>
            <div className="izza-brand-line h-[3px] w-20 rounded-full" aria-hidden="true" />
            <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              {settings.hero_subtitle}
            </p>

            {/* Locked Shop Now CTA + Visit Our Store anchor */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/shop"
                className="izza-btn-primary inline-flex min-h-[48px] items-center justify-center rounded-full px-8 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Shop Now
              </Link>
              <a
                href="#visit-salem"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-teal/35 bg-surface px-7 text-xs font-semibold uppercase tracking-[0.14em] text-teal shadow-xs transition-colors hover:bg-tint-teal"
              >
                Visit Our Store
              </a>
            </div>

            {/* Colorful Curved Department Cards filling space intentionally */}
            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
              <Link
                href="/categories/kurtis-suits"
                className="rounded-2xl border border-accent/20 bg-surface/90 p-3.5 shadow-xs transition-transform hover:-translate-y-0.5 hover:border-accent"
              >
                <p className="font-display text-lg font-semibold text-accent">
                  Kurtis &amp; Suits
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Side-cut, umbrella &amp; sets
                </p>
              </Link>
              <Link
                href="/categories/western-casual-wear"
                className="rounded-2xl border border-plum/20 bg-surface/90 p-3.5 shadow-xs transition-transform hover:-translate-y-0.5 hover:border-plum"
              >
                <p className="font-display text-lg font-semibold text-plum">
                  Western &amp; Casual
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Tops, co-ords &amp; dresses
                </p>
              </Link>
              <Link
                href="/categories/bottom-wear"
                className="rounded-2xl border border-teal/20 bg-surface/90 p-3.5 shadow-xs transition-transform hover:-translate-y-0.5 hover:border-teal"
              >
                <p className="font-display text-lg font-semibold text-teal">
                  Bottom Wear
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Palazzos, pants &amp; jeans
                </p>
              </Link>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <div className="relative mx-auto max-w-md rounded-3xl border border-border bg-surface p-2 shadow-[0_20px_50px_-24px_rgba(91,33,103,0.28)] lg:max-w-none">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-stone lg:aspect-[5/5.2] lg:max-h-[530px]">
                <SafeImage
                  src={settings.hero_image_url || "/images/hero-editorial.svg"}
                  fallbackSrc="/images/hero-editorial.svg"
                  alt="IZZA Womenswear Showcase"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
                {/* Caption strip with locked Shop Now pill button */}
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-white/70 bg-surface/95 px-4 py-3 shadow-md sm:inset-x-4 sm:bottom-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                      New Arrivals
                    </p>
                    <p className="truncate font-display text-lg font-semibold text-ink">
                      {settings.tagline}
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    className="izza-btn-teal inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-full px-5 text-[11px] font-semibold uppercase tracking-[0.14em]"
                  >
                    Shop Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Silhouette — 4 Showcase Collection Cards */}
      <section
        aria-labelledby="showcase-heading"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
      >
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <h2
            id="showcase-heading"
            className="font-display text-3xl font-semibold text-ink sm:text-4xl"
          >
            Shop by Silhouette
          </h2>
          <Link
            href="/shop"
            className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-accent hover:bg-tint-rose hover:text-accent"
          >
            View All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {showcaseCards.slice(0, 4).map((card, idx) => {
            const cardThemes = [
              {
                surface: "border-accent/20 bg-tint-rose",
                cta: "izza-btn-primary",
              },
              {
                surface: "border-plum/20 bg-tint-plum",
                cta: "izza-btn-plum",
              },
              {
                surface: "border-teal/20 bg-tint-teal",
                cta: "izza-btn-teal",
              },
              {
                surface: "border-gold/25 bg-tint-gold",
                cta: "izza-btn-primary",
              },
            ];
            const theme = cardThemes[idx % cardThemes.length];

            return (
              <article
                key={card.id}
                className={`group flex flex-col overflow-hidden rounded-3xl border p-2.5 shadow-xs transition-transform hover:-translate-y-1 ${theme.surface}`}
              >
                <Link
                  href={card.href}
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-surface"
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

                <div className="flex flex-1 flex-col justify-between px-2 pb-2 pt-3.5 sm:px-2.5 sm:pt-4">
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
                    className={`mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.14em] ${theme.cta}`}
                  >
                    Shop Now
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Store Service Highlights */}
      <section
        aria-label="Store promises"
        className="border-y border-border bg-gradient-to-r from-tint-rose via-tint-plum to-tint-teal"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-accent/15 bg-surface/90 p-4 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
              No Return &middot; No Refund
            </p>
            <p className="mt-1 text-xs text-muted">
              No return option available. Quality checked at Salem before dispatch.
            </p>
          </div>
          <div className="rounded-2xl border border-plum/15 bg-surface/90 p-4 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-plum">
              WhatsApp &amp; Tracking ID
            </p>
            <p className="mt-1 text-xs text-muted">
              Product details &amp; Tracking ID sent to your WhatsApp.{" "}
              <Link href="/track" className="font-semibold text-plum underline underline-offset-2">
                Track Order
              </Link>
            </p>
          </div>
          <div className="rounded-2xl border border-teal/15 bg-surface/90 p-4 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-teal">
              GST-Inclusive Pricing
            </p>
            <p className="mt-1 text-xs text-muted">
              All prices include GST with secure Razorpay UPI &amp; card payment.
            </p>
          </div>
        </div>
      </section>

      {/* Setup Notice if Supabase env isn't added yet */}
      {!featuredCatalog.configured && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-accent/30 bg-tint-rose p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-ink">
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
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="font-display text-3xl font-semibold text-accent sm:text-4xl">
                Trending Styles
              </h2>
              <Link
                href="/shop?sort=recommended"
                className="rounded-full border border-accent/25 bg-tint-rose px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent transition-colors hover:bg-accent hover:text-white"
              >
                Shop All
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-5">
              {featuredCatalog.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Customer Favorites (Admin curated via is_bestseller) */}
      {bestsellerCatalog.products.length > 0 && (
        <section className="border-t border-border bg-gradient-to-b from-tint-plum/55 via-canvas to-tint-rose/35">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="font-display text-3xl font-semibold text-teal sm:text-4xl">
                Customer Favorites
              </h2>
              <Link
                href="/shop?sort=bestselling"
                className="rounded-full border border-teal/25 bg-tint-teal px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-teal transition-colors hover:bg-teal hover:text-white"
              >
                View Collection
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-5">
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
        className="izza-store-band border-t border-border text-white"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-14">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
              Visit Our Store
            </h2>
            <p className="text-sm leading-relaxed text-white/80">
              Step into our Salem boutique for in-person fittings, fresh kurti drops, and unstitched salwar fabric assistance.
            </p>
            <div className="space-y-2.5 border-t border-white/15 pt-4 text-sm">
              <p className="flex items-start gap-2.5 text-white/90">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                <span>{settings.store_address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                <a
                  href={`tel:${settings.support_phone.replace(/\s+/g, "")}`}
                  className="font-medium text-white underline decoration-teal-300/60 underline-offset-4 hover:text-teal-200"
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
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-6 text-xs font-semibold uppercase tracking-[0.13em] text-ink shadow-md transition-colors hover:bg-tint-rose"
              >
                <InstagramIcon className="h-4 w-4 text-accent" />
                <span>Follow on Instagram</span>
              </a>
              <Link
                href="/size-guide"
                className="inline-flex min-h-[46px] items-center rounded-full border border-white/35 bg-white/10 px-6 text-xs font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-white/20"
              >
                Size Guide
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-1.5 shadow-xl">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15629.112084325516!2d78.10605943789082!3d11.674698125464793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3babf06f855c392f%3A0xbae06745186917ab!2sIZZA%20Womens%20Wear!5e0!3m2!1sen!2sin!4v1798269726172!5m2!1sen!2sin"
                width="600"
                height="450"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="IZZA Womens Wear Salem Store Google Map"
                className="h-[260px] w-full rounded-2xl sm:h-[320px] lg:h-[340px]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
