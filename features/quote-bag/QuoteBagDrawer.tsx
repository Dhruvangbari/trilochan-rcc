"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ClipboardList,
  MessageCircle,
  Printer,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useQuoteBag } from "@/hooks/useQuoteBag";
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
      note
    ),
    whatsappNumber
  );

  const selectedSlugs = Array.from(new Set(items.map((i) => i.slug))).join(",");
  const summaryText = items
    .map(
      (i) =>
        `${i.productName}${i.variantLabel ? ` (${i.variantLabel})` : ""} x ${
          i.quantity || "TBD"
        }${i.notes ? ` [${i.notes}]` : ""}`
    )
    .join("; ");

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
                    Quotation Basket
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {items.length} {items.length === 1 ? "product" : "products"} · No login needed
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
                      Location or Delivery Notes (Optional)
                    </label>
                    <textarea
                      id="basket-general-note"
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g., Boisar East site location…"
                      className="w-full border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
                    />
                  </div>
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
                <div className="grid grid-cols-2 gap-2">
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
                      className: "min-h-11 w-full px-2",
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
                      className: "min-h-11 w-full px-2",
                    })}
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    Print List
                  </Link>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearBag}
                  className="min-h-10 w-full text-ink-muted"
                >
                  Clear Basket
                </Button>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
