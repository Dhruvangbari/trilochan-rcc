import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/security";
import { analyticsEventSchema } from "@/lib/validation/schemas";
import { recordAnalyticsEvent } from "@/services/data-service";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local-client";

    const rate = checkRateLimit(`analytics:${ip}`, {
      maxRequests: 60,
      windowMs: 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = (await request.json()) as unknown;
    const parsed = analyticsEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await recordAnalyticsEvent(parsed.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
