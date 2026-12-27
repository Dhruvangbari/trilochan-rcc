"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle, Plus, Printer, Trash2 } from "lucide-react";
import { saveQuotationAction, deleteQuotationAction } from "@/features/admin/actions";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatDate } from "@/lib/utils/format";
import type { Quotation, QuotationItem, QuotationStatus } from "@/types/database";

const emptyItem = (): QuotationItem => ({
  product_name: "",
  variant_label: "",
  quantity: "1",
  unit_rate: null,
  notes: "",
});

export function AdminQuotationsManager({
  initialQuotations,
  whatsappNumber,
}: {
  initialQuotations: Quotation[];
  whatsappNumber: string;
}) {
  const [quotations, setQuotations] = useState<Quotation[]>(initialQuotations);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [enquiryRef, setEnquiryRef] = useState("");
  const [notes, setNotes] = useState("");
  const [validityNote, setValidityNote] = useState(
    "Prices, taxes, transport, and availability are subject to final confirmation."
  );
  const [status, setStatus] = useState<QuotationStatus>("draft");
  const [items, setItems] = useState<QuotationItem[]>([emptyItem()]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quotation | null>(null);
  const [printTarget, setPrintTarget] = useState<Quotation | null>(null);

  const computedTotal = items.reduce((sum, item) => {
    const qty = parseFloat(item.quantity);
    const rate = item.unit_rate ?? 0;
    if (!Number.isNaN(qty) && qty > 0 && rate > 0) return sum + qty * rate;
    return sum;
  }, 0);

  const startEdit = (q: Quotation) => {
    setEditingId(q.id);
    setCustomerName(q.customer_name);
    setCustomerPhone(q.customer_phone);
    setCustomerEmail(q.customer_email ?? "");
    setProjectLocation(q.project_location ?? "");
    setEnquiryRef(q.enquiry_reference ?? "");
    setNotes(q.notes ?? "");
    setValidityNote(q.validity_note ?? "");
    setStatus(q.status);
    setItems(q.items.length > 0 ? q.items : [emptyItem()]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setProjectLocation("");
    setEnquiryRef("");
    setNotes("");
    setStatus("draft");
    setItems([emptyItem()]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveQuotationAction(
      {
        enquiry_reference: enquiryRef || null,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail || null,
        project_location: projectLocation || null,
        items: items.filter((i) => i.product_name.trim()),
        notes: notes || null,
        validity_note: validityNote || null,
        total_indicative: computedTotal > 0 ? computedTotal : null,
        status,
      },
      editingId ?? undefined
    );
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Could not save quotation." });
      return;
    }
    window.location.reload();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteQuotationAction(deleteTarget.id);
    if (res.ok) {
      setQuotations((prev) => prev.filter((q) => q.id !== deleteTarget.id));
      setFeedback({ type: "ok", text: "Quotation deleted." });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-8">
      {/* Create / Edit Quotation Form */}
      <form
        onSubmit={handleSubmit}
        className="no-print space-y-4 rounded-sm border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">
            {editingId ? "Edit Quotation" : "Create New Quotation"}
          </h2>
          {editingId ? (
            <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
              Cancel Edit
            </Button>
          ) : null}
        </div>

        {feedback ? (
          <div
            role="status"
            className={`rounded-sm border p-3 text-xs ${
              feedback.type === "ok"
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-red-300 bg-red-50 text-red-900"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-medium text-ink-secondary">
            Customer Name *
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Customer Phone *
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Customer Email (optional)
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Enquiry Ref (optional)
            <input
              type="text"
              value={enquiryRef}
              onChange={(e) => setEnquiryRef(e.target.value.toUpperCase())}
              placeholder="e.g. TRCC-2026-AB12"
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 font-mono text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Project Location
            <input
              type="text"
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as QuotationStatus)}
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
          </label>
        </div>

        {/* Line items */}
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Product Line Items</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setItems((prev) => [...prev, emptyItem()])}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Row
            </Button>
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="grid gap-2 rounded-sm border border-border bg-canvas p-3 sm:grid-cols-12">
              <input
                type="text"
                required
                placeholder="Product name *"
                value={item.product_name}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) =>
                      i === idx ? { ...row, product_name: e.target.value } : row
                    )
                  )
                }
                className="min-h-10 border border-border-strong bg-surface px-2.5 text-base sm:col-span-4 sm:text-sm"
              />
              <input
                type="text"
                placeholder="Qty (e.g. 20 pcs)"
                value={item.quantity}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) =>
                      i === idx ? { ...row, quantity: e.target.value } : row
                    )
                  )
                }
                className="min-h-10 border border-border-strong bg-surface px-2.5 text-base sm:col-span-2 sm:text-sm"
              />
              <input
                type="number"
                min={0}
                placeholder="Unit rate ₹ (opt.)"
                value={item.unit_rate ?? ""}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) =>
                      i === idx
                        ? { ...row, unit_rate: e.target.value ? Number(e.target.value) : null }
                        : row
                    )
                  )
                }
                className="min-h-10 border border-border-strong bg-surface px-2.5 text-base sm:col-span-2 sm:text-sm"
              />
              <input
                type="text"
                placeholder="Notes / size"
                value={item.notes ?? ""}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, notes: e.target.value } : row))
                  )
                }
                className="min-h-10 border border-border-strong bg-surface px-2.5 text-base sm:col-span-3 sm:text-sm"
              />
              <button
                type="button"
                disabled={items.length === 1}
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="Remove row"
                className="flex min-h-10 items-center justify-center border border-border-strong bg-surface text-red-700 disabled:opacity-40 sm:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {computedTotal > 0 ? (
            <p className="text-right text-sm font-bold text-ink">
              Indicative Total: ₹{Math.round(computedTotal).toLocaleString("en-IN")}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-ink-secondary">
            Additional Notes
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full border border-border-strong bg-canvas px-3 py-2 text-base sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Validity / Terms Note
            <textarea
              rows={2}
              value={validityNote}
              onChange={(e) => setValidityNote(e.target.value)}
              className="mt-1 w-full border border-border-strong bg-canvas px-3 py-2 text-base sm:text-sm"
            />
          </label>
        </div>

        <Button type="submit" variant="primary" size="md" disabled={saving}>
          {saving ? "Saving…" : editingId ? "Update Quotation" : "Save Quotation"}
        </Button>
      </form>

      {/* Saved Quotations List */}
      <div className="no-print space-y-3">
        <h2 className="font-display text-lg font-bold text-ink">
          Quotations ({quotations.length})
        </h2>
        {quotations.length === 0 ? (
          <p className="rounded-sm border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-muted">
            No quotations created yet.
          </p>
        ) : (
          <div className="space-y-3">
            {quotations.map((q) => {
              const shareText = [
                `Hello ${q.customer_name},`,
                "",
                `Quotation ${q.quote_number} from Trilochan RCC:`,
                ...q.items.map(
                  (i, idx) =>
                    `${idx + 1}. ${i.product_name} — Qty: ${i.quantity}${
                      i.unit_rate ? ` @ ₹${i.unit_rate}` : ""
                    }`
                ),
                q.total_indicative
                  ? `\nIndicative Total: ₹${Math.round(q.total_indicative).toLocaleString("en-IN")}`
                  : "",
                q.validity_note ? `\nNote: ${q.validity_note}` : "",
              ]
                .filter(Boolean)
                .join("\n");

              const waHref = buildWhatsAppUrl(
                shareText,
                q.customer_phone.replace(/\D/g, "").length >= 10
                  ? q.customer_phone
                  : whatsappNumber
              );

              return (
                <div
                  key={q.id}
                  className="flex flex-col justify-between gap-4 rounded-sm border border-border bg-surface p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-accent-accessible">
                        {q.quote_number}
                      </span>
                      <span className="rounded-sm bg-surface-muted px-2 py-0.5 text-[11px] font-semibold uppercase text-ink">
                        {q.status}
                      </span>
                      {q.enquiry_reference ? (
                        <span className="font-mono text-[11px] text-ink-muted">
                          Ref: {q.enquiry_reference}
                        </span>
                      ) : null}
                    </div>
                    <p className="font-semibold text-ink">
                      {q.customer_name} · {q.customer_phone}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {q.items.length} line item(s) · {formatDate(q.created_at)}
                      {q.total_indicative
                        ? ` · ₹${Math.round(q.total_indicative).toLocaleString("en-IN")}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => startEdit(q)}>
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPrintTarget(q);
                        setTimeout(() => window.print(), 100);
                      }}
                    >
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      PDF
                    </Button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses({ variant: "primary", size: "sm" })}
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Share
                    </a>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(q)}
                      className="text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Printable PDF Quotation Sheet */}
      {printTarget ? (
        <div className="hidden rounded-sm border border-border bg-white p-8 print:block">
          <div className="flex justify-between border-b border-charcoal-900 pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-charcoal-900">
                Trilochan RCC
              </h2>
              <p className="text-xs text-ink-secondary">
                Boisar East, Chilhar Road, Palghar, Maharashtra · +91 9503920884
              </p>
            </div>
            <div className="text-right text-xs">
              <p className="font-mono font-bold">{printTarget.quote_number}</p>
              <p>{formatDate(printTarget.created_at)}</p>
            </div>
          </div>
          <div className="mt-4 text-sm">
            <p><strong>To:</strong> {printTarget.customer_name}</p>
            <p><strong>Phone:</strong> {printTarget.customer_phone}</p>
            {printTarget.project_location ? <p><strong>Location:</strong> {printTarget.project_location}</p> : null}
          </div>
          <table className="mt-6 w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal-900">
                <th className="py-2">#</th>
                <th className="py-2">Product</th>
                <th className="py-2">Qty</th>
                <th className="py-2 text-right">Unit Rate</th>
              </tr>
            </thead>
            <tbody>
              {printTarget.items.map((item, idx) => (
                <tr key={idx} className="border-b border-border">
                  <td className="py-2">{idx + 1}</td>
                  <td className="py-2">{item.product_name}{item.notes ? ` (${item.notes})` : ""}</td>
                  <td className="py-2">{item.quantity}</td>
                  <td className="py-2 text-right">{item.unit_rate ? `₹${item.unit_rate}` : "Confirm"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {printTarget.total_indicative ? (
            <p className="mt-4 text-right font-bold">
              Indicative Total: ₹{Math.round(printTarget.total_indicative).toLocaleString("en-IN")}
            </p>
          ) : null}
          {printTarget.validity_note ? (
            <p className="mt-6 text-xs text-ink-secondary">{printTarget.validity_note}</p>
          ) : null}
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Quotation?"
        description={`Delete quotation "${deleteTarget?.quote_number}"?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
