import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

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
  const admin = createAdminSupabaseClient();

  const { data, error } = await admin
    .from("coupons")
    .update({ is_active: Boolean(body.is_active) })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ coupon: data });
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
  await admin.from("coupons").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
