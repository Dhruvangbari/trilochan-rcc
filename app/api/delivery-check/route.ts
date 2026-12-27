import { NextResponse, type NextRequest } from "next/server";
import { getSiteSettings } from "@/services/data-service";

export async function GET(request: NextRequest) {
  const pin = request.nextUrl.searchParams.get("pin")?.trim() ?? "";

  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid 6-digit Indian PIN code." },
      { status: 400 }
    );
  }

  const settings = await getSiteSettings();
  const configured = settings.serviceable_pincodes ?? [];
  const match = configured.find((entry) => entry.pincode.trim() === pin);

  if (configured.length === 0) {
    return NextResponse.json({
      ok: true,
      serviceable: null,
      pincode: pin,
      message:
        "Delivery areas have not been configured online yet. Please call or WhatsApp us to confirm delivery availability for your PIN code.",
    });
  }

  if (match) {
    return NextResponse.json({
      ok: true,
      serviceable: true,
      pincode: pin,
      area: match.area,
      estimated_note: match.estimated_note ?? null,
      message: `Delivery may be available for ${match.area} (${pin}). Final scheduling and charges are confirmed on enquiry.`,
    });
  }

  return NextResponse.json({
    ok: true,
    serviceable: false,
    pincode: pin,
    message:
      "This PIN code is not currently listed in our configured service areas. Please call or WhatsApp us to check special transport availability.",
  });
}
