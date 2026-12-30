"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  deleteVisitEnquiryAction,
  updateVisitEnquiryAction,
} from "@/features/admin/showroom-actions";
import type { VisitEnquiry, VisitEnquiryStatus } from "@/types/database";

const STATUS_OPTS: VisitEnquiryStatus[] = ["new", "contacted", "confirmed", "closed"];

export function VisitsManager({ initial }: { initial: VisitEnquiry[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleStatus = async (id: string, status: VisitEnquiryStatus) => {
    setBusyId(id);
    setMessage(null);
    const res = await updateVisitEnquiryAction(id, { status });
    setBusyId(null);
    if (!res.ok) {
      setMessage(res.error || "Could not update status.");
      return;
    }
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
    router.refresh();
  };

  const handleSaveNotes = async (id: string, notes: string) => {
    setBusyId(id);
    const res = await updateVisitEnquiryAction(id, { admin_notes: notes || null });
    setBusyId(null);
    setMessage(res.ok ? "Notes saved." : res.error || "Save failed.");
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this visit enquiry permanently?")) return;
    setBusyId(id);
    const res = await deleteVisitEnquiryAction(id);
    setBusyId(null);
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== id));
      router.refresh();
    } else {
      setMessage(res.error || "Delete failed.");
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-border-strong bg-surface p-8 text-center text-sm text-ink-muted">
        No shop visit enquiries submitted yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {message ? (
        <p className="rounded-sm border border-border bg-surface px-3 py-2 text-xs text-ink-secondary">
          {message}
        </p>
      ) : null}

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="space-y-3 rounded-sm border border-border bg-surface p-4 text-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  {item.full_name}
                </h2>
                <p className="text-xs text-ink-secondary">
                  <a href={`tel:${item.mobile}`} className="font-semibold underline">
                    {item.mobile}
                  </a>
                  {" · "}
                  Submitted {new Date(item.created_at).toLocaleDateString("en-IN")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Status for ${item.full_name}`}
                  value={item.status}
                  disabled={busyId === item.id}
                  onChange={(e) =>
                    void handleStatus(item.id, e.target.value as VisitEnquiryStatus)
                  }
                  className="min-h-9 rounded-sm border border-border-strong bg-canvas px-2.5 text-xs font-semibold uppercase"
                >
                  {STATUS_OPTS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void handleDelete(item.id)}
                  aria-label="Delete visit enquiry"
                  className="flex h-9 w-9 items-center justify-center rounded-sm border border-red-200 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <dl className="grid gap-2 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-ink-muted">Preferred Date</dt>
                <dd className="font-medium text-ink">{item.preferred_date || "Flexible"}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Preferred Time</dt>
                <dd className="font-medium text-ink">{item.preferred_time || "Anytime"}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Products to Inspect</dt>
                <dd className="font-medium text-ink">{item.products_to_inspect || "—"}</dd>
              </div>
            </dl>

            {item.message ? (
              <p className="rounded-sm bg-canvas p-2.5 text-xs text-ink-secondary">
                {item.message}
              </p>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                void handleSaveNotes(item.id, String(fd.get("notes") ?? ""));
              }}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                name="notes"
                defaultValue={item.admin_notes ?? ""}
                placeholder="Private owner follow-up notes…"
                className="min-h-9 flex-1 rounded-sm border border-border-strong bg-canvas px-3 text-xs"
              />
              <button
                type="submit"
                disabled={busyId === item.id}
                className="min-h-9 rounded-sm bg-charcoal-900 px-3 text-xs font-semibold text-white"
              >
                Save Notes
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
