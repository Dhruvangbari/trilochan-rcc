"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock, MessageCircle, Search, ShieldCheck } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";
import {
  formatDate,
  getTrackingStatusLabel,
  TRACKING_STATUS_ORDER,
} from "@/lib/utils/format";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface TrackingData {
  reference_code: string;
  enquiry_type: string;
  tracking_status: string;
  product_name: string;
  created_at: string;
  updated_at: string;
}

export function EnquiryTrackerClient({
  whatsappNumber,
}: {
  whatsappNumber: string;
}) {
  const [refCode, setRefCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<TrackingData | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = refCode.trim().toUpperCase();
    if (trimmed.length < 4) {
      setError("Please enter your enquiry reference number (e.g. TRCC-2026-AB12).");
      return;
    }

    setLoading(true);
    setError(null);
    setRecord(null);
    try {
      const res = await fetch(`/api/enquiries/track?ref=${encodeURIComponent(trimmed)}`);
      const json = (await res.json()) as {
        ok: boolean;
        data?: TrackingData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error || "Reference number not found.");
      } else {
        setRecord(json.data);
      }
    } catch {
      setError("Could not check status right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = record
    ? Math.max(
        0,
        TRACKING_STATUS_ORDER.indexOf(
          record.tracking_status as (typeof TRACKING_STATUS_ORDER)[number]
        )
      )
    : -1;

  const waHref = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(
      record ? `status update for reference ${record.reference_code}` : "my enquiry status"
    ),
    whatsappNumber
  );

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-sm border border-border bg-surface p-5 sm:p-7"
      >
        <label
          htmlFor="track-ref-input"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Enquiry Reference Number
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="track-ref-input"
              type="text"
              value={refCode}
              onChange={(e) => setRefCode(e.target.value.toUpperCase())}
              placeholder="e.g. TRCC-2026-AB12"
              className="min-h-12 w-full rounded-sm border border-border-strong bg-canvas pl-10 pr-3 font-mono text-base uppercase text-ink sm:text-sm"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="min-h-12 whitespace-nowrap font-sans text-sm tracking-normal normal-case"
          >
            {loading ? "Checking…" : "Track Status"}
          </Button>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent-accessible" aria-hidden="true" />
          For your privacy, personal details (name, phone, email, address) are never displayed here.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-sm border border-red-300 bg-red-50 p-3.5 text-sm text-red-900"
          >
            {error}
          </div>
        ) : null}
      </form>

      {record ? (
        <div className="rounded-sm border border-border bg-surface p-5 sm:p-7">
          <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs font-semibold text-accent-accessible">
                {record.reference_code}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-ink">
                {getTrackingStatusLabel(record.tracking_status)}
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Product / Requirement: <strong className="text-ink">{record.product_name}</strong>
              </p>
            </div>
            <div className="text-xs text-ink-muted sm:text-right">
              <p>Submitted: {formatDate(record.created_at)}</p>
              <p className="mt-0.5">Last updated: {formatDate(record.updated_at)}</p>
            </div>
          </div>

          {/* 8-stage progress stepper */}
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRACKING_STATUS_ORDER.map((step, idx) => {
              const done = idx < currentIdx;
              const active = idx === currentIdx;
              return (
                <li
                  key={step}
                  className={`flex items-start gap-2.5 rounded-sm border p-3 text-xs ${
                    active
                      ? "border-accent-accessible bg-accent-soft text-ink"
                      : done
                        ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                        : "border-border bg-canvas text-ink-muted"
                  }`}
                >
                  {done || active ? (
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? "text-accent-accessible" : "text-emerald-700"
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  )}
                  <span className={active ? "font-bold" : "font-medium"}>
                    {idx + 1}. {getTrackingStatusLabel(step)}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-xs text-ink-muted">
              Only genuine status updates entered by our team appear here.
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "outline",
                size: "sm",
                className: "min-h-10 font-sans text-xs tracking-normal normal-case",
              })}
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Follow Up on WhatsApp
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
