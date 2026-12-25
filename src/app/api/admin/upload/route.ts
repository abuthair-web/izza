import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

const BUCKET_NAME = "izza-media";
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const ALLOWED_FOLDERS = new Set(["hero", "showcase", "products", "categories", "catalog"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    await requireAdminSession();
  } catch (err) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: err instanceof Error && err.message === "UNAUTHENTICATED" ? 401 : 403 }
    );
  }

  if (!hasSupabaseAdminEnv()) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing in .env.local." },
      { status: 503 }
    );
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  const rawFolder = String(formData?.get("folder") ?? "products").toLowerCase();
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "products";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, or AVIF images are allowed." },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image must be under 5 MB." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();

  // Ensure the public bucket exists so uploads never fail on a fresh project
  const { error: bucketErr } = await admin.storage.getBucket(BUCKET_NAME);
  if (bucketErr) {
    const { error: createErr } = await admin.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: MAX_SIZE_BYTES,
      allowedMimeTypes: Array.from(ALLOWED_TYPES),
    });
    if (createErr && !createErr.message.toLowerCase().includes("already exists")) {
      return NextResponse.json(
        { error: `Storage bucket error: ${createErr.message}` },
        { status: 500 }
      );
    }
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "webp";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${folder}/${safeName}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await admin.storage
    .from(BUCKET_NAME)
    .upload(filePath, Buffer.from(arrayBuffer), {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicUrlData } = admin.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  return NextResponse.json({
    url: publicUrlData.publicUrl,
    path: filePath,
    bucket: BUCKET_NAME,
  });
}
