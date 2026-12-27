"use client";

import { ClipboardList, MessageCircle } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingWhatsApp({ whatsappNumber }: { whatsappNumber: string }) {
  const { t } = useLanguage();
  const { totalCount, openDrawer } = useQuoteBag();
  const href = buildWhatsAppUrl(buildGeneralEnquiryMessage(), whatsappNumber);

  function trackClick() {
    try {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_type: "whatsapp_click", path: "floating" }),
        keepalive: true,
      });
    } catch {
      // Ignore
    }
  }

  return (
    <div className="no-print fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-2 md:flex">
      {totalCount > 0 ? (
        <button
          type="button"
          onClick={openDrawer}
          className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-accent-accessible bg-surface px-4 text-xs font-semibold text-ink shadow-md transition-colors hover:bg-accent-soft"
        >
          <ClipboardList className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
          <span>
            {t.common.basket} ({totalCount})
          </span>
        </button>
      ) : null}

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={trackClick}
        aria-label={t.common.enquireWhatsApp}
        className="inline-flex min-h-12 items-center gap-2 rounded-sm bg-accent-accessible px-4 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-accent-hover"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span>{t.common.enquireWhatsApp}</span>
      </a>
    </div>
  );
}
