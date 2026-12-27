import { NextResponse } from "next/server";
import { getSiteSettings } from "@/services/data-service";

function escapeVCard(val: string): string {
  return val.replace(/[\r\n]+/g, " ").replace(/[;,]/g, (m) => `\\${m}`);
}

export async function GET() {
  const settings = await getSiteSettings();
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(`${settings.business_name} - ${settings.contact_person}`)}`,
    `N:${escapeVCard(settings.contact_person)};;;;`,
    `ORG:${escapeVCard(settings.business_name)}`,
    `TEL;TYPE=CELL,VOICE:${settings.phone_e164}`,
    ...(settings.email ? [`EMAIL:${escapeVCard(settings.email)}`] : []),
    `ADR;TYPE=WORK:;;${escapeVCard(settings.address)};;;;`,
    `NOTE:${escapeVCard(settings.hero_tagline_mr)}`,
    "END:VCARD",
  ];

  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="trilochan-rcc.vcf"',
      "Cache-Control": "no-store",
    },
  });
}
