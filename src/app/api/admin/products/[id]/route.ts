import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const variantInputSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(1).max(64),
  size: z.string().trim().min(1).max(24),
  color_name: z.string().trim().min(1).max(40),
  color_hex: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/),
  price_paise: z.number().int().min(0).nullable().optional(),
  stock_count: z.number().int().min(0),
  low_stock_threshold: z.number().int().min(0).default(5),
  is_active: z.boolean().default(true),
});

const imageInputSchema = z.object({
  color_name: z.string().trim().nullable().optional(),
  url: z.string().trim().min(1),
  alt_text: z.string().trim().max(200).default(""),
  sort_order: z.number().int().min(0).default(0),
});

const updateSchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  subcategory: z.string().trim().max(80).nullable().optional(),
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/),
  subtitle: z.string().trim().max(240).nullable().optional(),
  description: z.string().trim().min(5),
  fabric_care: z.string().trim().nullable().optional(),
  fit_notes: z.string().trim().nullable().optional(),
  base_price_paise: z.number().int().min(100),
  compare_at_price_paise: z.number().int().min(0).nullable().optional(),
  gst_rate: z.number().min(0).max(28).default(12),
  is_featured: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  is_active: z.boolean().default(true),
  meta_title: z.string().trim().nullable().optional(),
  meta_description: z.string().trim().nullable().optional(),
  variants: z.array(variantInputSchema).min(1),
  images: z.array(imageInputSchema).default([]),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
  } catch (err) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: err instanceof Error && err.message === "UNAUTHENTICATED" ? 401 : 403 }
    );
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product fields.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { variants, images, ...productFields } = parsed.data;
  const admin = createAdminSupabaseClient();

  const { data: updated, error } = await admin
    .from("products")
    .update({ ...productFields, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || "Update failed." },
      { status: 400 }
    );
  }

  await admin.from("product_images").delete().eq("product_id", id);
  if (images.length > 0) {
    await admin.from("product_images").insert(
      images.map((img, i) => ({
        product_id: id,
        color_name: img.color_name || null,
        url: img.url,
        alt_text: img.alt_text || updated.title,
        sort_order: img.sort_order ?? i + 1,
      }))
    );
  }

  // Upsert existing variants by id or insert new ones, deactivate removed ones
  const keepIds = variants.map((v) => v.id).filter(Boolean) as string[];
  const { data: existingVars } = await admin
    .from("product_variants")
    .select("id")
    .eq("product_id", id);

  for (const existing of existingVars ?? []) {
    if (!keepIds.includes(existing.id)) {
      await admin
        .from("product_variants")
        .update({ is_active: false })
        .eq("id", existing.id);
    }
  }

  for (const v of variants) {
    if (v.id) {
      await admin
        .from("product_variants")
        .update({
          sku: v.sku,
          size: v.size,
          color_name: v.color_name,
          color_hex: v.color_hex,
          price_paise: v.price_paise ?? null,
          stock_count: v.stock_count,
          low_stock_threshold: v.low_stock_threshold,
          is_active: v.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq("id", v.id)
        .eq("product_id", id);
    } else {
      await admin.from("product_variants").insert({
        product_id: id,
        sku: v.sku,
        size: v.size,
        color_name: v.color_name,
        color_hex: v.color_hex,
        price_paise: v.price_paise ?? null,
        stock_count: v.stock_count,
        low_stock_threshold: v.low_stock_threshold,
        is_active: v.is_active,
      });
    }
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/products/${updated.slug}`);

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
  } catch (err) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: err instanceof Error && err.message === "UNAUTHENTICATED" ? 401 : 403 }
    );
  }

  const { id } = await params;
  const admin = createAdminSupabaseClient();
  const { error } = await admin.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/shop");
  return NextResponse.json({ ok: true });
}
