"use client";

import Link from "next/link";
import { LayoutGrid, MessageCircle, Phone } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

/**
 * Simple mobile bottom action bar: Call, Products, WhatsApp.
 * Clears iOS safe-area insets. MarketingLayout provides bottom padding so
 * this bar never covers footer links or form buttons.
 */
export function MobileActionBar({
  phoneE164,
  whatsappNumber,
}: {
  phoneE164: string;
  whatsappNumber: string;
}) {
  const { t } = useLanguage();
  const waHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(), whatsappNumber);

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-safe shadow-[0_-4px_16px_rgba(17,19,23,0.08)] md:hidden">
      <div className="grid grid-cols-3 divide-x divide-border">
        <a
          href={`tel:${phoneE164}`}
          className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs font-medium text-ink active:bg-surface-muted"
        >
          <Phone className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
          <span>{t.common.callNow}</span>
        </a>

        <Link
          href="/products"
          className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs font-medium text-ink active:bg-surface-muted"
        >
          <LayoutGrid className="h-4 w-4 text-ink" aria-hidden="true" />
          <span>{t.nav.products}</span>
        </Link>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-15 flex-col items-center justify-center gap-0.5 bg-accent-accessible text-xs font-semibold text-white active:bg-accent-hover"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>{t.common.enquireWhatsApp}</span>
        </a>
      </div>
    </div>
  );
}
