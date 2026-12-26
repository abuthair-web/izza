import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/catalog";
import { checkPincodeServiceability } from "@/lib/pincode";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pincode = searchParams.get("pincode") ?? "";
  const settings = await getStoreSettings();
  const result = checkPincodeServiceability(pincode, settings);

  return NextResponse.json(result, {
    status: result.status === "invalid" ? 400 : 200,
  });
}
