import { NextResponse } from "next/server";
import { lookupOrderTracking } from "@/lib/tracking-server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const res = await lookupOrderTracking(searchParams.get("id") ?? "");
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }
  return NextResponse.json(res.data);
}
