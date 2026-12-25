import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const couponSchema = z.object({
  code: z.string().trim().min(2).max(32),
  description: z.string().trim().max(200).nullable().optional(),
  discount_type: z.enum(["PERCENT", "FLAT"]),
  value: z.number().int().min(1),
  min_order_paise: z.number().int().min(0).default(0),
  max_discount_paise: z.number().int().min(1).nullable().optional(),
  usage_limit: z.number().int().min(1).nullable().optional(),
  expires_at: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    await requireAdminSession();
  } catch (err) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: err instanceof Error && err.message === "UNAUTHENTICATED" ? 401 : 403 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon details." }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from("coupons")
    .insert({
      ...parsed.data,
      code: parsed.data.code.toUpperCase(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ coupon: data }, { status: 201 });
}
