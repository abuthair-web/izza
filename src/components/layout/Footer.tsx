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
    <footer className="border-t border-border bg-stone text-ink">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Boutique Info */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <Image
                src="/images/izza-logo.png"
                alt="IZZA — Love Yourself, Everyday."
                width={136}
                height={104}
                className="h-12 w-auto object-contain"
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
                  className="font-medium text-ink underline decoration-border underline-offset-4 hover:text-accent"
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
                  className="font-medium text-ink underline decoration-border underline-offset-4 hover:text-accent"
                >
                  @izzasalemwomenswear
                </a>
              </p>
            </div>
          </div>

          {/* Shop Collections */}
          <nav aria-label="Footer shop categories" className="lg:col-span-3">
            <h3 className="font-display text-xl font-semibold text-ink">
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
            <h3 className="font-display text-xl font-semibold text-ink">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/size-guide" className="text-muted transition-colors hover:text-accent">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="text-muted transition-colors hover:text-accent"
                >
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted transition-colors hover:text-accent">
                  Visit &amp; Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted transition-colors hover:text-accent">
                  About IZZA
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-muted transition-colors hover:text-accent"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted transition-colors hover:text-accent">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-muted transition-colors hover:text-ink">
                  Admin Login
                </Link>
              </li>
            </ul>
          </nav>

          {/* Store Visit & Shopping Info */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xl font-semibold text-ink">
              Salem Store
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Open daily at Junction Main Road near Sona College for in-person fittings, custom unstitched suits, and wardrobe styling.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/#visit-salem"
                className="inline-flex min-h-[40px] items-center border border-ink px-4 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-white"
              >
                View Store Map
              </Link>
              <Link
                href="/shop"
                className="inline-flex min-h-[40px] items-center bg-ink px-4 text-xs font-medium text-white transition-colors hover:bg-accent"
              >
                Browse Store
              </Link>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-muted">
              Pan-India shipping. {settings.return_window_days}-day size exchange policy.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {year} {settings.store_name}, Salem. Prices are inclusive of GST.
          </p>
          <p>Online payments processed securely via Razorpay.</p>
        </div>
      </div>
    </footer>
  );
}
