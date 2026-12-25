import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { BackButton } from "@/components/layout/BackButton";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Visit & Contact Us",
  description:
    "Visit IZZA Womenswear at Shuttari Complex, Junction Main Rd, Near Sona College, Salem, Tamil Nadu 636005 or call 08220847455.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ newsletter?: string }>;
}) {
  const [{ newsletter }, settings] = await Promise.all([
    searchParams,
    getStoreSettings(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-5">
        <BackButton fallbackHref="/" label="Back" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        Salem Flagship &amp; Client Care
      </p>
      <h1 className="mt-1 font-display text-4xl font-medium text-ink">
        Visit &amp; Contact IZZA
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Need help choosing a kurti size, checking unstitched suit fabric measurements, or tracking your online order? Visit our Salem boutique or reach our team directly.
      </p>

      {newsletter && (
        <div
          role="status"
          className="mt-6 border border-success/40 bg-success/5 px-4 py-3 text-sm text-success"
        >
          Thank you — we&apos;ve registered <span className="font-semibold">{newsletter}</span> for new collection previews.
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="border border-border bg-surface p-6">
          <div className="flex items-center gap-2.5 text-ink">
            <MapPin className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-2xl">Boutique Address</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink">
            {settings.store_address}
          </p>
          <a
            href="https://maps.google.com/?q=Shuttari+Complex+Junction+Main+Rd+Near+Sona+College+Salem+Tamil+Nadu+636005"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-accent underline underline-offset-4"
          >
            Open in Google Maps
          </a>
        </div>

        <div className="border border-border bg-surface p-6 space-y-4">
          <div>
            <div className="flex items-center gap-2.5 text-ink">
              <Phone className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="font-display text-2xl">Phone &amp; WhatsApp Care</h2>
            </div>
            <a
              href={`tel:${settings.support_phone.replace(/\s+/g, "")}`}
              className="mt-2 inline-block text-base font-semibold text-ink underline underline-offset-4"
            >
              {settings.support_phone}
            </a>
          </div>

          <div className="border-t border-border pt-4 flex flex-wrap gap-6 text-xs">
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <InstagramIcon className="h-4 w-4 text-accent" />
                <span>Instagram</span>
              </p>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-muted underline"
              >
                @izzasalemwomenswear
              </a>
            </div>
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Email</span>
              </p>
              <a
                href={`mailto:${settings.support_email}`}
                className="mt-1 inline-block text-muted underline"
              >
                {settings.support_email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
