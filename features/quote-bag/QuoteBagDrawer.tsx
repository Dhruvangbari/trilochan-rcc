"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  ClipboardList,
  Link2,
  MessageCircle,
  Printer,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useQuoteBag } from "@/hooks/useQuoteBag";
import { useToast } from "@/hooks/useToast";
import { SafeImage } from "@/components/ui/SafeImage";
import { Button, buttonClasses } from "@/components/ui/Button";
import { buildBulkEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function QuoteBagDrawer({ whatsappNumber }: { whatsappNumber: string }) {
  const {
    items,
    isOpen,
    closeDrawer,
    updateQuantity,
    updateNotes,
    removeItem,
    clearBag,
  } = useQuoteBag();
  const [note, setNote] = useState("");
  const { showToast } = useToast();
  const [reqOpen, setReqOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [deliveryPref, setDeliveryPref] = useState("Inspect at Boisar East shop");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedRef, setSavedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeDrawer]);

  const waHref = buildWhatsAppUrl(
    buildBulkEnquiryMessage(
      items.map((item) => ({
        productName: item.productName,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        notes: item.notes,
      })),
      [
        projectLocation ? `Location: ${projectLocation}` : "",
        deliveryPref ? `Delivery: ${deliveryPref}` : "",
        note,
      ]
        .filter(Boolean)
        .join(" | "),
      savedRef
    ),
    whatsappNumber
  );

  const selectedSlugs = Array.from(new Set(items.map((i) => i.slug))).join(",");

  async function handleCopyShareLink() {
    const shareUrl = `${window.location.origin}/catalogue?items=${encodeURIComponent(selectedSlugs)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Shareable product list link copied!", "success");
    } catch {
      showToast("Could not copy automatically — open PDF List to share.", "info");
    }
  }
  const summaryText = items
    .map(
      (i) =>
        `${i.productName}${i.variantLabel ? ` (${i.variantLabel})` : ""} x ${
          i.quantity || "TBD"
        }${i.notes ? ` [${i.notes}]` : ""}`
    )
    .join("; ");

  async function handleSaveBasketRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiry_type: "quotation_basket",
          full_name: customerName,
          mobile: customerPhone,
          email: customerEmail,
          product_name: `Quotation Basket (${items.length} items)`,
          quantity: `${items.length} products`,
          project_location: projectLocation,
          delivery_preference: deliveryPref,
          message: `${summaryText}${note ? `\nNotes: ${note}` : ""}`,
          source_page: "quotation-basket",
          website: "",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reference_code?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setSubmitError(json.error || "Could not submit request. Please try again.");
      } else {
        setSavedRef(json.reference_code ?? "SAVED");
        setReqOpen(false);
      }
    } catch {
      setSubmitError("Could not submit quotation request right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-[110] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-charcoal-950/55"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Quotation Basket"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22 }}
            className="relative flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4 pt-safe">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="h-5 w-5 text-accent-accessible" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">
                    Visit Shortlist &amp; Enquiry
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {items.length} {items.length === 1 ? "product" : "products"} saved to inspect · No login needed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close basket"
                className="flex h-11 w-11 items-center justify-center border border-border-strong hover:border-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center border border-dashed border-border-strong bg-canvas px-5 py-12 text-center">
                  <ClipboardList className="h-7 w-7 text-ink-muted" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-semibold text-ink">
                    Your basket is empty
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                    Pick one or more products, enter quantities, and send a
                    combined enquiry on WhatsApp.
                  </p>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className={buttonClasses({
                      variant: "primary",
                      size: "md",
                      className: "mt-5 min-h-11",
                    })}
                  >
                    View Products
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="space-y-3 border border-border bg-canvas p-3.5"
                    >
                      <div className="flex gap-3">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-surface-muted">
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={closeDrawer}
                              className="text-sm font-semibold leading-snug text-ink hover:text-accent-accessible"
                            >
                              {item.productName}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.productName}`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center border border-border-strong bg-surface text-ink-muted hover:border-accent hover:text-accent-accessible"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {item.variantLabel ? (
                            <p className="mt-0.5 text-xs text-ink-muted">
                              Option: {item.variantLabel}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="block text-xs text-ink-secondary">
                          <span className="mb-1 block font-medium">Quantity</span>
                          <input
                            type="text"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.key, e.target.value)}
                            placeholder="e.g. 20 pcs"
                            className="min-h-10 w-full border border-border-strong bg-surface px-2.5 text-base text-ink sm:text-sm"
                          />
                        </label>
                        <label className="block text-xs text-ink-secondary">
                          <span className="mb-1 block font-medium">Size / Custom note</span>
                          <input
                            type="text"
                            value={item.notes ?? ""}
                            onChange={(e) => updateNotes(item.key, e.target.value)}
                            placeholder="Optional colour/size"
                            className="min-h-10 w-full border border-border-strong bg-surface px-2.5 text-base text-ink sm:text-sm"
                          />
                        </label>
                      </div>
                    </div>
                  ))}

                  <div>
                    <label
                      htmlFor="basket-general-note"
                      className="mb-1 block text-xs font-medium text-ink-secondary"
                    >
                      Project or Visit Notes (Optional)
                    </label>
                    <textarea
                      id="basket-general-note"
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g., Planning to visit Saturday morning…"
                      className="w-full border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
                    />
                  </div>

                  {savedRef ? (
                    <div className="rounded-sm border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        Saved! Reference: <span className="font-mono">{savedRef}</span>
                      </p>
                      <Link
                        href="/visit"
                        onClick={closeDrawer}
                        className="mt-1 inline-block underline"
                      >
                        Plan a shop visit →
                      </Link>
                    </div>
                  ) : null}

                  {reqOpen ? (
                    <form
                      onSubmit={handleSaveBasketRequest}
                      className="space-y-2.5 rounded-sm border border-border-strong bg-canvas p-3.5"
                    >
                      <p className="text-xs font-bold text-ink">
                        Generate Reference Number & Save Request
                      </p>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full name *"
                        className="min-h-10 w-full border border-border-strong bg-surface px-2.5 text-base text-ink sm:text-sm"
                      />
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Mobile number *"
                        className="min-h-10 w-full border border-border-strong bg-surface px-2.5 text-base text-ink sm:text-sm"
                      />
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Email (optional)"
                        className="min-h-10 w-full border border-border-strong bg-surface px-2.5 text-base text-ink sm:text-sm"
                      />
                      <input
                        type="text"
                        value={projectLocation}
                        onChange={(e) => setProjectLocation(e.target.value)}
                        placeholder="Project location"
                        className="min-h-10 w-full border border-border-strong bg-surface px-2.5 text-base text-ink sm:text-sm"
                      />
                      <select
                        value={deliveryPref}
                        onChange={(e) => setDeliveryPref(e.target.value)}
                        className="min-h-10 w-full border border-border-strong bg-surface px-2.5 text-base text-ink sm:text-sm"
                      >
                        <option value="Shop pickup / inspect in person">Shop pickup / inspect in person</option>
                        <option value="Discuss at Boisar East shop">Discuss at Boisar East shop</option>
                      </select>
                      {submitError ? <p className="text-xs text-red-700">{submitError}</p> : null}
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          variant="dark"
                          size="sm"
                          disabled={submitting}
                          className="min-h-10 flex-1 font-sans text-xs tracking-normal normal-case"
                        >
                          {submitting ? "Submitting…" : "Save Request"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setReqOpen(false)}
                          className="min-h-10"
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : null}
                </div>
              )}
            </div>

            {items.length > 0 ? (
              <div className="space-y-2 border-t border-border bg-surface p-4 pb-safe">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({
                    variant: "primary",
                    size: "lg",
                    className: "min-h-12 w-full",
                  })}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Send Enquiry on WhatsApp
                </a>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setReqOpen((v) => !v)}
                    className={buttonClasses({
                      variant: "dark",
                      size: "sm",
                      className: "min-h-11 w-full px-1.5 font-sans text-xs tracking-normal normal-case",
                    })}
                  >
                    Save Ref
                  </button>
                  <Link
                    href={`/contact?product=${encodeURIComponent(
                      `Quotation Basket (${items.length} items)`
                    )}&message=${encodeURIComponent(
                      `${summaryText}${note ? `\nNotes: ${note}` : ""}`
                    )}`}
                    onClick={closeDrawer}
                    className={buttonClasses({
                      variant: "outline",
                      size: "sm",
                      className: "min-h-11 w-full px-1.5 font-sans text-xs tracking-normal normal-case",
                    })}
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Form
                  </Link>
                  <Link
                    href={`/catalogue?items=${encodeURIComponent(selectedSlugs)}`}
                    onClick={closeDrawer}
                    className={buttonClasses({
                      variant: "outline",
                      size: "sm",
                      className: "min-h-11 w-full px-1.5 font-sans text-xs tracking-normal normal-case",
                    })}
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    PDF List
                  </Link>
                </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink()}
                    className={buttonClasses({
                      variant: "outline",
                      size: "sm",
                      className: "min-h-10 w-full font-sans text-xs tracking-normal normal-case",
                    })}
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Shareable Product List Link
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearBag}
                    className="min-h-10 w-full text-ink-muted"
                  >
                    Clear Shortlist
                  </Button>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
