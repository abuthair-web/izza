import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  await supabase
    .from("addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", session.userId);

  return NextResponse.json({ ok: true });
}
