/**
 * Security utilities:
 *  - In-memory sliding-window rate limiter (per IP/key) for API endpoints
 *  - Safe URL validator (blocks javascript:, data:, vbscript:)
 *  - CSV cell sanitizer (prevents spreadsheet formula injection)
 *  - Image upload validator (extension, MIME type, size, magic-byte sniffing)
 */

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

export function checkRateLimit(
  key: string,
  options: { maxRequests: number; windowMs: number }
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - options.windowMs;
  const bucket = rateBuckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

  if (bucket.timestamps.length >= options.maxRequests) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + options.windowMs - now) / 1000)
    );
    rateBuckets.set(key, bucket);
    return { allowed: false, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  rateBuckets.set(key, bucket);

  // Opportunistic cleanup to prevent unbounded growth in long-lived servers
  if (rateBuckets.size > 2000) {
    for (const [bucketKey, value] of rateBuckets.entries()) {
      const active = value.timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) rateBuckets.delete(bucketKey);
      else value.timestamps = active;
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimitsForTests(): void {
  rateBuckets.clear();
}

export function sanitizeSafeUrl(
  raw: string | null | undefined,
  allowRelative = true
): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value) return null;
  if (allowRelative && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeCsvCell(value: unknown): string {
  let str = String(value ?? "").replace(/\r?\n/g, " ");
  // Neutralize formula injection (=, +, -, @, tab, CR)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function detectImageMimeFromBytes(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  // WEBP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  // AVIF: ....ftypavif or ftypavis
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70 &&
    bytes[8] === 0x61 &&
    bytes[9] === 0x76 &&
    bytes[10] === 0x69
  ) {
    return "image/avif";
  }
  return null;
}

export function validateImageUpload(input: {
  size: number;
  declaredMime: string;
  headerBytes: Uint8Array;
}): { ok: true; mime: string; ext: string } | { ok: false; error: string } {
  if (input.size <= 0) {
    return { ok: false, error: "File is empty." };
  }
  if (input.size > MAX_IMAGE_UPLOAD_BYTES) {
    return { ok: false, error: "Image must be 5 MB or smaller." };
  }
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      input.declaredMime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return {
      ok: false,
      error: "Only JPEG, PNG, WebP, and AVIF images are allowed.",
    };
  }
  const detected = detectImageMimeFromBytes(input.headerBytes);
  if (!detected || detected !== input.declaredMime) {
    return {
      ok: false,
      error: "File signature does not match the declared image format.",
    };
  }
  const extMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
  };
  return { ok: true, mime: detected, ext: extMap[detected] ?? "jpg" };
}
