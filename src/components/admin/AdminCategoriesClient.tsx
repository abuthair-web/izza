"use client";

import Image from "next/image";
import { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import type { Category } from "@/types/commerce";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "categories");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else if (data.url) {
        setImageUrl(data.url);
      }
    } catch {
      setError("Network error uploading category image.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: (slug || slugify(name)).trim(),
          description: description.trim() || null,
          image_url: imageUrl.trim() || null,
          sort_order: Number.parseInt(sortOrder, 10) || 0,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to add category.");
      } else if (data.category) {
        setCategories((prev) => [...prev, data.category as Category]);
        setName("");
        setSlug("");
        setDescription("");
        setImageUrl("");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat: Category) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !cat.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? (data.category as Category) : c))
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-border pb-4">
        <h1 className="font-display text-3xl font-medium text-ink">Categories</h1>
        <p className="mt-1 text-xs text-muted">
          Categories dynamically populate the navbar, footer, and storefront filters.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 border border-border bg-white p-5 sm:grid-cols-2"
      >
        <input
          required
          placeholder="Category Name *"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSlug(slugify(e.target.value));
          }}
          className="h-11 border border-border bg-canvas px-3 text-sm"
        />
        <input
          required
          placeholder="URL Slug *"
          value={slug}
          onChange={(e) => setSlug(slugify(e.target.value))}
          className="h-11 border border-border bg-canvas px-3 font-mono text-xs"
        />
        <input
          placeholder="Short description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="h-11 border border-border bg-canvas px-3 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-ink bg-canvas px-4 text-xs font-semibold text-ink hover:bg-stone">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
          {imageUrl && (
            <div className="relative h-11 w-9 overflow-hidden border border-border bg-stone">
              <Image
                src={imageUrl}
                alt="Category preview"
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
          )}
          <input
            type="number"
            placeholder="Sort order"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="h-11 w-24 border border-border bg-canvas px-3 text-sm tabular-nums"
          />
        </div>
        {error && <p className="text-xs text-danger sm:col-span-2">{error}</p>}
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 bg-ink px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? "Adding..." : "Create Category"}</span>
          </button>
        </div>
      </form>

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas text-[11px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-4 py-3 font-medium text-ink">{cat.name}</td>
                <td className="px-4 py-3 font-mono text-muted">{cat.slug}</td>
                <td className="px-4 py-3 tabular-nums">{cat.sort_order}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(cat)}
                    className={`px-2.5 py-1 text-[11px] font-medium ${
                      cat.is_active
                        ? "bg-success/10 text-success"
                        : "bg-stone text-muted"
                    }`}
                  >
                    {cat.is_active ? "Active" : "Hidden"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center text-danger"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
