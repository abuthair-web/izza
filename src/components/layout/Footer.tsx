import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { getActiveCategories, getStoreSettings } from "@/lib/catalog";

export async function Footer() {
  const [categories, settings] = await Promise.all([
    getActiveCategories(),
    getStoreSettings(),
  ]);

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-gradient-to-b from-tint-rose/65 via-tint-plum/45 to-tint-teal/55 text-ink">
      <div className="izza-brand-line h-[3px] w-full opacity-80" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Store Location */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center rounded-2xl bg-surface px-3.5 py-2 shadow-xs border border-border"
            >
              <Image
                src="/images/izza-logo.png"
                alt="IZZA — Love Yourself, Everyday."
                width={136}
                height={104}
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Women&apos;s kurtis, suit sets, western wear, dresses, and everyday bottoms from our boutique in Salem.
            </p>
            <div className="mt-5 space-y-2.5 text-xs text-muted">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="text-ink/85">{settings.store_address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <a
                  href={`tel:${settings.support_phone.replace(/\s+/g, "")}`}
                  className="font-semibold text-ink underline decoration-teal/50 underline-offset-4 hover:text-teal"
                >
                  {settings.support_phone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <InstagramIcon className="h-4 w-4 shrink-0 text-accent" />
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-ink underline decoration-accent/50 underline-offset-4 hover:text-accent"
                >
                  @izzasalemwomenswear
                </a>
              </p>
            </div>
          </div>

          {/* Shop Collections */}
          <nav aria-label="Footer shop categories" className="lg:col-span-3">
            <h3 className="font-display text-2xl font-semibold text-plum">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="text-muted transition-colors hover:text-accent">
                  Shop Women&apos;s Clothing
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-muted transition-colors hover:text-accent"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/categories/kurtis-suits?sub=Unstitched%20Chudidhar%20Material"
                  className="text-muted transition-colors hover:text-accent"
                >
                  Chudidhar Materials
                </Link>
              </li>
            </ul>
          </nav>

          {/* Client Care & Policies */}
          <nav aria-label="Footer customer care" className="lg:col-span-2">
            <h3 className="font-display text-2xl font-semibold text-teal">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/track" className="font-medium text-ink transition-colors hover:text-teal">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="text-muted transition-colors hover:text-teal">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="text-muted transition-colors hover:text-teal"
                >
                  Shipping &amp; No-Return Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted transition-colors hover:text-teal">
                  Visit &amp; Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted transition-colors hover:text-teal">
                  About IZZA
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-muted transition-colors hover:text-teal"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted transition-colors hover:text-teal">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-muted transition-colors hover:text-plum">
                  Admin Login
                </Link>
              </li>
            </ul>
          </nav>

          {/* Salem Store Box */}
          <div className="lg:col-span-3">
            <div className="rounded-3xl border border-border bg-surface/90 p-5 shadow-xs">
              <h3 className="font-display text-2xl font-semibold text-accent">
                Salem Store
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Visit us near Sona College on Junction Main Road for personal styling, unstitched suit sets, and instant fittings.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/#visit-salem"
                  className="inline-flex min-h-[40px] items-center rounded-full border border-teal/35 bg-tint-teal px-4 text-xs font-semibold text-teal transition-colors hover:bg-teal hover:text-white"
                >
                  Store Map
                </Link>
                <Link
                  href="/shop"
                  className="izza-btn-primary inline-flex min-h-[40px] items-center rounded-full px-4 text-xs font-semibold"
                >
                  Browse Store
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {year} {settings.store_name}, Salem. Prices include GST.
          </p>
          <p>Online payments processed securely via Razorpay.</p>
        </div>
      </div>
    </footer>
  );
}
