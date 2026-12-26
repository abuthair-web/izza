"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import type { ProductWithDetails, StoreSettings } from "@/types/commerce";
import { useCart } from "@/context/CartContext";
import { BackButton } from "@/components/layout/BackButton";
import { checkPincodeServiceability, type PincodeCheckResult } from "@/lib/pincode";
import { calculateDiscountPercent, formatINR } from "@/lib/pricing";
import {
  getColorOptions,
  getImagesForColor,
  getSizeOptionsForColor,
  getVariantPricePaise,
  resolveVariant,
} from "@/lib/variants";
import { SizeGuideModal } from "./SizeGuideModal";

interface ProductDetailClientProps {
  product: ProductWithDetails;
  settings: StoreSettings;
  initialVariantId?: string | null;
}

export function ProductDetailClient({
  product,
  settings,
  initialVariantId,
}: ProductDetailClientProps) {
  const { addItem, cart, openDrawer, isMutating } = useCart();

  const colors = useMemo(() => getColorOptions(product.variants), [product.variants]);

  const initialVariant = useMemo(() => {
    if (initialVariantId) {
      const matched = product.variants.find((v) => v.id === initialVariantId);
      if (matched) return matched;
    }
    return (
      product.variants.find((v) => v.is_active && v.stock_count > 0) ??
      product.variants[0] ??
      null
    );
  }, [product.variants, initialVariantId]);

  const [selectedColor, setSelectedColor] = useState<string>(
    initialVariant?.color_name ?? colors[0]?.color_name ?? ""
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    initialVariant?.size ?? ""
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "fabric" | "shipping">("details");
  const [openAccordion, setOpenAccordion] = useState<string | null>("details");
  const [justAdded, setJustAdded] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinValidationError, setPinValidationError] = useState<string | null>(null);
  const [pinResult, setPinResult] = useState<PincodeCheckResult | null>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!shareOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShareOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [shareOpen]);

  const sizeOptions = useMemo(
    () => getSizeOptionsForColor(product.variants, selectedColor),
    [product.variants, selectedColor]
  );

  const selectedVariant = useMemo(
    () => resolveVariant(product.variants, selectedColor, selectedSize),
    [product.variants, selectedColor, selectedSize]
  );

  const galleryImages = useMemo(
    () => getImagesForColor(product.images, selectedColor),
    [product.images, selectedColor]
  );

  const currentImage =
    galleryImages[activeImageIdx] ??
    galleryImages[0] ?? {
      id: "fallback",
      product_id: product.id,
      color_name: selectedColor,
      url: "/images/products/ivory-linen-dress.svg",
      alt_text: product.title,
      sort_order: 0,
    };

  const displayPricePaise = getVariantPricePaise(product, selectedVariant);
  const discountPct = calculateDiscountPercent(
    displayPricePaise,
    product.compare_at_price_paise
  );

  const inStock = Boolean(selectedVariant && selectedVariant.stock_count > 0);
  const lowStock = Boolean(
    selectedVariant &&
      selectedVariant.stock_count > 0 &&
      selectedVariant.stock_count <= selectedVariant.low_stock_threshold
  );

  const handleColorChange = (colorName: string) => {
    setSelectedColor(colorName);
    setActiveImageIdx(0);
    // Keep size if available in new color; otherwise pick first in-stock size in that color
    const nextSizes = getSizeOptionsForColor(product.variants, colorName);
    const sameSizeStillAvailable = nextSizes.find(
      (s) => s.size === selectedSize && s.in_stock
    );
    if (!sameSizeStillAvailable) {
      const firstInStock = nextSizes.find((s) => s.in_stock);
      setSelectedSize(firstInStock?.size ?? nextSizes[0]?.size ?? "");
    }
  };

  const handlePrevImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIdx((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIdx((prev) =>
      prev >= galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  const getProductShareUrl = () => {
    if (typeof window !== "undefined") return window.location.href;
    return `/products/${product.slug}`;
  };

  const handleCopyShareLink = async (instagramMode = false) => {
    const url = getProductShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
    if (instagramMode) {
      window.open(settings.instagram_url, "_blank", "noopener,noreferrer");
    }
  };

  const handleCheckPincode = () => {
    const res = checkPincodeServiceability(pinInput, settings);
    if (res.status === "invalid") {
      setPinValidationError(res.message);
      setPinResult(null);
      return;
    }
    setPinValidationError(null);
    setPinResult(res);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariant || !inStock) return;
    const ok = await addItem(selectedVariant.id, quantity);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 pb-8 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
      {/* Back & Breadcrumb */}
      <div className="mb-4 flex flex-wrap items-center gap-3 px-1 sm:mb-6 sm:px-0">
        <BackButton
          fallbackHref={
            product.category ? `/categories/${product.category.slug}` : "/shop"
          }
          label="Back"
        />
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            {product.category && (
              <>
                <li>
                  <Link
                    href={`/categories/${product.category.slug}`}
                    className="hover:text-ink"
                  >
                    {product.category.name}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
              </>
            )}
            <li aria-current="page" className="font-medium text-ink">
              {product.title}
            </li>
          </ol>
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
        {/* Left: Full-width adaptive mobile gallery + editorial desktop 4:5 gallery */}
        <div className="-mx-1 sm:mx-0 lg:col-span-7">
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            {galleryImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto px-1 pb-1 sm:w-20 sm:flex-col sm:px-0 sm:pb-0">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View photo ${idx + 1} of ${product.title}`}
                    className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-2xl border bg-stone transition-opacity sm:w-full ${
                      idx === activeImageIdx
                        ? "border-accent ring-2 ring-accent/35 opacity-100"
                        : "border-border opacity-65 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt_text || `${product.title} thumbnail ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div
              className="group relative flex w-full flex-1 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-stone/20 shadow-sm sm:rounded-3xl lg:aspect-[4/5] lg:bg-surface"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                const diff = touchStartX.current - endX;
                if (Math.abs(diff) > 40) {
                  if (diff > 0) handleNextImage();
                  else handlePrevImage();
                }
                touchStartX.current = null;
              }}
            >
              <Image
                src={currentImage.url}
                alt={currentImage.alt_text || `${product.title} in ${selectedColor}`}
                width={1200}
                height={1600}
                priority
                sizes="(max-width: 1024px) 98vw, 55vw"
                className="block h-auto max-h-[76svh] w-full object-contain lg:h-full lg:max-h-none lg:w-full"
              />
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous product image"
                    className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/80 bg-white/90 text-ink shadow-md backdrop-blur-xs transition-colors hover:border-accent hover:text-accent sm:left-3 sm:h-10 sm:w-10"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next product image"
                    className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/80 bg-white/90 text-ink shadow-md backdrop-blur-xs transition-colors hover:border-accent hover:text-accent sm:right-3 sm:h-10 sm:w-10"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  </button>
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-ink/75 px-3 py-1 text-[11px] font-medium text-white tabular-nums">
                    {activeImageIdx + 1} / {galleryImages.length}
                  </span>
                </>
              )}
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product photo"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-white/95 text-ink shadow-xs transition-colors hover:border-accent hover:text-accent sm:right-3.5 sm:top-3.5 sm:h-10 sm:w-10"
              >
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </button>
              {discountPct > 0 && (
                <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-white shadow-xs sm:left-3.5 sm:top-3.5">
                  {discountPct}% off
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Sticky Purchase Panel */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-7 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {product.category && (
                  <span className="font-semibold text-accent">
                    {product.category.name}
                  </span>
                )}
                {product.category && product.subcategory && (
                  <span className="text-border" aria-hidden="true">/</span>
                )}
                {product.subcategory && (
                  <span className="text-muted">
                    {product.subcategory}
                  </span>
                )}
              </div>

              {/* Share Menu Button */}
              <div ref={shareRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShareOpen((prev) => !prev)}
                  aria-expanded={shareOpen}
                  aria-label="Share this product"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-border bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Share</span>
                </button>

                {shareOpen && (
                  <div className="absolute right-0 top-full z-30 mt-2 w-52 rounded-2xl border border-border bg-surface p-2 shadow-xl">
                    <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                      Share via
                    </p>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `${product.title} — ${getProductShareUrl()}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareOpen(false)}
                      className="flex min-h-[40px] items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium text-ink hover:bg-tint-teal hover:text-teal"
                    >
                      <MessageCircle className="h-4 w-4 text-teal" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        void handleCopyShareLink(true);
                      }}
                      className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-medium text-ink hover:bg-tint-rose hover:text-accent"
                    >
                      <InstagramIcon className="h-4 w-4 text-accent" />
                      <span>Instagram</span>
                    </button>
                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(
                        getProductShareUrl()
                      )}&text=${encodeURIComponent(product.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareOpen(false)}
                      className="flex min-h-[40px] items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium text-ink hover:bg-tint-plum hover:text-plum"
                    >
                      <Send className="h-4 w-4 text-plum" aria-hidden="true" />
                      <span>Telegram</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyShareLink(false)}
                      className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-medium text-ink hover:bg-canvas"
                    >
                      {shareCopied ? (
                        <>
                          <Check className="h-4 w-4 text-success" aria-hidden="true" />
                          <span className="font-semibold text-success">Link Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-muted" aria-hidden="true" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {product.title}
            </h1>
            {product.subtitle && (
              <p className="mt-1.5 text-sm text-muted">{product.subtitle}</p>
            )}

            {/* Price & Stock status */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold text-ink tabular-nums">
                {formatINR(displayPricePaise)}
              </span>
              {product.compare_at_price_paise &&
                product.compare_at_price_paise > displayPricePaise && (
                  <span className="text-base text-muted line-through tabular-nums">
                    {formatINR(product.compare_at_price_paise)}
                  </span>
                )}
            </div>
            <p className="mt-1 text-xs text-muted">
              Inclusive of all taxes ({product.gst_rate}% GST included)
            </p>

            {/* Explicit availability string in initial HTML */}
            <div className="mt-3 flex items-center gap-2 text-xs font-medium">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  inStock
                    ? lowStock
                      ? "bg-accent"
                      : "bg-teal"
                    : "bg-danger"
                }`}
              />
              <span
                className={
                  inStock ? (lowStock ? "text-accent" : "text-teal") : "text-danger"
                }
              >
                {!selectedVariant
                  ? "Select size & color"
                  : !inStock
                  ? "Out of stock"
                  : lowStock
                  ? `In stock — Only ${selectedVariant.stock_count} left`
                  : "In stock & ready to ship"}
              </span>
            </div>

            {/* Real HTML Form wrapping variant selectors + Add to Bag */}
            <form
              method="post"
              action="/api/cart/add"
              onSubmit={handleSubmit}
              className="mt-6 space-y-6"
            >
              <input
                type="hidden"
                name="variant_id"
                value={selectedVariant?.id ?? ""}
              />
              <input type="hidden" name="quantity" value={String(quantity)} />

              {/* Color selector */}
              {colors.length > 0 && (
                <fieldset>
                  <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                    Color:{" "}
                    <span className="font-normal text-muted">{selectedColor}</span>
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {colors.map((c) => {
                      const active = c.color_name === selectedColor;
                      const id = `color-${c.color_name.toLowerCase().replace(/\s+/g, "-")}`;
                      return (
                        <div key={c.color_name}>
                          <input
                            type="radio"
                            id={id}
                            name="color"
                            value={c.color_name}
                            checked={active}
                            onChange={() => handleColorChange(c.color_name)}
                            className="sr-only"
                          />
                          <label
                            htmlFor={id}
                            title={c.color_name}
                            className={`flex h-11 min-w-[44px] cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs transition-colors ${
                              active
                                ? "border-accent bg-tint-rose font-semibold text-accent ring-1 ring-accent/30"
                                : "border-border bg-surface text-muted hover:border-accent/50"
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-white ring-1 ring-ink/25"
                              style={{ backgroundColor: c.color_hex }}
                            />
                            <span>{c.color_name}</span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* Size selector */}
              {sizeOptions.length > 0 && (
                <fieldset>
                  <div className="flex items-center justify-between">
                    <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                      Size:{" "}
                      <span className="font-normal text-muted">
                        {selectedSize || "Choose"}
                      </span>
                    </legend>
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-muted underline underline-offset-4 hover:text-accent"
                    >
                      <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Size Guide</span>
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {sizeOptions.map((opt) => {
                      const active = opt.size === selectedSize;
                      const id = `size-${opt.size.toLowerCase().replace(/\s+/g, "-")}`;
                      return (
                        <div key={opt.size}>
                          <input
                            type="radio"
                            id={id}
                            name="size"
                            value={opt.size}
                            checked={active}
                            disabled={!opt.in_stock}
                            onChange={() => setSelectedSize(opt.size)}
                            className="sr-only"
                          />
                          <label
                            htmlFor={id}
                            className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                              !opt.in_stock
                                ? "cursor-not-allowed border-border/60 bg-stone/60 text-muted line-through opacity-60"
                                : active
                                ? "border-plum bg-plum text-white"
                                : "border-border bg-surface text-ink hover:border-plum hover:bg-tint-plum"
                            }`}
                          >
                            {opt.size}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* Quantity + Primary Add to Bag CTA */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="inline-flex h-[52px] items-center justify-between rounded-full border border-border bg-canvas px-1 sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-white"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={
                      !selectedVariant || quantity >= selectedVariant.stock_count
                    }
                    onClick={() =>
                      setQuantity((q) =>
                        selectedVariant
                          ? Math.min(selectedVariant.stock_count, q + 1)
                          : q + 1
                      )
                    }
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-white disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!selectedVariant || !inStock || isMutating}
                  className="izza-btn-primary flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full px-6 text-xs font-semibold uppercase tracking-[0.16em] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : !selectedVariant ? (
                    "Select Size & Color"
                  ) : !inStock ? (
                    "Sold Out"
                  ) : isMutating ? (
                    "Adding to Bag…"
                  ) : (
                    `Add to Bag — ${formatINR(displayPricePaise * quantity)}`
                  )}
                </button>
              </div>
            </form>

            {/* Check Delivery by PIN Code */}
            <div className="mt-5 rounded-2xl border border-border bg-canvas p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                <MapPin className="h-3.5 w-3.5 text-plum" aria-hidden="true" />
                <span>Check Delivery &amp; PIN Code</span>
              </div>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN (e.g. 636005)"
                  value={pinInput}
                  onChange={(e) => {
                    const next = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setPinInput(next);
                    if (pinValidationError) setPinValidationError(null);
                    if (pinResult && next !== pinResult.pincode) setPinResult(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCheckPincode();
                    }
                  }}
                  aria-label="Delivery PIN code"
                  aria-invalid={Boolean(pinValidationError)}
                  className={`h-10 flex-1 rounded-full border bg-surface px-4 text-sm text-ink tabular-nums placeholder:text-muted/70 focus:outline-none ${
                    pinValidationError
                      ? "border-danger"
                      : "border-border focus:border-plum"
                  }`}
                />
                <button
                  type="button"
                  onClick={handleCheckPincode}
                  className="min-h-[40px] rounded-full border border-plum bg-surface px-4 text-xs font-semibold uppercase tracking-[0.12em] text-plum transition-colors hover:bg-plum hover:text-white"
                >
                  Check
                </button>
              </div>
              {pinValidationError && (
                <p role="alert" className="mt-2 text-xs font-medium text-danger">
                  {pinValidationError}
                </p>
              )}
              {pinResult && pinResult.status === "available" && (
                <div
                  role="status"
                  className="mt-2.5 flex items-start gap-2 rounded-xl border border-teal/30 bg-tint-teal px-3 py-2 text-xs font-medium text-teal"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{pinResult.message}</span>
                </div>
              )}
              {pinResult && pinResult.status === "unavailable" && (
                <div
                  role="alert"
                  className="mt-2.5 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{pinResult.message}</span>
                </div>
              )}
            </div>

            {/* Boutique Assurance Note */}
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-teal/20 bg-tint-teal/75 p-3.5 text-xs text-muted">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
              <p>
                <strong className="text-ink">WhatsApp &amp; Quality Checked:</strong> Product details &amp; your Tracking ID are shared via WhatsApp after quality check at our Salem boutique.
              </p>
            </div>

            {/* Trust assurance signals */}
            <div className="mt-6 grid grid-cols-1 gap-2.5 border-y border-border py-4 text-xs text-muted">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>Secure online payment via Razorpay (UPI, Cards, Netbanking)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                <span className="font-medium text-ink">
                  No return option available &middot; No refund (All sales final)
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                <span>
                  {settings.flat_shipping_paise === 0
                    ? "Complimentary Pan-India delivery with live order tracking"
                    : `Standard delivery ${formatINR(settings.flat_shipping_paise)} with live order tracking`}
                </span>
              </div>
            </div>

            {/* Hybrid Details: Tabs on Desktop */}
            <div className="mt-6 hidden lg:block">
              <div className="flex gap-6 border-b border-border" role="tablist">
                {[
                  { id: "details" as const, label: "Product Details" },
                  { id: "fabric" as const, label: "Fabric & Fit" },
                  { id: "shipping" as const, label: "Delivery & Policy" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                      activeTab === tab.id
                        ? "border-b-2 border-ink text-ink"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="pt-4 text-sm leading-relaxed text-muted">
                {activeTab === "details" && <p>{product.description}</p>}
                {activeTab === "fabric" && (
                  <div className="space-y-3">
                    {product.fabric_care && (
                      <p>
                        <strong className="text-ink">Fabric & Care:</strong>{" "}
                        {product.fabric_care}
                      </p>
                    )}
                    {product.fit_notes && (
                      <p>
                        <strong className="text-ink">Fit Notes:</strong>{" "}
                        {product.fit_notes}
                      </p>
                    )}
                  </div>
                )}
                {activeTab === "shipping" && (
                  <div className="space-y-2">
                    <p>
                      Dispatched within 24–48 business hours. Product details and Tracking ID are sent to your WhatsApp number.
                    </p>
                    <p className="font-semibold text-danger">
                      No return option available &middot; No refund. Please check the Size Guide carefully before ordering.{" "}
                      <Link
                        href="/shipping-returns"
                        className="text-ink underline underline-offset-4"
                      >
                        Read store policy
                      </Link>
                      .
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Accordions */}
            <div className="mt-5 divide-y divide-border border-b border-border lg:hidden">
              {[
                {
                  id: "details",
                  title: "Product Details",
                  body: product.description,
                },
                {
                  id: "fabric",
                  title: "Fabric & Fit",
                  body: [product.fabric_care, product.fit_notes]
                    .filter(Boolean)
                    .join(" "),
                },
                {
                  id: "shipping",
                  title: "Delivery & Policy",
                  body: "Dispatched within 24–48 hours. Tracking ID & product details sent on WhatsApp. No return option available · No refund.",
                },
              ].map((sec) => {
                const isOpen = openAccordion === sec.id;
                return (
                  <div key={sec.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordion(isOpen ? null : sec.id)}
                      className="flex min-h-[48px] w-full items-center justify-between py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] text-ink"
                    >
                      <span>{sec.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-sm leading-relaxed text-muted">
                        {sec.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Purchase Bar with Safe-Area Inset */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pt-3 pb-safe backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="truncate text-[11px] text-muted">
              {selectedColor} · {selectedSize || "Pick Size"}
            </p>
            <p className="text-base font-bold text-ink tabular-nums">
              {formatINR(displayPricePaise)}
            </p>
          </div>
          <div className="flex flex-1 items-center justify-end gap-2">
            {cart.item_count > 0 && (
              <button
                type="button"
                onClick={openDrawer}
                className="min-h-[46px] shrink-0 rounded-full border border-plum/30 bg-tint-plum px-3.5 text-xs font-semibold text-plum"
              >
                Bag ({cart.item_count})
              </button>
            )}
            <button
              type="button"
              disabled={!selectedVariant || !inStock || isMutating}
              onClick={async () => {
                if (!selectedVariant || !inStock) return;
                const ok = await addItem(selectedVariant.id, 1);
                if (ok) {
                  setJustAdded(true);
                  setTimeout(() => setJustAdded(false), 1800);
                }
              }}
              className="izza-btn-primary min-h-[46px] flex-1 max-w-[190px] rounded-full px-4 text-xs font-semibold uppercase tracking-[0.13em] disabled:opacity-40"
            >
              {justAdded
                ? "Added!"
                : !inStock
                ? "Sold Out"
                : isMutating
                ? "Adding…"
                : "Add to Bag"}
            </button>
          </div>
        </div>
      </div>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {/* Fullscreen Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-lg"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label="Previous zoomed image"
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow-lg"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                aria-label="Next zoomed image"
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow-lg"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
          <div className="relative flex max-h-[85dvh] w-full max-w-3xl items-center justify-center overflow-hidden rounded-3xl bg-surface/5">
            <Image
              src={currentImage.url}
              alt={currentImage.alt_text || product.title}
              width={1400}
              height={1867}
              sizes="100vw"
              className="max-h-[85dvh] w-auto max-w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
