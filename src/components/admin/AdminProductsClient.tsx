"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import type { Category, ProductWithDetails } from "@/types/commerce";
import { formatINR } from "@/lib/pricing";
import { resolveColorHex } from "@/lib/variants";

interface EditableVariant {
  id?: string;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  price_rupees: string;
  stock_count: string;
  low_stock_threshold: string;
  is_active: boolean;
}

interface EditableImage {
  color_name: string;
  url: string;
  alt_text: string;
}

interface AdminProductsClientProps {
  initialProducts: ProductWithDetails[];
  categories: Category[];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const SUBCATEGORY_SUGGESTIONS = [
  "Side-Cut Kurti",
  "Umbrella-Cut Kurti",
  "2-Piece Kurti Set",
  "3-Piece Kurti Set",
  "Unstitched Chudidhar Material",
  "Western Top",
  "Co-ord Set",
  "Maxi Dress",
  "Palazzo Pant",
  "Patiyala Pant",
  "Straight Pant",
  "Legging",
  "Jegging",
  "Jeans",
];

export function AdminProductsClient({
  initialProducts,
  categories,
}: AdminProductsClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<ProductWithDetails[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id ?? "");
  const [subcategory, setSubcategory] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [fabricCare, setFabricCare] = useState("");
  const [fitNotes, setFitNotes] = useState("");
  const [basePriceRupees, setBasePriceRupees] = useState("2499");
  const [comparePriceRupees, setComparePriceRupees] = useState("");
  const [gstRate, setGstRate] = useState("12");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<EditableImage[]>([]);
  const [variants, setVariants] = useState<EditableVariant[]>([]);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategoryId(categories[0]?.id ?? "");
    setSubcategory("Side-Cut Kurti");
    setSubtitle("");
    setDescription("");
    setFabricCare("");
    setFitNotes("");
    setBasePriceRupees("2499");
    setComparePriceRupees("");
    setGstRate("12");
    setIsFeatured(false);
    setIsBestseller(false);
    setIsActive(true);
    setImages([
      {
        color_name: "Ivory",
        url: "/images/products/ivory-linen-dress.svg",
        alt_text: "",
      },
    ]);
    setVariants([
      {
        sku: `IZ-${Date.now().toString().slice(-4)}-S`,
        size: "S",
        color_name: "Ivory",
        color_hex: "#F5F0E6",
        price_rupees: "",
        stock_count: "10",
        low_stock_threshold: "5",
        is_active: true,
      },
      {
        sku: `IZ-${Date.now().toString().slice(-4)}-M`,
        size: "M",
        color_name: "Ivory",
        color_hex: "#F5F0E6",
        price_rupees: "",
        stock_count: "10",
        low_stock_threshold: "5",
        is_active: true,
      },
    ]);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (p: ProductWithDetails) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setCategoryId(p.category_id ?? "");
    setSubcategory(p.subcategory ?? "");
    setSubtitle(p.subtitle ?? "");
    setDescription(p.description);
    setFabricCare(p.fabric_care ?? "");
    setFitNotes(p.fit_notes ?? "");
    setBasePriceRupees(String(Math.round(p.base_price_paise / 100)));
    setComparePriceRupees(
      p.compare_at_price_paise
        ? String(Math.round(p.compare_at_price_paise / 100))
        : ""
    );
    setGstRate(String(p.gst_rate));
    setIsFeatured(p.is_featured);
    setIsBestseller(p.is_bestseller);
    setIsActive(p.is_active);
    setImages(
      p.images.map((img) => ({
        color_name: img.color_name ?? "",
        url: img.url,
        alt_text: img.alt_text,
      }))
    );
    setVariants(
      p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        size: v.size,
        color_name: v.color_name,
        color_hex: v.color_hex,
        price_rupees: v.price_paise ? String(Math.round(v.price_paise / 100)) : "",
        stock_count: String(v.stock_count),
        low_stock_threshold: String(v.low_stock_threshold),
        is_active: v.is_active,
      }))
    );
    setError(null);
    setModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "products");
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Upload failed.");
          break;
        } else if (data.url) {
          setImages((prev) => [
            ...prev,
            {
              color_name: variants[0]?.color_name || "",
              url: data.url,
              alt_text: title || file.name,
            },
          ]);
        }
      }
    } catch {
      setError("Network error uploading photo to Supabase bucket.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      category_id: categoryId || null,
      subcategory: subcategory.trim() || null,
      title: title.trim(),
      slug: (slug || slugify(title)).trim(),
      subtitle: subtitle.trim() || null,
      description: description.trim(),
      fabric_care: fabricCare.trim() || null,
      fit_notes: fitNotes.trim() || null,
      base_price_paise: Math.round(Number(basePriceRupees) * 100),
      compare_at_price_paise: comparePriceRupees
        ? Math.round(Number(comparePriceRupees) * 100)
        : null,
      gst_rate: Number(gstRate) || 12,
      is_featured: isFeatured,
      is_bestseller: isBestseller,
      is_active: isActive,
      images: images
        .filter((img) => img.url.trim())
        .map((img, idx) => ({
          color_name: img.color_name.trim() || null,
          url: img.url.trim(),
          alt_text: img.alt_text.trim() || title.trim(),
          sort_order: idx + 1,
        })),
      variants: variants.map((v) => ({
        id: v.id,
        sku: v.sku.trim(),
        size: v.size.trim(),
        color_name: v.color_name.trim(),
        color_hex: v.color_hex.trim() || "#1A1715",
        price_paise: v.price_rupees
          ? Math.round(Number(v.price_rupees) * 100)
          : null,
        stock_count: Number.parseInt(v.stock_count, 10) || 0,
        low_stock_threshold: Number.parseInt(v.low_stock_threshold, 10) || 5,
        is_active: v.is_active,
      })),
    };

    try {
      const endpoint = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save product.");
        setSaving(false);
        return;
      }

      setModalOpen(false);
      router.refresh();
      // Optimistically refresh window data by reloading route props cleanly
      window.location.reload();
    } catch {
      setError("Network error saving product.");
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const filtered = products.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-ink">
            Products & Variants
          </h1>
          <p className="mt-1 text-xs text-muted">
            Manage garments, Size &times; Color stock matrix, and Supabase Storage photos.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter products by title..."
        className="h-11 w-full max-w-sm border border-border bg-surface px-3.5 text-sm focus:border-ink focus:outline-none"
      />

      <div className="overflow-x-auto border border-border bg-surface">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas text-[11px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3">Garment</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price (GST Incl.)</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((p) => {
              const totalStock = p.variants.reduce((s, v) => s + v.stock_count, 0);
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden bg-stone">
                        <Image
                          src={
                            p.images[0]?.url ??
                            "/images/products/ivory-linen-dress.svg"
                          }
                          alt={p.title}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-ink">{p.title}</p>
                        <p className="text-[11px] text-muted">
                          {p.variants.length} variants
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {p.category?.name ?? "Uncategorized"}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {formatINR(p.base_price_paise)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{totalStock} pcs</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 text-[11px] font-medium ${
                        p.is_active
                          ? "bg-success/10 text-success"
                          : "bg-stone text-muted"
                      }`}
                    >
                      {p.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="font-medium text-ink underline underline-offset-4"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="text-danger underline underline-offset-4"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/50 p-4 py-8"
          role="dialog"
          aria-modal="true"
          aria-label="Product editor"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl bg-surface p-6 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-2xl font-medium text-ink">
                {editingId ? "Edit Garment" : "Add New Garment"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink">
                  Title *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!editingId) setSlug(slugify(e.target.value));
                  }}
                  className="mt-1 h-11 w-full border border-border bg-canvas px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  URL Slug *
                </label>
                <input
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="mt-1 h-11 w-full border border-border bg-canvas px-3 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1 h-11 w-full border border-border bg-canvas px-3 text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Sub-Style / Garment Type
                </label>
                <input
                  list="izza-subcategories"
                  placeholder="e.g. Side-Cut Kurti, Palazzo Pant"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="mt-1 h-11 w-full border border-border bg-canvas px-3 text-sm"
                />
                <datalist id="izza-subcategories">
                  {SUBCATEGORY_SUGGESTIONS.map((sub) => (
                    <option key={sub} value={sub} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Short Highlight Tag
                </label>
                <input
                  placeholder="e.g., Breathable Modal Cotton • Yoke Embroidery"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Price in INR (GST-Inclusive) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={basePriceRupees}
                  onChange={(e) => setBasePriceRupees(e.target.value)}
                  className="mt-1 h-11 w-full border border-border bg-canvas px-3 text-sm tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink">
                    Compare-at ₹
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={comparePriceRupees}
                    onChange={(e) => setComparePriceRupees(e.target.value)}
                    className="mt-1 h-11 w-full border border-border bg-canvas px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink">
                    GST %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={gstRate}
                    onChange={(e) => setGstRate(e.target.value)}
                    className="mt-1 h-11 w-full border border-border bg-canvas px-3 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink">
                  Product Details (Shown under &ldquo;Product Details&rdquo;) *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe the cut, embroidery, sleeves, and how it drapes…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-canvas p-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Fabric &amp; Wash Care (Shown under &ldquo;Fabric &amp; Fit&rdquo;)
                </label>
                <input
                  placeholder="e.g., 100% Modal Cotton. Cold hand wash."
                  value={fabricCare}
                  onChange={(e) => setFabricCare(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink">
                  Size &amp; Fit Notes (Shown under &ldquo;Fabric &amp; Fit&rdquo;)
                </label>
                <input
                  placeholder="e.g., Straight side-cut fit. Choose your regular size."
                  value={fitNotes}
                  onChange={(e) => setFitNotes(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-6 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-ink"
                  />
                  <span>Active (Visible on Store)</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-ink"
                  />
                  <span>Show in Trending Styles (Home)</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isBestseller}
                    onChange={(e) => setIsBestseller(e.target.checked)}
                    className="h-4 w-4 accent-ink"
                  />
                  <span>Show in Customer Favorites (Home)</span>
                </label>
              </div>
            </div>

            {/* Photos uploaded directly to Supabase Storage bucket */}
            <div className="border-t border-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                    Product Photos (Supabase Bucket: izza-media)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-muted">
                    Select one or more photos to upload directly to Supabase Storage. Tag a color name so swatches switch photos.
                  </p>
                </div>
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-ink px-4 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-accent">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uploading ? "Uploading..." : "Upload Photos"}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleUploadImage}
                    className="sr-only"
                  />
                </label>
              </div>

              {images.length === 0 ? (
                <p className="mt-3 border border-dashed border-border bg-canvas py-6 text-center text-xs text-muted">
                  No photos uploaded yet. Click &ldquo;Upload Photos&rdquo; to upload directly to Supabase.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 border border-border bg-canvas p-2.5"
                    >
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-border bg-stone">
                        <Image
                          src={img.url}
                          alt={img.alt_text || title || "Product photo"}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <input
                          placeholder="Color tag (e.g. Berry Rose)"
                          value={img.color_name}
                          onChange={(e) => {
                            const next = [...images];
                            next[idx] = { ...next[idx], color_name: e.target.value };
                            setImages(next);
                          }}
                          className="h-9 w-full border border-border bg-white px-2.5 text-xs"
                        />
                        <input
                          placeholder="Alt description"
                          value={img.alt_text}
                          onChange={(e) => {
                            const next = [...images];
                            next[idx] = { ...next[idx], alt_text: e.target.value };
                            setImages(next);
                          }}
                          className="h-9 w-full border border-border bg-white px-2.5 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove photo"
                        className="flex h-9 w-9 shrink-0 items-center justify-center text-danger hover:bg-white"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Size x Color Variants */}
            <div className="border-t border-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                    Size &times; Color Variants
                  </h3>
                  <p className="mt-0.5 text-[11px] text-muted">
                    Type any color name (like Red, Maroon, Pink, Navy, Green) and the color dot updates automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      {
                        sku: `IZ-${Date.now().toString().slice(-4)}-${prev.length + 1}`,
                        size: "M",
                        color_name: prev[0]?.color_name || "Ivory",
                        color_hex: prev[0]?.color_hex || "#F5F0E6",
                        price_rupees: "",
                        stock_count: "10",
                        low_stock_threshold: "5",
                        is_active: true,
                      },
                    ])
                  }
                  className="min-h-[38px] rounded-full border border-ink px-4 text-xs font-semibold"
                >
                  + Add Variant
                </button>
              </div>

              <div className="mt-3 space-y-2.5">
                {variants.map((v, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-canvas p-3 sm:grid-cols-12 items-center"
                  >
                    <input
                      placeholder="Size (S/M/L)"
                      required
                      value={v.size}
                      onChange={(e) => {
                        const next = [...variants];
                        next[idx] = { ...next[idx], size: e.target.value };
                        setVariants(next);
                      }}
                      className="h-9 rounded-full border border-border bg-surface px-3 text-xs sm:col-span-2"
                    />
                    <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 sm:col-span-3">
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-ink/20"
                        style={{ backgroundColor: v.color_hex }}
                        aria-hidden="true"
                      />
                      <input
                        placeholder="Color (e.g., Red)"
                        required
                        value={v.color_name}
                        onChange={(e) => {
                          const typed = e.target.value;
                          const matchedHex = resolveColorHex(typed);
                          const next = [...variants];
                          next[idx] = {
                            ...next[idx],
                            color_name: typed,
                            color_hex: matchedHex ?? next[idx].color_hex,
                          };
                          setVariants(next);
                        }}
                        className="h-9 w-full bg-transparent text-xs focus:outline-none"
                      />
                    </div>
                    <input
                      type="color"
                      aria-label="Color hex"
                      value={v.color_hex}
                      onChange={(e) => {
                        const next = [...variants];
                        next[idx] = { ...next[idx], color_hex: e.target.value };
                        setVariants(next);
                      }}
                      className="h-9 w-full cursor-pointer rounded-full border border-border bg-surface p-0.5 sm:col-span-1"
                    />
                    <input
                      placeholder="SKU"
                      required
                      value={v.sku}
                      onChange={(e) => {
                        const next = [...variants];
                        next[idx] = { ...next[idx], sku: e.target.value };
                        setVariants(next);
                      }}
                      className="h-9 rounded-full border border-border bg-surface px-3 font-mono text-xs sm:col-span-2"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Stock"
                      required
                      value={v.stock_count}
                      onChange={(e) => {
                        const next = [...variants];
                        next[idx] = { ...next[idx], stock_count: e.target.value };
                        setVariants(next);
                      }}
                      className="h-9 rounded-full border border-border bg-surface px-3 text-xs tabular-nums sm:col-span-2"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Override ₹"
                      value={v.price_rupees}
                      onChange={(e) => {
                        const next = [...variants];
                        next[idx] = { ...next[idx], price_rupees: e.target.value };
                        setVariants(next);
                      }}
                      className="h-9 rounded-full border border-border bg-surface px-3 text-xs tabular-nums sm:col-span-1"
                    />
                    <button
                      type="button"
                      disabled={variants.length <= 1}
                      onClick={() =>
                        setVariants((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove variant"
                      className="flex h-9 items-center justify-center text-danger disabled:opacity-30 sm:col-span-1"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-danger">{error}</p>}

            <div className="flex justify-end gap-3 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[44px] border border-border px-5 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] bg-ink px-7 text-xs font-semibold uppercase tracking-[0.14em] text-white disabled:opacity-45"
              >
                {saving ? "Saving..." : "Save Garment"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
