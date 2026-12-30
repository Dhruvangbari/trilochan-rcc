import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { validateImageUpload } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/services/auth-service";

const ALLOWED_BUCKETS = new Set([
  "product-media",
  "gallery-media",
  "site-media",
  "showroom-media",
]);

const MAX_SHOWROOM_MEDIA_BYTES = 25 * 1024 * 1024; // 25 MB bucket cap

const VIDEO_TYPES = new Map<string, string>([
  ["video/mp4", "mp4"],
  ["video/webm", "webm"],
]);

const MODEL_EXTS = new Map<string, string>([
  [".glb", "model/gltf-binary"],
  [".gltf", "model/gltf+json"],
  [".usdz", "model/vnd.usdz+zip"],
]);

function validateShowroomFile(file: File, buffer: Buffer):
  | { ok: true; ext: string; mime: string }
  | { ok: false; error: string } {
  if (file.size > MAX_SHOWROOM_MEDIA_BYTES) {
    return { ok: false, error: "File exceeds the 25 MB upload limit." };
  }

  // Video check (MP4 ftyp box or WebM EBML header)
  if (VIDEO_TYPES.has(file.type)) {
    const isMp4 =
      file.type === "video/mp4" &&
      buffer.length >= 12 &&
      buffer.subarray(4, 8).toString("ascii") === "ftyp";
    const isWebm =
      file.type === "video/webm" &&
      buffer.length >= 4 &&
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3;
    if (!isMp4 && !isWebm) {
      return { ok: false, error: "Video file header does not match declared MP4/WebM format." };
    }
    return { ok: true, ext: VIDEO_TYPES.get(file.type)!, mime: file.type };
  }

  // 3D Model check (.glb, .gltf, .usdz)
  const ext = path.extname(file.name || "").toLowerCase();
  if (MODEL_EXTS.has(ext)) {
    if (ext === ".glb") {
      const magic = buffer.subarray(0, 4).toString("ascii");
      if (magic !== "glTF") {
        return { ok: false, error: "Invalid GLB binary header." };
      }
    }
    return { ok: true, ext: ext.slice(1), mime: MODEL_EXTS.get(ext)! };
  }

  // Fallback to strict image magic-byte validation
  return validateImageUpload({
    size: file.size,
    declaredMime: file.type,
    headerBytes: new Uint8Array(buffer.subarray(0, 16)),
  });
}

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
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const validation =
      bucket === "showroom-media"
        ? validateShowroomFile(file, buffer)
        : validateImageUpload({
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
    return NextResponse.json({ error: "File upload failed." }, { status: 500 });
  }
}
