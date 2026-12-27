"use client";

import { Clock, MapPin, MessageCircle, Navigation, Phone, User } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { ContactQuickTools } from "@/components/ui/ContactQuickTools";
import { EnquiryForm } from "@/features/enquiries/EnquiryForm";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/database";

export function ContactContent({
  settings,
  initialProduct = "",
  initialMessage = "",
}: {
  settings: SiteSettings;
  initialProduct?: string;
  initialMessage?: string;
}) {
  const { t, locale } = useLanguage();
  const address = pickLocalized(
    locale,
    settings.address,
    settings.address_mr,
    settings.address_hi
  );
  const waHref = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(initialProduct || undefined),
    settings.whatsapp_number
  );

  return (
    <div className="container-site pb-20 pt-10 sm:pt-14">
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-accent-accessible uppercase">
          {settings.business_name} · Boisar East
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">
          {t.contact.title}
        </h1>
        <p className="mt-5 text-base leading-7 text-ink-secondary">
          {t.contact.subtitle}
        </p>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-12">
        {/* Direct contact + map */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-border-strong bg-surface p-7">
            <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase">
              {t.contact.directHeading}
            </h2>
            <dl className="mt-5 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                    {t.home.contactPersonLabel}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {settings.contact_person}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                    {t.home.phoneLabel}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    <a
                      href={`tel:${settings.phone_e164}`}
                      className="hover:text-accent-accessible"
                    >
                      {settings.phone_display}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                    {t.home.addressLabel}
                  </dt>
                  <dd className="mt-0.5 font-medium leading-6 text-ink">
                    {address}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                    {t.home.hoursLabel}
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">
                    {settings.working_hours || t.home.hoursFallback}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <a
                href={`tel:${settings.phone_e164}`}
                className={buttonClasses({ variant: "dark", size: "md" })}
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {t.common.callNow}
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "primary", size: "md" })}
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp
              </a>
            </div>

            <div className="mt-5 border-t border-border pt-5">
              <ContactQuickTools
                phoneDisplay={settings.phone_display}
                phoneE164={settings.phone_e164}
              />
            </div>
          </div>

          <div className="border border-border bg-surface-inverse p-6 text-concrete-50">
            <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-inverse-muted uppercase">
              {t.contact.mapHeading}
            </h2>
            {settings.google_maps_embed_url ? (
              <div className="mt-4 aspect-[4/3] overflow-hidden border border-charcoal-700">
                <iframe
                  title="Trilochan RCC Map"
                  src={settings.google_maps_embed_url}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
            ) : (
              <p className="mt-3 text-xs leading-5 text-ink-inverse-muted">
                {t.contact.mapNote}
              </p>
            )}
            <a
              href={settings.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "outlineLight",
                size: "sm",
                className: "mt-5 w-full",
              })}
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              {t.home.directionsCta}
            </a>
          </div>
        </div>

        {/* Enquiry form */}
        <div className="border border-border-strong bg-surface p-6 sm:p-10 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-ink">
            {t.contact.formHeading}
          </h2>
          <div className="mt-6">
            <EnquiryForm
              whatsappNumber={settings.whatsapp_number}
              defaultProductName={initialProduct}
              defaultMessage={initialMessage}
              sourcePage="contact"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
