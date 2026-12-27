"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Info, MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface CheckResult {
  ok: boolean;
  serviceable?: boolean | null;
  pincode?: string;
  area?: string;
  estimated_note?: string | null;
  message?: string;
  error?: string;
}

export function DeliveryChecker({
  whatsappNumber,
  phoneE164,
}: {
  whatsappNumber: string;
  phoneE164: string;
}) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, "").slice(0, 6);
    setPin(cleaned);
    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setResult({ ok: false, error: "Please enter a valid 6-digit Indian PIN code." });
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/delivery-check?pin=${encodeURIComponent(cleaned)}`);
      const data = (await res.json()) as CheckResult;
      setResult(data);
    } catch {
      setResult({
        ok: false,
        error: "Unable to check PIN code right now. Please call or WhatsApp us.",
      });
    } finally {
      setLoading(false);
    }
  };

  const waHref = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(
      pin.length === 6 ? `delivery availability to PIN code ${pin}` : "delivery availability"
    ),
    whatsappNumber
  );

  return (
    <div className="rounded-sm border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent-accessible">
          <Truck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-lg font-bold text-ink">
            Delivery Area Checker
          </h3>
          <p className="mt-1 text-sm text-ink-secondary">
            Enter your 6-digit PIN code to check configured serviceable areas.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="e.g. 401501"
            aria-label="Enter 6-digit PIN code"
            className="min-h-11 w-full rounded-sm border border-border-strong bg-canvas pl-10 pr-3 text-base text-ink sm:text-sm"
          />
        </div>
        <Button
          type="submit"
          variant="dark"
          size="md"
          disabled={loading}
          className="min-h-11 whitespace-nowrap font-sans text-sm tracking-normal normal-case"
        >
          {loading ? "Checking…" : "Check Availability"}
        </Button>
      </form>

      {result ? (
        <div
          role="status"
          className={`mt-4 rounded-sm border p-3.5 text-sm leading-6 ${
            !result.ok
              ? "border-red-300 bg-red-50 text-red-900"
              : result.serviceable === true
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-border-strong bg-canvas text-ink-secondary"
          }`}
        >
          <div className="flex items-start gap-2">
            {result.ok && result.serviceable === true ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1">
              <p>{result.ok ? result.message : result.error}</p>
              {result.estimated_note ? (
                <p className="mt-1 text-xs font-medium text-emerald-900">
                  Configured note: {result.estimated_note}
                </p>
              ) : null}
              {result.ok && result.serviceable !== true ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`tel:${phoneE164}`}
                    className={buttonClasses({
                      variant: "outline",
                      size: "sm",
                      className: "min-h-9 font-sans text-xs tracking-normal normal-case",
                    })}
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Call to Confirm
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({
                      variant: "primary",
                      size: "sm",
                      className: "min-h-9 font-sans text-xs tracking-normal normal-case",
                    })}
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Ask on WhatsApp
                  </a>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
