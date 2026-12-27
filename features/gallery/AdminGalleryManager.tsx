"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageUploadField } from "@/features/admin/ImageUploadField";
import {
  deleteGalleryImageAction,
  saveGalleryImageAction,
} from "@/features/admin/actions";
import type { GalleryImage } from "@/types/database";

const empty = {
  title: "",
  caption: "",
  category: "General",
  url: "",
  alt_text: "",
  sort_order: 0,
  is_published: true,
  is_placeholder: false,
};

export function AdminGalleryManager({
  initialImages,
}: {
  initialImages: GalleryImage[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<GalleryImage | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await saveGalleryImageAction({
      ...draft,
      caption: draft.caption || null,
      alt_text: draft.alt_text || draft.title,
    });
    setSaving(false);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Could not add photo." });
      return;
    }
    setMessage({ type: "ok", text: "Photo added to gallery." });
    setDraft(empty);
    router.refresh();
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setPendingDelete(null);
    const res = await deleteGalleryImageAction(id);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Could not delete photo." });
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Gallery</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Upload photographs, manage captions, categories, and ordering.
        </p>
      </div>

      {/* Owner Verification Queue */}
      <div className="border border-accent/40 bg-terracotta-100/65 p-5 text-xs leading-6 text-charcoal-900">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-accent-accessible"
            aria-hidden="true"
          />
          <div>
            <p className="font-display text-sm font-bold">
              3 Supplied Images Held for Owner Verification (Not Published)
            </p>
            <p className="mt-1 text-ink-secondary">
              Saved untouched in <code>assets/originals/flagged-for-review/</code>{" "}
              with branding/attribution intact:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Red &amp; White Curved-Arm Bench Screenshot</strong>{" "}
                (<code>IMG-20261118-WA0037</code>) — Facebook UI &amp; third-party
                attribution &ldquo;Ajit Gautam&rdquo;.
              </li>
              <li>
                <strong>White Compound Wall Panel</strong> (from{" "}
                <code>IMG_20261204_205849</code>) — green &ldquo;PROFILE SOLUTION&rdquo;
                brand logo visible.
              </li>
              <li>
                <strong>Perforated Sewer Cover</strong> (from{" "}
                <code>IMG_20261204_211232</code>) — embossed &ldquo;ANG / HD /
                SEWER&rdquo; branding visible.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {message ? (
        <div
          role="status"
          className={
            message.type === "ok"
              ? "border border-emerald-700/30 bg-status-available-bg px-4 py-3 text-xs text-status-available-ink"
              : "border border-accent/40 bg-terracotta-100 px-4 py-3 text-xs text-terracotta-700"
          }
        >
          {message.text}
        </div>
      ) : null}

      <form
        onSubmit={handleAdd}
        className="space-y-4 border border-border-strong bg-surface p-5 sm:p-6"
      >
        <h2 className="font-display text-lg font-semibold">Add Photograph</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Title *"
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            className="min-h-11 border border-border-strong bg-canvas px-3"
          />
          <input
            type="text"
            required
            placeholder="Category (e.g. Planters, Yard)"
            value={draft.category}
            onChange={(e) =>
              setDraft((d) => ({ ...d, category: e.target.value }))
            }
            className="min-h-11 border border-border-strong bg-canvas px-3"
          />
          <input
            type="number"
            min={0}
            placeholder="Sort order"
            value={draft.sort_order}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                sort_order: Number(e.target.value) || 0,
              }))
            }
            className="min-h-11 border border-border-strong bg-canvas px-3"
          />
        </div>
        <input
          type="text"
          placeholder="Caption (optional)"
          value={draft.caption}
          onChange={(e) => setDraft((d) => ({ ...d, caption: e.target.value }))}
          className="min-h-11 w-full border border-border-strong bg-canvas px-3"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <ImageUploadField
            label="Upload Photo"
            bucket="gallery-media"
            onUploaded={(url) => setDraft((d) => ({ ...d, url }))}
          />
          <input
            type="text"
            required
            placeholder="Image URL *"
            value={draft.url}
            onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))}
            className="min-h-11 flex-1 border border-border-strong bg-canvas px-3"
          />
        </div>
        <Button type="submit" disabled={saving} className="min-h-12 w-full sm:w-auto">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? "Adding…" : "Add to Gallery"}
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {initialImages.map((img) => (
          <div
            key={img.id}
            className="overflow-hidden border border-border bg-surface"
          >
            <div className="relative aspect-[4/3] bg-surface-muted">
              <SafeImage
                src={img.url}
                alt={img.alt_text || img.title}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] text-accent-accessible uppercase">
                  #{img.sort_order} · {img.category}
                  {img.is_placeholder ? " · Verify" : ""}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold">
                  {img.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingDelete(img)}
                aria-label={`Delete ${img.title}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-border-strong text-accent-accessible hover:border-accent"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Gallery Photo"
        description={`Remove "${pendingDelete?.title ?? ""}" from the gallery?`}
        confirmLabel="Delete Photo"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
