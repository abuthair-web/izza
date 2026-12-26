import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const showcaseCardSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1).max(80),
  subtitle: z.string().trim().max(180),
  image_url: z.string().trim().min(1),
  href: z.string().trim().min(1),
});

const settingsSchema = z.object({
  store_name: z.string().trim().min(2).max(60),
  tagline: z.string().trim().min(2).max(200),
  support_email: z.string().trim().email(),
  support_phone: z.string().trim().min(6).max(30),
  store_address: z.string().trim().min(5).max(300),
  instagram_url: z.string().trim().url(),
  gstin: z.string().trim().max(20).nullable().optional(),
  flat_shipping_paise: z.number().int().min(0),
  free_shipping_threshold_paise: z.number().int().min(0),
  return_window_days: z.number().int().min(0).max(90),
  announcement_text: z.string().trim().max(200),
  razorpay_enabled: z.boolean(),
  hero_image_url: z.string().trim().min(1),
  hero_eyebrow: z.string().trim().max(120),
  hero_title: z.string().trim().min(2).max(160),
  hero_subtitle: z.string().trim().max(320),
  showcase_cards: z.array(showcaseCardSchema).length(4),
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
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid store settings.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from("store_settings")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("store-settings", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/checkout");
  revalidatePath("/contact");
  return NextResponse.json({ settings: data });
}
