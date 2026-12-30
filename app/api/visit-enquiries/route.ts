import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { checkRateLimit } from "@/lib/security";
import { visitEnquirySchema } from "@/lib/validation/showroom-schemas";
import { createVisitEnquiry } from "@/services/showroom-service";
import { recordAnalyticsEvent } from "@/services/data-service";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local-client";

    const rate = checkRateLimit(`visit:${ip}`, {
      maxRequests: 5,
      windowMs: 10 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many visit requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = visitEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid visit enquiry." },
        { status: 400 }
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const saved = await createVisitEnquiry(parsed.data);
    await recordAnalyticsEvent({ event_type: "visit_enquiry", path: "/visit" });
    revalidatePath("/admin/visits");
    revalidatePath("/admin/analytics");

    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not submit visit enquiry. Please call us directly." },
      { status: 500 }
    );
  }
}
