"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { enquirySchema, type EnquiryInput } from "@/lib/validation/schemas";
import { useLanguage } from "@/hooks/useLanguage";
import { Button, buttonClasses } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface EnquiryFormProps {
  defaultProductId?: string;
  defaultProductName?: string;
  defaultMessage?: string;
  whatsappNumber: string;
  sourcePage?: string;
  tone?: "light" | "dark";
}

export function EnquiryForm({
  defaultProductId,
  defaultProductName = "",
  defaultMessage = "",
  whatsappNumber,
  sourcePage = "/",
  tone = "light",
}: EnquiryFormProps) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedProduct, setSubmittedProduct] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      full_name: "",
      mobile: "",
      email: "",
      product_id: defaultProductId ?? null,
      product_name: defaultProductName,
      quantity: "",
      message: defaultMessage,
      source_page: sourcePage,
      website: "",
    },
  });

  const isDark = tone === "dark";
  const labelClass = isDark
    ? "mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-ink-inverse-muted uppercase"
    : "mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase";
  const inputClass = isDark
    ? "w-full rounded-[2px] border border-charcoal-700 bg-charcoal-800/80 px-3.5 py-2.5 text-base sm:text-sm text-concrete-50 placeholder:text-industrial-light/60 focus:border-accent focus:outline-none"
    : "w-full rounded-[2px] border border-border-strong bg-surface px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none";

  async function onSubmit(values: EnquiryInput) {
    setServerError(null);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        reference_code?: string;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        const msg = result.error || t.form.errorFallback;
        setServerError(msg);
        showToast(msg, "error");
        return;
      }
      setSubmittedProduct(values.product_name);
      setReferenceCode(result.reference_code ?? null);
      showToast(
        result.reference_code
          ? `Enquiry submitted! Ref: ${result.reference_code}`
          : "Enquiry submitted successfully!",
        "success"
      );
      reset({
        full_name: "",
        mobile: "",
        email: "",
        product_id: defaultProductId ?? null,
        product_name: defaultProductName,
        quantity: "",
        message: "",
        source_page: sourcePage,
        website: "",
      });
    } catch {
      setServerError(t.form.errorFallback);
    }
  }

  if (submittedProduct) {
    const waHref = buildWhatsAppUrl(
      buildProductEnquiryMessage({ productName: submittedProduct }),
      whatsappNumber
    );
    return (
      <div
        role="status"
        className={
          isDark
            ? "border border-emerald-700/60 bg-charcoal-800 p-8 text-concrete-50"
            : "border border-emerald-800/20 bg-status-available-bg p-8 text-ink"
        }
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-display text-xl font-semibold">
              {t.form.successTitle}
            </h3>
            <p className="mt-2 text-sm leading-6 opacity-90">
              {t.form.successBody}
            </p>
            {referenceCode ? (
              <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-sm border border-emerald-700/30 bg-surface px-3 py-1.5 text-xs text-ink">
                <span>Tracking Reference:</span>
                <strong className="font-mono text-accent-accessible">{referenceCode}</strong>
                <a href="/track" className="underline hover:text-accent-accessible">
                  Track status
                </a>
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "primary", size: "sm" })}
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {t.common.enquireWhatsApp}
              </a>
              <Button
                type="button"
                variant={isDark ? "outlineLight" : "outline"}
                size="sm"
                onClick={() => setSubmittedProduct(null)}
              >
                {t.form.submit}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {/* Anti-spam honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${sourcePage}`}>Website</label>
        <input
          id={`website-${sourcePage}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`full_name-${sourcePage}`} className={labelClass}>
            {t.form.fullName} *
          </label>
          <input
            id={`full_name-${sourcePage}`}
            type="text"
            autoComplete="name"
            placeholder={t.form.fullNamePlaceholder}
            aria-invalid={Boolean(errors.full_name)}
            className={inputClass}
            {...register("full_name")}
          />
          {errors.full_name ? (
            <p className="mt-1 text-xs text-accent">{errors.full_name.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`mobile-${sourcePage}`} className={labelClass}>
            {t.form.mobile} *
          </label>
          <input
            id={`mobile-${sourcePage}`}
            type="tel"
            autoComplete="tel"
            placeholder={t.form.mobilePlaceholder}
            aria-invalid={Boolean(errors.mobile)}
            className={inputClass}
            {...register("mobile")}
          />
          {errors.mobile ? (
            <p className="mt-1 text-xs text-accent">{errors.mobile.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`email-${sourcePage}`} className={labelClass}>
            {t.form.email}
          </label>
          <input
            id={`email-${sourcePage}`}
            type="email"
            autoComplete="email"
            placeholder={t.form.emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
            className={inputClass}
            {...register("email")}
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-accent">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`quantity-${sourcePage}`} className={labelClass}>
            {t.form.quantity}
          </label>
          <input
            id={`quantity-${sourcePage}`}
            type="text"
            placeholder={t.form.quantityPlaceholder}
            className={inputClass}
            {...register("quantity")}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`product_name-${sourcePage}`} className={labelClass}>
          {t.form.productRequirement} *
        </label>
        <input
          id={`product_name-${sourcePage}`}
          type="text"
          placeholder={t.form.productPlaceholder}
          aria-invalid={Boolean(errors.product_name)}
          className={inputClass}
          {...register("product_name")}
        />
        {errors.product_name ? (
          <p className="mt-1 text-xs text-accent">{errors.product_name.message}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor={`message-${sourcePage}`} className={labelClass}>
          {t.form.message} *
        </label>
        <textarea
          id={`message-${sourcePage}`}
          rows={4}
          placeholder={t.form.messagePlaceholder}
          aria-invalid={Boolean(errors.message)}
          className={inputClass}
          {...register("message")}
        />
        {errors.message ? (
          <p className="mt-1 text-xs text-accent">{errors.message.message}</p>
        ) : null}
      </div>

      {serverError ? (
        <div
          role="alert"
          className="border border-accent/40 bg-terracotta-100 px-4 py-3 text-xs text-terracotta-700"
        >
          {serverError}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" disabled={isSubmitting} size="lg">
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          {isSubmitting ? t.form.submitting : t.form.submit}
        </Button>
      </div>
    </form>
  );
}
