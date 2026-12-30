"use client";

import { useState, type FormEvent } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  QrCode,
  Send,
} from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ContactQuickTools } from "@/components/ui/ContactQuickTools";
import { useToast } from "@/hooks/useToast";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function VisitPlannerClient({
  phoneDisplay,
  phoneE164,
  whatsappNumber,
  address,
  mapsUrl,
  workingHours,
  openStatus,
}: {
  phoneDisplay: string;
  phoneE164: string;
  whatsappNumber: string;
  address: string;
  mapsUrl: string;
  workingHours: string | null;
  openStatus: { isOpen: boolean; label: string } | null;
}) {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [products, setProducts] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const qrUrl = `/api/qr?data=${encodeURIComponent(mapsUrl)}`;

  const waMessage = [
    "Hello Trilochan RCC,",
    "",
    "I would like to plan a visit to your Boisar East shop:",
    fullName ? `- Name: ${fullName}` : null,
    preferredDate ? `- Preferred date: ${preferredDate}` : null,
    preferredTime ? `- Preferred time: ${preferredTime}` : null,
    products ? `- Products to inspect: ${products}` : null,
    message ? `- Note: ${message}` : null,
    "",
    "Please confirm if this time works for visiting your shop.",
  ]
    .filter((l): l is string => l !== null)
    .join("\n");

  const waHref = buildWhatsAppUrl(waMessage, whatsappNumber);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/visit-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          preferred_date: preferredDate,
          preferred_time: preferredTime,
          products_to_inspect: products,
          message,
          website: "",
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        const msg = json.error || "Could not submit visit enquiry.";
        setError(msg);
        showToast(msg, "error");
        return;
      }
      setSubmitted(true);
      showToast("Visit enquiry sent! S.K. Gharat will confirm shortly.", "success");
    } catch {
      setError("Network error. Please call us directly.");
      showToast("Network error during submission.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Verified Shop Info + QR Code */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-sm border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">Shop Details</h2>
            {openStatus ? (
              <span
                className={`rounded-sm px-2.5 py-1 text-xs font-semibold ${
                  openStatus.isOpen
                    ? "bg-status-available-bg text-status-available-ink"
                    : "bg-status-order-bg text-status-order-ink"
                }`}
              >
                {openStatus.label}
              </span>
            ) : null}
          </div>

          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
              <div>
                <dt className="text-xs text-ink-muted">Address</dt>
                <dd className="font-medium text-ink">{address}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
              <div>
                <dt className="text-xs text-ink-muted">Owner Contact (S.K. Gharat)</dt>
                <dd>
                  <a href={`tel:${phoneE164}`} className="font-semibold text-ink hover:text-accent-accessible">
                    {phoneDisplay}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
              <div>
                <dt className="text-xs text-ink-muted">Working Hours</dt>
                <dd className="text-ink-secondary">
                  {workingHours || "Please call ahead to confirm today's shop timings."}
                </dd>
              </div>
            </div>
          </dl>

          <p className="mt-5 rounded-sm border border-border bg-canvas p-3 text-xs leading-5 text-ink-secondary">
            Trilochan RCC is a physical shop. We do <strong>not</strong> offer
            delivery services or online checkout — visit us to inspect real
            products and finishes directly.
          </p>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "dark",
                size: "md",
                className: "min-h-11 flex-1 font-sans text-sm tracking-normal normal-case",
              })}
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Get Directions
            </a>
            <a
              href={`tel:${phoneE164}`}
              className={buttonClasses({
                variant: "outline",
                size: "md",
                className: "min-h-11 flex-1 font-sans text-sm tracking-normal normal-case",
              })}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call Owner
            </a>
          </div>

          <div className="mt-5">
            <ContactQuickTools phoneDisplay={phoneDisplay} phoneE164={phoneE164} />
          </div>
        </div>

        {/* Shop Location QR Code */}
        <div className="flex flex-col items-center rounded-sm border border-border bg-surface p-6 text-center">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent-accessible">
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Shop Location QR Code
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl}
            alt="QR code linking to Trilochan RCC Google Maps directions"
            width={180}
            height={180}
            className="mt-4 h-44 w-44 rounded-sm border border-border bg-white p-2"
          />
          <p className="mt-3 text-xs text-ink-muted">
            Scan with any smartphone camera to open Google Maps directions.
          </p>
          <a
            href={qrUrl}
            download="trilochan-rcc-location-qr.svg"
            className={buttonClasses({
              variant: "outline",
              size: "sm",
              className: "mt-4 min-h-10 font-sans text-xs tracking-normal normal-case",
            })}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download QR Code
          </a>
        </div>
      </div>

      {/* Right: Optional Plan Your Visit Enquiry Form */}
      <div className="rounded-sm border border-border bg-surface p-6 lg:col-span-7">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent-accessible">
          <Calendar className="h-4 w-4" aria-hidden="true" />
          Optional Visit Enquiry
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-ink">
          Let Us Know When You Plan to Visit
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
          Submitting this form sends a <strong>visit enquiry</strong> — it is{" "}
          <strong>not a confirmed appointment</strong> until confirmed by S.K.
          Gharat via call or WhatsApp.
        </p>

        {submitted ? (
          <div
            role="status"
            className="mt-6 rounded-sm border border-emerald-300 bg-status-available-bg p-6 text-ink"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-bold">Visit Enquiry Received</h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
                  Thank you! Please note your visit is not yet confirmed. You
                  can also tap below to share the details directly on WhatsApp.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({ variant: "primary", size: "md" })}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Confirm on WhatsApp
                  </a>
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Enquiry
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-ink-secondary">
                Your Name *
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
                />
              </label>
              <label className="block text-xs font-semibold text-ink-secondary">
                Mobile Number *
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91..."
                  className="mt-1 min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
                />
              </label>
              <label className="block text-xs font-semibold text-ink-secondary">
                Preferred Visit Date
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
                />
              </label>
              <label className="block text-xs font-semibold text-ink-secondary">
                Preferred Time
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
                >
                  <option value="">Any convenient time</option>
                  <option value="Morning (9 AM – 12 PM)">Morning (9 AM – 12 PM)</option>
                  <option value="Afternoon (12 PM – 4 PM)">Afternoon (12 PM – 4 PM)</option>
                  <option value="Evening (4 PM – 7 PM)">Evening (4 PM – 7 PM)</option>
                </select>
              </label>
            </div>

            <label className="block text-xs font-semibold text-ink-secondary">
              Products You Want to Inspect
              <input
                type="text"
                value={products}
                onChange={(e) => setProducts(e.target.value)}
                placeholder="e.g. Cement pots, garden benches, compound wall designs"
                className="mt-1 min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
              />
            </label>

            <label className="block text-xs font-semibold text-ink-secondary">
              Additional Requirements (optional)
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Any specific design, size, or quantity questions…"
                className="mt-1 w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
              />
            </label>

            {error ? (
              <div role="alert" className="rounded-sm border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                {error}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? "Sending…" : "Send Visit Enquiry"}
              </Button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 font-sans text-sm tracking-normal normal-case",
                })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send via WhatsApp
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
