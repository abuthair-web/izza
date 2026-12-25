import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { ProductCard } from "@/components/products/ProductCard";
import { SafeImage } from "@/components/ui/SafeImage";
import { DEFAULT_STORE_SETTINGS, getCatalogProducts, getStoreSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const SILHOUETTE_QUICK_LINKS = [
  { label: "Side-Cut Kurtis", href: "/categories/kurtis-suits?sub=Side-Cut%20Kurti" },
  { label: "Umbrella-Cut Kurtis", href: "/categories/kurtis-suits?sub=Umbrella-Cut%20Kurti" },
  { label: "2pc & 3pc Kurti Sets", href: "/categories/kurtis-suits?sub=3-Piece%20Kurti%20Set" },
  { label: "Chudidhar Materials", href: "/categories/kurtis-suits?sub=Unstitched%20Chudidhar%20Material" },
  { label: "Western Tops", href: "/categories/western-casual-wear?sub=Western%20Top" },
  { label: "Co-ord Sets", href: "/categories/western-casual-wear?sub=Co-ord%20Set" },
  { label: "Maxi Dresses", href: "/categories/western-casual-wear?sub=Maxi%20Dress" },
  { label: "Palazzo Pants", href: "/categories/bottom-wear?sub=Palazzo%20Pant" },
  { label: "Patiyala & Straight", href: "/categories/bottom-wear" },
  { label: "Leggings, Jeggings & Jeans", href: "/categories/bottom-wear?sub=Jeans" },
];

export default async function HomePage() {
  const [settings, featuredCatalog, bestsellerCatalog] = await Promise.all([
    getStoreSettings(),
    getCatalogProducts({ featuredOnly: true, limit: 4 }),
    getCatalogProducts({ bestsellerOnly: true, limit: 4 }),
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

      {/* 1. Hero Showcase: Admin-Editable Photo + Locked "Shop Now" Button */}
      <section className="izza-hero-atmosphere relative overflow-hidden border-b border-border/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-9">
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent shadow-xs">
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                <span>{settings.hero_eyebrow}</span>
              </p>
              <span className="inline-flex items-center rounded-full border border-teal/25 bg-tint-teal/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal">
                GST-Inclusive • Pan-India Shipping
              </span>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              {settings.hero_title}
            </h1>
            <div className="izza-gradient-bar h-[3px] w-24 rounded-full" aria-hidden="true" />
            <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              {settings.hero_subtitle}
            </p>

            {/* Locked Shop Now button */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/shop"
                className="izza-cta-gradient inline-flex min-h-[48px] items-center gap-2.5 rounded-full px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#visit-salem"
                className="inline-flex min-h-[48px] items-center rounded-full border border-plum/25 bg-white/95 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-plum shadow-xs transition hover:border-plum hover:bg-tint-plum"
              >
                Salem Boutique
              </a>
            </div>

            {/* Department Highlights filling the left editorial fold */}
            <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3">
              <Link
                href="/categories/kurtis-suits"
                className="group rounded-2xl border border-accent/20 bg-white/90 p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-accent hover:bg-tint-rose/70"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                  Kurtis &amp; Suits
                </p>
                <p className="mt-1 text-xs leading-snug text-muted">
                  Side-cut, umbrella, 2pc &amp; 3pc sets, chudidhar materials
                </p>
              </Link>
              <Link
                href="/categories/western-casual-wear"
                className="group rounded-2xl border border-plum/20 bg-white/90 p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-plum hover:bg-tint-plum/75"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-plum">
                  Western &amp; Casual
                </p>
                <p className="mt-1 text-xs leading-snug text-muted">
                  Western tops, co-ord sets &amp; flowing maxi dresses
                </p>
              </Link>
              <Link
                href="/categories/bottom-wear"
                className="group rounded-2xl border border-teal/20 bg-white/90 p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-teal hover:bg-tint-teal/80"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal">
                  Bottom Wear
                </p>
                <p className="mt-1 text-xs leading-snug text-muted">
                  Palazzo, patiyala, straight pants, leggings &amp; jeans
                </p>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-2xl border border-border/80 bg-white/80 px-4 py-2.5 text-xs text-muted backdrop-blur-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Junction Main Rd, Near Sona College, Salem
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <Phone className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                {settings.support_phone}
              </span>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-3xl bg-white p-2.5 shadow-[0_24px_60px_-22px_rgba(92,34,104,0.3)] ring-1 ring-plum/10 lg:max-w-none">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-stone lg:aspect-[10/11] lg:max-h-[540px]">
                <SafeImage
                  src={settings.hero_image_url || "/images/hero-editorial.svg"}
                  fallbackSrc="/images/hero-editorial.svg"
                  alt="IZZA Womenswear Showcase"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full border border-white/60 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-plum shadow-xs backdrop-blur-md">
                  Salem Studio Edit
                </span>
                {/* Subtle floating Shop Now anchor over mobile/desktop hero photo */}
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/92 px-4 py-3 shadow-lg backdrop-blur-md sm:inset-x-4 sm:bottom-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">
                      Love Yourself, Everyday.
                    </p>
                    <p className="text-xs font-semibold text-ink sm:text-sm">
                      New Season Arrivals
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    className="izza-cta-teal inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full px-4.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Scroll Down: 4 Showcase Collection Cards (Admin-editable image + locked Shop Now button) */}
      <section
        aria-labelledby="showcase-heading"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-11"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-tint-plum px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-plum">
              Curated Departments
            </p>
            <h2
              id="showcase-heading"
              className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl"
            >
              Shop by Silhouette
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink shadow-xs transition hover:border-accent hover:text-accent"
          >
            <span>View All Pieces</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {showcaseCards.slice(0, 4).map((card, idx) => {
            const cardThemes = [
              {
                surface: "border-accent/20 bg-tint-rose/70",
                badge: "bg-white/95 text-accent",
                badgeLabel: "01 • Signature Edit",
                cta: "izza-cta-gradient text-white",
              },
              {
                surface: "border-plum/20 bg-tint-plum/75",
                badge: "bg-white/95 text-plum",
                badgeLabel: "02 • Effortless Chic",
                cta: "bg-plum text-white hover:bg-accent shadow-md",
              },
              {
                surface: "border-teal/20 bg-tint-teal/85",
                badge: "bg-white/95 text-teal",
                badgeLabel: "03 • Tailored Fit",
                cta: "izza-cta-teal text-white",
              },
              {
                surface: "border-coral/20 bg-tint-coral/80",
                badge: "bg-white/95 text-coral",
                badgeLabel: "04 • Festive Loom",
                cta: "bg-gradient-to-r from-[#d94f38] to-[#b7791f] text-white hover:brightness-105 shadow-md",
              },
            ];
            const theme = cardThemes[idx % cardThemes.length];

            return (
              <article
                key={card.id}
                className={`izza-card-glow group relative flex flex-col overflow-hidden rounded-2xl border ${theme.surface}`}
              >
                <Link
                  href={card.href}
                  className="relative m-2.5 mb-0 aspect-[3/4] overflow-hidden rounded-xl bg-white"
                >
                  <SafeImage
                    src={card.image_url || "/images/products/kurti-sidecut-berry.svg"}
                    fallbackSrc="/images/products/kurti-sidecut-berry.svg"
                    alt={card.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <span
                    className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] shadow-xs ${theme.badge}`}
                  >
                    {theme.badgeLabel}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5">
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
                    className={`mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${theme.cta}`}
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Silhouette Quick Filter Strip */}
        <div className="mt-8 flex items-center gap-2.5 overflow-x-auto pb-2">
          {SILHOUETTE_QUICK_LINKS.map((item, idx) => {
            const pillStyles = [
              "border-accent/20 hover:border-accent hover:bg-tint-rose hover:text-accent",
              "border-plum/20 hover:border-plum hover:bg-tint-plum hover:text-plum",
              "border-teal/20 hover:border-teal hover:bg-tint-teal hover:text-teal",
              "border-coral/20 hover:border-coral hover:bg-tint-coral hover:text-coral",
              "border-gold/25 hover:border-gold hover:bg-tint-gold hover:text-gold",
            ][idx % 5];
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full border bg-white px-4 text-xs font-semibold text-ink shadow-xs transition ${pillStyles}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Trust Strip */}
      <section
        aria-label="Store promises"
        className="border-y border-border/80 bg-gradient-to-r from-tint-rose via-tint-plum/60 to-tint-teal"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border/70 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5 py-5 sm:px-6 sm:first:pl-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-teal shadow-xs ring-1 ring-teal/20">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink">
                Razorpay Secured
              </p>
              <p className="text-xs text-muted">
                Instant UPI, Cards &amp; Netbanking checkout
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 py-5 sm:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-accent shadow-xs ring-1 ring-accent/20">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink">
                {settings.return_window_days}-Day Easy Exchanges
              </p>
              <p className="text-xs text-muted">
                Hassle-free size exchange &amp; support
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 py-5 sm:px-6 sm:last:pr-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-gold shadow-xs ring-1 ring-gold/25">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink">
                GST-Inclusive Pricing
              </p>
              <p className="text-xs text-muted">
                Every displayed price includes GST
              </p>
            </div>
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
              <code className="text-ink">supabase/setup_all.sql</code> to populate all 9 sample Kurtis, Western Wear, and Bottom Wear products.
            </p>
          </div>
        </section>
      )}

      {/* 3. Signature Featured Products */}
      {featuredCatalog.products.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-tint-rose px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                  Featured Edit
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                  Trending Styles
                </h2>
              </div>
              <Link
                href="/shop?sort=featured"
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-tint-rose/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent transition hover:bg-accent hover:text-white"
              >
                <span>Shop All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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

      {/* 4. Client Favorites */}
      {bestsellerCatalog.products.length > 0 && (
        <section className="border-t border-border bg-gradient-to-b from-tint-plum/50 via-tint-rose/35 to-canvas">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-tint-teal px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
                  Most Loved
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
                  Customer Favorites
                </h2>
              </div>
              <Link
                href="/shop?sort=newest"
                className="inline-flex items-center gap-1.5 rounded-full border border-teal/25 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-teal shadow-xs transition hover:bg-teal hover:text-white"
              >
                <span>View Collection</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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

      {/* 5. Salem Flagship Boutique & Instagram Strip */}
      <section
        id="visit-salem"
        className="izza-boutique-gradient border-t border-border text-white"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="space-y-4 lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-200">
              Flagship Boutique • Salem
            </p>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              Visit IZZA Womenswear in Salem, or shop online 24/7.
            </h2>
            <div className="space-y-2.5 text-sm text-white/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                <span>{settings.store_address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                <a
                  href={`tel:${settings.support_phone.replace(/\s+/g, "")}`}
                  className="font-semibold text-white underline decoration-teal-300/60 underline-offset-4 hover:text-teal-200"
                >
                  {settings.support_phone}
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <a
              href={settings.instagram_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink shadow-lg transition hover:bg-tint-rose"
            >
              <InstagramIcon className="h-4 w-4 text-accent" />
              <span>Follow @izzasalemwomenswear</span>
            </a>
            <Link
              href="/size-guide"
              className="inline-flex min-h-[48px] items-center rounded-full border border-white/35 bg-white/10 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-xs transition hover:border-white hover:bg-white/20"
            >
              Size Guide
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
