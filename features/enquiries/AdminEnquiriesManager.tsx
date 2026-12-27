"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Save, Search, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button, buttonClasses } from "@/components/ui/Button";
import {
  deleteEnquiryAction,
  updateEnquiryNotesAction,
  updateEnquiryStatusAction,
  updateEnquiryTrackingStatusAction,
} from "@/features/admin/actions";
import {
  formatDate,
  getTrackingStatusLabel,
  TRACKING_STATUS_ORDER,
} from "@/lib/utils/format";
import type { Enquiry, EnquiryStatus, EnquiryType, TrackingStatus } from "@/types/database";

export function AdminEnquiriesManager({
  initialEnquiries,
  defaultType = "all",
  heading = "Customer Enquiries",
  description = "Private customer submissions visible strictly to administrators.",
}: {
  initialEnquiries: Enquiry[];
  defaultType?: "all" | EnquiryType;
  heading?: string;
  description?: string;
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | EnquiryType>(defaultType);
  const [search, setSearch] = useState("");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialEnquiries.map((e) => [e.id, e.admin_notes ?? ""]))
  );
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Enquiry | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered = initialEnquiries.filter((e) => {
    if (typeFilter !== "all" && e.enquiry_type !== typeFilter) return false;
    if (statusFilter !== "all" && e.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return [
        e.full_name,
        e.company_name,
        e.mobile,
        e.email,
        e.product_name,
        e.project_location,
        e.message,
      ]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(q));
    }
    return true;
  });

  async function handleStatus(id: string, status: EnquiryStatus) {
    setFeedback(null);
    const res = await updateEnquiryStatusAction(id, status);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Failed to update status." });
      return;
    }
    setFeedback({ type: "ok", text: "Follow-up status updated." });
    router.refresh();
  }

  async function handleTrackingStatus(id: string, trackingStatus: TrackingStatus) {
    setFeedback(null);
    const res = await updateEnquiryTrackingStatusAction(id, trackingStatus);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Failed to update tracking stage." });
      return;
    }
    setFeedback({ type: "ok", text: "Customer tracking status updated." });
    router.refresh();
  }

  async function handleSaveNote(id: string) {
    setSavingNoteId(id);
    setFeedback(null);
    const res = await updateEnquiryNotesAction(id, notesDraft[id] ?? "");
    setSavingNoteId(null);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Could not save private note." });
      return;
    }
    setFeedback({ type: "ok", text: "Private note saved." });
    router.refresh();
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setPendingDelete(null);
    const res = await deleteEnquiryAction(id);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Failed to delete enquiry." });
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{description}</p>
        </div>
        <a
          href="/api/admin/enquiries/export"
          className={buttonClasses({
            variant: "dark",
            size: "sm",
            className: "min-h-11 font-sans text-xs tracking-normal normal-case",
          })}
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {feedback ? (
        <div
          role="status"
          className={
            feedback.type === "ok"
              ? "border border-emerald-700/30 bg-status-available-bg px-4 py-3 text-xs text-status-available-ink"
              : "border border-accent/40 bg-terracotta-100 px-4 py-3 text-xs text-terracotta-700"
          }
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3 rounded-sm border border-border bg-surface p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, phone, product…"
            className="min-h-11 w-full rounded-sm border border-border-strong bg-canvas pl-9 pr-3 text-base text-ink sm:text-sm"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as "all" | EnquiryType)}
          aria-label="Filter by enquiry type"
          className="min-h-11 rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
        >
          <option value="all">All Types</option>
          <option value="general">General Enquiries</option>
          <option value="bulk">Bulk Orders</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | EnquiryStatus)}
          aria-label="Filter by status"
          className="min-h-11 rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border-strong bg-surface p-10 text-center text-sm text-ink-muted">
          No enquiries match the current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-sm border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span>{formatDate(item.created_at)}</span>
                    {item.reference_code ? (
                      <>
                        <span>·</span>
                        <span className="rounded-sm bg-charcoal-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                          {item.reference_code}
                        </span>
                      </>
                    ) : null}
                    <span>·</span>
                    <span className="rounded-sm bg-surface-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-ink">
                      {item.enquiry_type === "bulk"
                        ? "Bulk Order"
                        : item.enquiry_type === "estimator"
                          ? "Estimator"
                          : item.enquiry_type === "quotation_basket"
                            ? "Basket"
                            : "General"}
                    </span>
                    {item.customer_type ? (
                      <span className="rounded-sm bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-accessible">
                        {item.customer_type}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">
                    {item.full_name}
                    {item.company_name ? (
                      <span className="ml-2 text-sm font-medium text-ink-muted">
                        ({item.company_name})
                      </span>
                    ) : null}
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    <a href={`tel:${item.mobile}`} className="font-semibold text-accent-accessible hover:underline">
                      {item.mobile}
                    </a>
                    {item.email ? ` · ${item.email}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Tracking stage for ${item.full_name}`}
                    value={item.tracking_status || "enquiry_received"}
                    onChange={(e) =>
                      handleTrackingStatus(item.id, e.target.value as TrackingStatus)
                    }
                    className="min-h-11 rounded-sm border border-border-strong bg-canvas px-3 text-base font-medium text-ink sm:text-xs"
                  >
                    {TRACKING_STATUS_ORDER.map((stage) => (
                      <option key={stage} value={stage}>
                        Track: {getTrackingStatusLabel(stage)}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Status for ${item.full_name}`}
                    value={item.status}
                    onChange={(e) => handleStatus(item.id, e.target.value as EnquiryStatus)}
                    className="min-h-11 rounded-sm border border-border-strong bg-canvas px-3 text-base font-medium text-ink sm:text-sm"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(item)}
                    aria-label={`Delete enquiry from ${item.full_name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-sm border border-border-strong text-accent-accessible hover:border-accent"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-sm">
                <p>
                  <strong className="text-xs text-ink-muted uppercase">Product:</strong>{" "}
                  {item.product_name}
                  {item.quantity ? ` (Qty: ${item.quantity})` : ""}
                </p>
                {item.project_location ? (
                  <p>
                    <strong className="text-xs text-ink-muted uppercase">Location:</strong>{" "}
                    {item.project_location}
                  </p>
                ) : null}
                {item.expected_delivery_date ? (
                  <p>
                    <strong className="text-xs text-ink-muted uppercase">Target Date:</strong>{" "}
                    {item.expected_delivery_date}
                  </p>
                ) : null}
                <p className="leading-6 text-ink-secondary">{item.message}</p>
              </div>

              {/* Private Admin Follow-up Notes */}
              <div className="mt-4 border-t border-border pt-3">
                <label
                  htmlFor={`note-${item.id}`}
                  className="mb-1 block text-xs font-semibold text-ink-muted"
                >
                  Private Admin Notes (never shown to customers)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id={`note-${item.id}`}
                    type="text"
                    value={notesDraft[item.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="e.g., Called on Monday, quoted price pending confirmation…"
                    className="min-h-11 flex-1 rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={savingNoteId === item.id}
                    onClick={() => handleSaveNote(item.id)}
                    className="min-h-11 font-sans text-xs tracking-normal normal-case"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {savingNoteId === item.id ? "Saving…" : "Save Note"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Enquiry"
        description={`Permanently remove the enquiry from "${pendingDelete?.full_name ?? ""}"?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
