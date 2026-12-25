import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, ShieldCheck } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { getActiveCategories, getStoreSettings } from "@/lib/catalog";

export async function Footer() {
  const [categories, settings] = await Promise.all([
    getActiveCategories(),
    getStoreSettings(),
  ]);

  const year = new Date().getFullYear();

  return (
    <footer className="izza-boutique-gradient relative overflow-hidden text-white">
      <div className="izza-gradient-bar h-[4px] w-full" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Flagship Address */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center rounded-2xl bg-white px-4 py-2.5 shadow-lg transition hover:scale-[1.02]"
            >
              <Image
                src="/images/izza-logo.png"
                alt="IZZA — Love Yourself, Everyday."
                width={140}
                height={108}
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
              Kurtis &amp; Suits, Western &amp; Casual Wear, and Bottom Wear curated for comfort and everyday confidence.
            </p>
            <div className="mt-5 space-y-3 text-xs text-white/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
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
              <p className="flex items-center gap-2.5">
                <InstagramIcon className="h-4 w-4 shrink-0 text-amber-300" />
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-white underline decoration-amber-300/60 underline-offset-4 hover:text-amber-200"
                >
                  @izzasalemwomenswear
                </a>
              </p>
            </div>
          </div>

          {/* Dynamic categories column */}
          <nav aria-label="Footer shop categories">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-200">
              Shop Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="text-white/75 transition hover:text-white">
                  All Womenswear
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-white/75 transition hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/categories/kurtis-suits?sub=Unstitched%20Chudidhar%20Material"
                  className="text-white/75 transition hover:text-white"
                >
                  Chudidhar Materials
                </Link>
              </li>
            </ul>
          </nav>

          {/* Customer service & policies */}
          <nav aria-label="Footer customer care">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-200">
              Client Care &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/size-guide" className="text-white/75 transition hover:text-white">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="text-white/75 transition hover:text-white"
                >
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white/75 transition hover:text-white">
                  Visit &amp; Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-white/75 transition hover:text-white">
                  About IZZA
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-white/75 transition hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-white/75 transition hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-white/75 transition hover:text-amber-200">
                  Admin Login
                </Link>
              </li>
            </ul>
          </nav>

          {/* Editorial dispatch & trust */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">
              New Arrivals &amp; Previews
            </h3>
            <p className="mt-4 text-sm text-white/75">
              Be the first to preview fresh kurtis, co-ord drops, and Salem studio exclusives.
            </p>
            <form
              action="/contact"
              method="get"
              className="mt-4 flex flex-col gap-2.5 sm:flex-row lg:flex-col"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for updates
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                name="newsletter"
                placeholder="you@example.com"
                className="h-11 w-full rounded-lg border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/50 focus:border-rose-300 focus:bg-white/15 focus:outline-none"
              />
              <button
                type="submit"
                className="izza-cta-gradient min-h-[44px] rounded-lg px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                Join List
              </button>
            </form>
            <p className="mt-3 text-[11px] text-white/70">
              Or follow us on{" "}
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-amber-200 underline underline-offset-4 hover:text-white"
              >
                Instagram
              </a>{" "}
              for daily looks.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {settings.store_name} — Salem, Tamil Nadu. Prices are inclusive of GST.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold text-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Razorpay Secured
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/85">UPI</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/85">Cards</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/85">Netbanking</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
