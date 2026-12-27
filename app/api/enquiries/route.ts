import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { enquirySchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/security";
import { createEnquiry } from "@/services/data-service";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local-client";

    const rate = checkRateLimit(`enquiry:${ip}`, {
      maxRequests: 6,
      windowMs: 10 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Too many enquiries submitted. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid form data.";
      return NextResponse.json(
        { ok: false, error: firstIssue },
        { status: 400 }
      );
    }

    // Silent drop if honeypot was populated by a bot
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const saved = await createEnquiry(parsed.data);
    revalidatePath("/admin");
    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/bulk-orders");

    return NextResponse.json(
      { ok: true, id: saved.id, reference_code: saved.reference_code },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to submit your enquiry right now. Please call us directly.",
      },
      { status: 500 }
    );
  }
}
