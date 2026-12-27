import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { QuoteBagDrawer } from "@/features/quote-bag/QuoteBagDrawer";
import { getSiteSettings } from "@/services/data-service";

export default async function MarketingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader settings={settings} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {/* Keeps footer and forms clear of MobileActionBar on phones */}
      <div className="pb-18 md:pb-0">
        <SiteFooter settings={settings} />
      </div>
      <FloatingWhatsApp whatsappNumber={settings.whatsapp_number} />
      <MobileActionBar
        phoneE164={settings.phone_e164}
        whatsappNumber={settings.whatsapp_number}
      />
      <QuoteBagDrawer whatsappNumber={settings.whatsapp_number} />
    </div>
  );
}
