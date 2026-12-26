"use client";

import Image from "next/image";
import { useState } from "react";
import { CheckCircle2, Lock, Upload } from "lucide-react";
import type { Category, ShowcaseCard, StoreSettings } from "@/types/commerce";
import type { AdminHomepageProductOption } from "@/app/admin/settings/page";
import { formatINR } from "@/lib/pricing";

export function AdminSettingsClient({
  initialSettings,
  products = [],
  categories = [],
}: {
  initialSettings: StoreSettings;
  products?: AdminHomepageProductOption[];
  categories?: Category[];
}) {
  const [storeName, setStoreName] = useState(initialSettings.store_name);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [supportEmail, setSupportEmail] = useState(initialSettings.support_email);
  const [supportPhone, setSupportPhone] = useState(initialSettings.support_phone);
  const [storeAddress, setStoreAddress] = useState(initialSettings.store_address);
  const [instagramUrl, setInstagramUrl] = useState(initialSettings.instagram_url);
  const [gstin, setGstin] = useState(initialSettings.gstin ?? "");
  const [flatShippingRupees, setFlatShippingRupees] = useState(
    String(Math.round(initialSettings.flat_shipping_paise / 100))
  );
  const [freeThresholdRupees, setFreeThresholdRupees] = useState(
    String(Math.round(initialSettings.free_shipping_threshold_paise / 100))
  );
  const [returnDays, setReturnDays] = useState(
    String(initialSettings.return_window_days)
  );
  const [announcement, setAnnouncement] = useState(
    initialSettings.announcement_text
  );
  const [razorpayEnabled, setRazorpayEnabled] = useState(
    initialSettings.razorpay_enabled
  );

  const [heroImageUrl, setHeroImageUrl] = useState(initialSettings.hero_image_url);
  const [heroEyebrow, setHeroEyebrow] = useState(initialSettings.hero_eyebrow);
  const [heroTitle, setHeroTitle] = useState(initialSettings.hero_title);
  const [heroSubtitle, setHeroSubtitle] = useState(initialSettings.hero_subtitle);
  const [showcaseCards, setShowcaseCards] = useState<ShowcaseCard[]>(
    initialSettings.showcase_cards
  );
  const [trendingIds, setTrendingIds] = useState<string[]>(() =>
    products.filter((p) => p.is_featured).map((p) => p.id)
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    products.filter((p) => p.is_bestseller).map((p) => p.id)
  );
  const [curationSearch, setCurationSearch] = useState("");

  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [uploadedFlags, setUploadedFlags] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploadMediaFile = async (
    file: File,
    folder: "hero" | "showcase",
    targetKey: string,
    onUrl: (url: string) => void
  ) => {
    setUploadingTarget(targetKey);
    setError(null);
    setStatus(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else if (data.url) {
        onUrl(data.url);
        setUploadedFlags((prev) => ({ ...prev, [targetKey]: true }));
      }
    } catch {
      setError("Network error uploading photo to Supabase bucket.");
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    setError(null);
    try {
      const [settingsRes, curationRes] = await Promise.all([
        fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            store_name: storeName.trim(),
            tagline: tagline.trim(),
            support_email: supportEmail.trim(),
            support_phone: supportPhone.trim(),
            store_address: storeAddress.trim(),
            instagram_url: instagramUrl.trim(),
            gstin: gstin.trim() || null,
            flat_shipping_paise: Math.max(
              0,
              Math.round(Number(flatShippingRupees || 0) * 100)
            ),
            free_shipping_threshold_paise: Math.max(
              0,
              Math.round(Number(freeThresholdRupees || 0) * 100)
            ),
            return_window_days: Number.parseInt(returnDays, 10) || 7,
            announcement_text: announcement.trim(),
            razorpay_enabled: razorpayEnabled,
            hero_image_url: heroImageUrl.trim(),
            hero_eyebrow: heroEyebrow.trim(),
            hero_title: heroTitle.trim(),
            hero_subtitle: heroSubtitle.trim(),
            showcase_cards: showcaseCards,
          }),
        }),
        fetch("/api/admin/homepage-curations", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trendingProductIds: trendingIds,
            favoriteProductIds: favoriteIds,
          }),
        }),
      ]);

      const data = await settingsRes.json();
      const curData = await curationRes.json().catch(() => ({}));
      if (!settingsRes.ok) {
        setError(data.error || "Unable to update settings.");
      } else if (!curationRes.ok) {
        setError(curData.error || "Store settings saved, but homepage product selection failed.");
      } else {
        setStatus("Saved & published! Homepage Silhouette Cards, Trending Styles, Customer Favorites & Settings are live.");
        setUploadedFlags({});
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="border-b border-border pb-4">
        <h1 className="font-display text-3xl font-medium text-ink">
          Homepage Visuals, Store Info &amp; Shipping
        </h1>
        <p className="mt-1 text-xs text-muted">
          Upload photos directly into your Supabase Storage bucket (<code className="text-ink">izza-media</code>). Every &ldquo;Shop Now&rdquo; button stays locked.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8 text-sm">
        {/* 1. Hero Banner Image Control */}
        <section className="border border-border bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="font-display text-2xl font-medium text-ink">
              Homepage Hero Banner
            </h2>
            <span className="inline-flex items-center gap-1.5 bg-stone px-3 py-1 text-[11px] font-medium text-ink">
              <Lock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              &ldquo;Shop Now&rdquo; CTA locked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 items-start">
            <div className="space-y-2 sm:col-span-4">
              <div className="relative aspect-[4/5] w-full max-w-[220px] overflow-hidden border border-border bg-stone">
                <Image
                  src={heroImageUrl || "/images/hero-editorial.svg"}
                  alt="Hero preview"
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              <label className="inline-flex min-h-[42px] w-full max-w-[220px] cursor-pointer items-center justify-center gap-2 bg-ink px-4 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-accent">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {uploadingTarget === "hero" ? "Uploading..." : "Upload Hero Photo"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadMediaFile(f, "hero", "hero", setHeroImageUrl);
                  }}
                  className="sr-only"
                />
              </label>
              {uploadedFlags.hero && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Uploaded to Supabase bucket</span>
                </p>
              )}
            </div>

            <div className="space-y-3 sm:col-span-8">
              <div>
                <label className="block text-xs font-semibold text-ink">
                  Hero Eyebrow
                </label>
                <input
                  value={heroEyebrow}
                  onChange={(e) => setHeroEyebrow(e.target.value)}
                  className="mt-1 h-10 w-full border border-border bg-canvas px-3 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Hero Headline
                </label>
                <input
                  required
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="mt-1 h-10 w-full border border-border bg-canvas px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Hero Subtitle
                </label>
                <textarea
                  rows={3}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className="mt-1 w-full border border-border bg-canvas p-2.5 text-xs"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Shop by Silhouette — Four Showcase Collection Cards */}
        <section className="border border-border bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="font-display text-2xl font-medium text-ink">
              Shop by Silhouette (4 Homepage Cards)
            </h2>
            <span className="inline-flex items-center gap-1.5 bg-stone px-3 py-1 text-[11px] font-medium text-ink">
              <Lock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              4 &times; &ldquo;Shop Now&rdquo; buttons locked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {showcaseCards.map((card, idx) => (
              <div
                key={card.id}
                className="border border-border bg-canvas p-4 space-y-3"
              >
                <div className="flex items-start gap-4">
                  <div className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden border border-border bg-stone">
                    <Image
                      src={card.image_url || "/images/products/kurti-sidecut-berry.svg"}
                      alt={card.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                      Card {idx + 1}
                    </p>
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-ink bg-white px-3.5 text-xs font-semibold text-ink hover:bg-stone">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {uploadingTarget === card.id
                          ? "Uploading..."
                          : "Upload Photo"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadMediaFile(f, "showcase", card.id, (url) => {
                              setShowcaseCards((prev) =>
                                prev.map((c, i) =>
                                  i === idx ? { ...c, image_url: url } : c
                                )
                              );
                            });
                          }
                        }}
                        className="sr-only"
                      />
                    </label>
                    {uploadedFlags[card.id] && (
                      <p className="flex items-center gap-1 text-[11px] font-medium text-success">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>Uploaded to bucket</span>
                      </p>
                    )}
                    <p className="text-[11px] text-muted">
                      JPG, PNG, WebP (max 5 MB)
                    </p>
                  </div>
                </div>

                <input
                  placeholder="Card Title"
                  value={card.title}
                  onChange={(e) =>
                    setShowcaseCards((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, title: e.target.value } : c
                      )
                    )
                  }
                  className="h-10 w-full border border-border bg-white px-3 text-xs font-semibold"
                />
                <input
                  placeholder="Card Subtitle"
                  value={card.subtitle}
                  onChange={(e) =>
                    setShowcaseCards((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, subtitle: e.target.value } : c
                      )
                    )
                  }
                  className="h-10 w-full border border-border bg-white px-3 text-xs"
                />
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-ink">
                    Shop Now Destination (Category or Product)
                  </label>
                  <select
                    value={card.href}
                    onChange={(e) =>
                      setShowcaseCards((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, href: e.target.value } : c
                        )
                      )
                    }
                    className="h-10 w-full border border-border bg-white px-2.5 text-xs"
                  >
                    <option value={card.href}>Current: {card.href}</option>
                    <optgroup label="Categories">
                      {categories.map((cat) => (
                        <option key={cat.id} value={`/categories/${cat.slug}`}>
                          Category: {cat.name}
                        </option>
                      ))}
                      <option value="/categories/kurtis-suits?sub=Unstitched%20Chudidhar%20Material">
                        Unstitched Chudidhar Materials
                      </option>
                    </optgroup>
                    {products.length > 0 && (
                      <optgroup label="Specific Products">
                        {products.map((prod) => (
                          <option key={prod.id} value={`/products/${prod.slug}`}>
                            Product: {prod.title}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <input
                    placeholder="Or enter custom path (/products/... or /categories/...)"
                    value={card.href}
                    onChange={(e) =>
                      setShowcaseCards((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, href: e.target.value } : c
                        )
                      )
                    }
                    className="h-9 w-full border border-border bg-white px-2.5 font-mono text-[11px] text-muted"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2B. Trending Styles & Customer Favorites Product Pickers */}
        {products.length > 0 && (
          <section className="border border-border bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div>
                <h2 className="font-display text-2xl font-medium text-ink">
                  Trending Styles &amp; Customer Favorites
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Choose which products appear in the Trending Styles and Customer Favorites grids on your Home Page.
                </p>
              </div>
              <input
                type="search"
                value={curationSearch}
                onChange={(e) => setCurationSearch(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full max-w-xs border border-border bg-canvas px-3 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Trending Styles Column */}
              <div className="border border-border bg-canvas p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                    Trending Styles
                  </h3>
                  <span className="rounded-full bg-tint-rose px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                    {trendingIds.length} selected
                  </span>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {products
                    .filter((p) =>
                      p.title.toLowerCase().includes(curationSearch.toLowerCase())
                    )
                    .map((p) => {
                      const checked = trendingIds.includes(p.id);
                      return (
                        <label
                          key={`trend-${p.id}`}
                          className={`flex cursor-pointer items-center gap-3 border p-2 transition ${
                            checked
                              ? "border-accent bg-tint-rose/60"
                              : "border-border bg-white hover:border-accent/50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setTrendingIds((prev) =>
                                prev.includes(p.id)
                                  ? prev.filter((id) => id !== p.id)
                                  : [...prev, p.id]
                              )
                            }
                            className="h-4 w-4 accent-accent"
                          />
                          <div className="relative h-11 w-9 shrink-0 overflow-hidden bg-stone">
                            <Image
                              src={p.image_url}
                              alt={p.title}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-ink">
                              {p.title}
                            </p>
                            <p className="text-[11px] text-muted tabular-nums">
                              {formatINR(p.base_price_paise)}
                              {!p.is_active ? " • Hidden" : ""}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                </div>
              </div>

              {/* Customer Favorites Column */}
              <div className="border border-border bg-canvas p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-teal">
                    Customer Favorites
                  </h3>
                  <span className="rounded-full bg-tint-teal px-2.5 py-0.5 text-[11px] font-semibold text-teal">
                    {favoriteIds.length} selected
                  </span>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {products
                    .filter((p) =>
                      p.title.toLowerCase().includes(curationSearch.toLowerCase())
                    )
                    .map((p) => {
                      const checked = favoriteIds.includes(p.id);
                      return (
                        <label
                          key={`fav-${p.id}`}
                          className={`flex cursor-pointer items-center gap-3 border p-2 transition ${
                            checked
                              ? "border-teal bg-tint-teal/70"
                              : "border-border bg-white hover:border-teal/50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setFavoriteIds((prev) =>
                                prev.includes(p.id)
                                  ? prev.filter((id) => id !== p.id)
                                  : [...prev, p.id]
                              )
                            }
                            className="h-4 w-4 accent-teal"
                          />
                          <div className="relative h-11 w-9 shrink-0 overflow-hidden bg-stone">
                            <Image
                              src={p.image_url}
                              alt={p.title}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-ink">
                              {p.title}
                            </p>
                            <p className="text-[11px] text-muted tabular-nums">
                              {formatINR(p.base_price_paise)}
                              {!p.is_active ? " • Hidden" : ""}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Salem Boutique Contact, Instagram & Shipping */}
        <section className="border border-border bg-white p-6 space-y-4">
          <h2 className="border-b border-border pb-3 font-display text-2xl font-medium text-ink">
            Boutique Details &amp; Shipping Rules
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink">
                Brand Name
              </label>
              <input
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">
                GSTIN (Optional)
              </label>
              <input
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">
                Support Phone
              </label>
              <input
                required
                value={supportPhone}
                onChange={(e) => setSupportPhone(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">
                Support Email
              </label>
              <input
                type="email"
                required
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">
                Store Address
              </label>
              <input
                required
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">
                Instagram URL
              </label>
              <input
                required
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">
                Flat Shipping Fee (₹) — 0 for Free
              </label>
              <input
                type="number"
                min={0}
                value={flatShippingRupees}
                onChange={(e) => setFlatShippingRupees(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">
                Free Shipping Above (₹) — 0 for Always Free
              </label>
              <input
                type="number"
                min={0}
                value={freeThresholdRupees}
                onChange={(e) => setFreeThresholdRupees(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">
                Return / Exchange Window (Days)
              </label>
              <input
                type="number"
                min={0}
                max={90}
                value={returnDays}
                onChange={(e) => setReturnDays(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink">
                Tagline
              </label>
              <input
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 h-11 w-full border border-border bg-canvas px-3"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Top Announcement Bar
            </label>
            <input
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="mt-1 h-11 w-full border border-border bg-canvas px-3"
            />
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={razorpayEnabled}
              onChange={(e) => setRazorpayEnabled(e.target.checked)}
              className="h-4 w-4 accent-ink"
            />
            <span>Enable Razorpay Online Checkout</span>
          </label>
        </section>

        {error && <p className="text-xs font-medium text-danger">{error}</p>}
        {status && <p className="text-xs font-medium text-success">{status}</p>}

        <button
          type="submit"
          disabled={saving}
          className="min-h-[48px] bg-ink px-8 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-accent disabled:opacity-45"
        >
          {saving ? "Publishing..." : "Save & Publish Store Settings"}
        </button>
      </form>
    </div>
  );
}
