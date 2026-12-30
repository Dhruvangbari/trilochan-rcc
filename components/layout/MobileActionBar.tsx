"use client";

import { MessageCircle, Navigation, Phone } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

function pingEvent(eventType: "call_click" | "whatsapp_click" | "directions_click") {
  try {
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: eventType, path: window.location.pathname, device_type: "mobile" }),
    });
  } catch {
    // Non-blocking
  }
}

/**
 * Mobile bottom action bar: Call, Directions, WhatsApp.
 * Clears iOS safe-area insets.
 */
export function MobileActionBar({
  phoneE164,
  whatsappNumber,
  mapsUrl,
}: {
  phoneE164: string;
  whatsappNumber: string;
  mapsUrl: string;
}) {
  const { t } = useLanguage();
  const waHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(), whatsappNumber);

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-safe shadow-[0_-4px_16px_rgba(17,19,23,0.08)] md:hidden">
      <div className="grid grid-cols-3 divide-x divide-border">
        <a
          href={`tel:${phoneE164}`}
          onClick={() => pingEvent("call_click")}
          className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs font-medium text-ink active:bg-surface-muted"
        >
          <Phone className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
          <span>{t.common.callNow}</span>
        </a>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => pingEvent("directions_click")}
          className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs font-medium text-ink active:bg-surface-muted"
        >
          <Navigation className="h-4 w-4 text-ink" aria-hidden="true" />
          <span>Directions</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => pingEvent("whatsapp_click")}
          className="flex min-h-15 flex-col items-center justify-center gap-0.5 bg-accent-accessible text-xs font-semibold text-white active:bg-accent-hover"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>{t.common.enquireWhatsApp}</span>
        </a>
      </div>
    </div>
  );
}
