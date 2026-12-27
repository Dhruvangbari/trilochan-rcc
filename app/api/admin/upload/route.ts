import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { validateImageUpload } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/services/auth-service";

const ALLOWED_BUCKETS = new Set(["product-media", "gallery-media", "site-media"]);

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawBucket = String(formData.get("bucket") ?? "product-media");
    const bucket = ALLOWED_BUCKETS.has(rawBucket) ? rawBucket : "product-media";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const validation = validateImageUpload({
      size: file.size,
      declaredMime: file.type,
      headerBytes: new Uint8Array(buffer.subarray(0, 16)),
    });

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const fileName = `${crypto.randomUUID()}.${validation.ext}`;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.storage
        .from(bucket)
        .upload(fileName, buffer, {
          contentType: validation.mime,
          upsert: false,
        });

      if (error) {
        return NextResponse.json(
          { error: "Storage upload failed. Verify Supabase bucket policies." },
          { status: 500 }
        );
      }

      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(fileName);
      return NextResponse.json({ url: pub.publicUrl, storage: "supabase" });
    }

    // Local development demo upload fallback (stored under gitignored public/uploads/)
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "Cloud storage is not configured." },
        { status: 503 }
      );
    }

    const dir = path.join(process.cwd(), "public", "uploads", bucket);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, fileName), buffer);

    return NextResponse.json({
      url: `/uploads/${bucket}/${fileName}`,
      storage: "local-demo",
    });
  } catch {
    return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  }
}
