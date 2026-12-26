import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const homepageCurationSchema = z.object({
  trendingProductIds: z.array(z.string().uuid()),
  favoriteProductIds: z.array(z.string().uuid()),
});

export async function PATCH(request: Request) {
  try {
    await requireAdminSession();
  } catch (err) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: err instanceof Error && err.message === "UNAUTHENTICATED" ? 401 : 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const parsed = homepageCurationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product selection.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const trendingSet = new Set(parsed.data.trendingProductIds);
  const favoriteSet = new Set(parsed.data.favoriteProductIds);
  const admin = createAdminSupabaseClient();

  const { data: allProducts, error: fetchErr } = await admin
    .from("products")
    .select("id, is_featured, is_bestseller");

  if (fetchErr || !allProducts) {
    return NextResponse.json(
      { error: fetchErr?.message || "Unable to load products." },
      { status: 500 }
    );
  }

  const now = new Date().toISOString();
  for (const row of allProducts as Array<{
    id: string;
    is_featured: boolean;
    is_bestseller: boolean;
  }>) {
    const nextFeatured = trendingSet.has(row.id);
    const nextBestseller = favoriteSet.has(row.id);
    if (row.is_featured !== nextFeatured || row.is_bestseller !== nextBestseller) {
      const { error: updErr } = await admin
        .from("products")
        .update({
          is_featured: nextFeatured,
          is_bestseller: nextBestseller,
          updated_at: now,
        })
        .eq("id", row.id);
      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 400 });
      }
    }
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/shop");
  return NextResponse.json({
    ok: true,
    trendingCount: trendingSet.size,
    favoriteCount: favoriteSet.size,
  });
}
