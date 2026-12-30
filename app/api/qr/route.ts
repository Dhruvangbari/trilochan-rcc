import { NextResponse, type NextRequest } from "next/server";
import QRCode from "qrcode";
import { sanitizeSafeUrl } from "@/lib/security";
import { siteConfig } from "@/config/site";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("data")?.trim() ?? siteConfig.siteUrl;
  const safe = sanitizeSafeUrl(raw, false) ?? siteConfig.siteUrl;

  try {
    const svg = await QRCode.toString(safe, {
      type: "svg",
      margin: 1,
      width: 320,
      color: { dark: "#17191C", light: "#FFFFFF" },
    });

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not generate QR code." }, { status: 400 });
  }
}
