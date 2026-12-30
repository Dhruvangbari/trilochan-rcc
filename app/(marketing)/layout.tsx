import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { BrandedLoader } from "@/components/ui/BrandedLoader";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { ServiceWorkerRegister } from "@/components/ui/ServiceWorkerRegister";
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
      <BrandedLoader />
      <ServiceWorkerRegister />
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <SiteHeader settings={settings} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {/* Keeps footer and forms clear of MobileActionBar on phones */}
      <div className="pb-18 md:pb-0">
        <SiteFooter settings={settings} />
      </div>
      <ScrollToTop />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp_number} />
      <MobileActionBar
        phoneE164={settings.phone_e164}
        whatsappNumber={settings.whatsapp_number}
        mapsUrl={settings.google_maps_url}
      />
      <QuoteBagDrawer whatsappNumber={settings.whatsapp_number} />
    </div>
  );
}
