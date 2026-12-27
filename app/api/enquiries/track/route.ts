import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/security";
import { trackEnquiryByReference } from "@/services/data-service";

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local-client";

  const rate = checkRateLimit(`track:${ip}`, {
    maxRequests: 20,
    windowMs: 5 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many tracking attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const ref = request.nextUrl.searchParams.get("ref")?.trim() ?? "";
  if (ref.length < 4 || ref.length > 40) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid reference number (e.g. TRCC-2026-AB12)." },
      { status: 400 }
    );
  }

  const result = await trackEnquiryByReference(ref);
  if (!result) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "No enquiry found with this reference number. Please double-check the code or contact us directly.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, data: result }, { status: 200 });
}
