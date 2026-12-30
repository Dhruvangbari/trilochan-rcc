"use client";

import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { publicNavItems } from "@/config/navigation";
import { useLanguage } from "@/hooks/useLanguage";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { pickLocalized } from "@/lib/utils/format";
import type { SiteSettings } from "@/types/database";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { t, locale } = useLanguage();
  const address = pickLocalized(
    locale,
    settings.address,
    settings.address_mr,
    settings.address_hi
  );
  const waUrl = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(),
    settings.whatsapp_number
  );

  return (
    <footer className="no-print border-t border-border bg-surface-inverse text-ink-inverse">
      <div className="container-site py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 bg-accent" aria-hidden="true" />
              <span className="font-display text-xl font-bold text-white">
                {settings.business_name}
              </span>
            </div>
            <p className="mt-1 font-devanagari text-sm text-ink-inverse-muted">
              {settings.business_name_mr}
            </p>
            <p className="mt-4 font-devanagari text-base text-white">
              “{settings.hero_tagline_mr}”
            </p>
            <p className="mt-3 max-w-md text-sm leading-6 text-ink-inverse-muted">
              {settings.footer_note || t.footer.noteDefault}
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-ink-inverse-muted uppercase">
              {t.footer.quickLinks}
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {publicNavItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                  >
                    {t.nav[item.labelKey]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/visit"
                  className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                >
                  Plan Your Visit
                </Link>
              </li>
              <li>
                <Link
                  href="/virtual-tour"
                  className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                >
                  360° Virtual Tour
                </Link>
              </li>
              <li>
                <Link
                  href="/garden-studio"
                  className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                >
                  Garden Design Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/videos"
                  className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                >
                  Video Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/compare"
                  className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                >
                  Size Comparison
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogue"
                  className="inline-flex min-h-8 items-center text-ink-inverse hover:text-accent"
                >
                  {t.common.downloadCatalogue}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="inline-flex min-h-8 items-center gap-1 text-xs text-ink-inverse-muted hover:text-white"
                >
                  {t.footer.adminLink}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-xs font-semibold tracking-wider text-ink-inverse-muted uppercase">
              {t.footer.contactTitle}
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <span className="font-medium text-white">{settings.contact_person}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <a href={`tel:${settings.phone_e164}`} className="hover:text-accent">
                  {settings.phone_display}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                >
                  {t.common.enquireWhatsApp} ({settings.phone_display})
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="leading-6 text-ink-inverse-muted">{address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-charcoal-700 pt-6 text-xs text-ink-inverse-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.business_name}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/quotation-terms" className="hover:text-white">
              Quotation Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
