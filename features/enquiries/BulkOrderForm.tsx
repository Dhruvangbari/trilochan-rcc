"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { enquirySchema, type EnquiryInput } from "@/lib/validation/schemas";
import { Button, buttonClasses } from "@/components/ui/Button";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const CUSTOMER_TYPES = [
  "Builder",
  "Contractor",
  "Housing Society",
  "Industrial Customer",
  "Landscaper",
  "Local Business",
];

export function BulkOrderForm({ whatsappNumber }: { whatsappNumber: string }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      enquiry_type: "bulk",
      customer_type: "Builder",
      company_name: "",
      full_name: "",
      mobile: "",
      email: "",
      product_name: "",
      quantity: "",
      project_location: "",
      expected_delivery_date: "",
      message: "",
      source_page: "bulk-order",
      website: "",
    },
  });

  const inputClass =
    "min-h-11 w-full rounded-[2px] border border-border-strong bg-surface px-3.5 py-2 text-base text-ink placeholder:text-ink-muted/75 focus:border-ink focus:outline-none sm:text-sm";
  const labelClass = "mb-1 block text-xs font-medium text-ink-secondary";

  async function onSubmit(values: EnquiryInput) {
    setServerError(null);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, enquiry_type: "bulk" }),
      });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        setServerError(result.error || "Could not submit bulk order enquiry.");
        return;
      }
      setSubmittedSummary(`${values.product_name}${values.quantity ? ` (${values.quantity})` : ""}`);
      reset();
    } catch {
      setServerError("Network error. Please call +91 9503920884 directly.");
    }
  }

  if (submittedSummary) {
    return (
      <div
        role="status"
        className="border border-emerald-700/30 bg-status-available-bg p-6 text-ink sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <h3 className="font-display text-xl font-bold">
              Bulk enquiry received
            </h3>
            <p className="mt-2 text-sm leading-6 text-ink-secondary">
              Thank you. Your bulk requirement has been recorded securely for
              review by S.K. Gharat. You can also follow up directly on WhatsApp.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  buildGeneralEnquiryMessage(`bulk order for ${submittedSummary}`),
                  whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "primary", size: "md", className: "min-h-11" })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Follow Up on WhatsApp
              </a>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubmittedSummary(null)}
                className="min-h-11"
              >
                Send Another Bulk Enquiry
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="bulk-website">Website</label>
        <input id="bulk-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bulk-ctype" className={labelClass}>Customer Type</label>
          <select id="bulk-ctype" className={inputClass} {...register("customer_type")}>
            {CUSTOMER_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="bulk-company" className={labelClass}>Company / Society Name (Optional)</label>
          <input id="bulk-company" type="text" placeholder="e.g., ABC Builders / Green Society" className={inputClass} {...register("company_name")} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bulk-name" className={labelClass}>Contact Person Name *</label>
          <input id="bulk-name" type="text" autoComplete="name" placeholder="Full name" className={inputClass} {...register("full_name")} />
          {errors.full_name ? <p className="mt-1 text-xs text-accent-accessible">{errors.full_name.message}</p> : null}
        </div>
        <div>
          <label htmlFor="bulk-mobile" className={labelClass}>Mobile Number *</label>
          <input id="bulk-mobile" type="tel" autoComplete="tel" placeholder="+91 XXXXX XXXXX" className={inputClass} {...register("mobile")} />
          {errors.mobile ? <p className="mt-1 text-xs text-accent-accessible">{errors.mobile.message}</p> : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bulk-product" className={labelClass}>Product Requirements *</label>
          <input id="bulk-product" type="text" placeholder="e.g., RCC compound walls, benches, pots" className={inputClass} {...register("product_name")} />
          {errors.product_name ? <p className="mt-1 text-xs text-accent-accessible">{errors.product_name.message}</p> : null}
        </div>
        <div>
          <label htmlFor="bulk-qty" className={labelClass}>Required Quantity</label>
          <input id="bulk-qty" type="text" placeholder="e.g., 200 ft wall / 50 pots" className={inputClass} {...register("quantity")} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bulk-location" className={labelClass}>Project Location</label>
          <input id="bulk-location" type="text" placeholder="e.g., Boisar East, Palghar" className={inputClass} {...register("project_location")} />
        </div>
        <div>
          <label htmlFor="bulk-date" className={labelClass}>Expected Delivery Date (Optional)</label>
          <input id="bulk-date" type="date" className={inputClass} {...register("expected_delivery_date")} />
        </div>
      </div>

      <div>
        <label htmlFor="bulk-message" className={labelClass}>Additional Instructions *</label>
        <textarea id="bulk-message" rows={4} placeholder="Share sizes, colour preferences, site access notes, or timeline…" className={inputClass} {...register("message")} />
        {errors.message ? <p className="mt-1 text-xs text-accent-accessible">{errors.message.message}</p> : null}
      </div>

      {serverError ? (
        <div role="alert" className="border border-accent/40 bg-terracotta-100 px-4 py-3 text-xs text-terracotta-700">
          {serverError}
        </div>
      ) : null}

      <Button type="submit" disabled={isSubmitting} size="lg" className="min-h-12 w-full sm:w-auto">
        <Send className="h-4 w-4" aria-hidden="true" />
        {isSubmitting ? "Submitting…" : "Submit Bulk Enquiry"}
      </Button>
    </form>
  );
}
