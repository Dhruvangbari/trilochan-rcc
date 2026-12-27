"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageUploadField } from "@/features/admin/ImageUploadField";
import {
  deleteCategoryAction,
  saveCategoryAction,
} from "@/features/admin/actions";
import { slugify } from "@/lib/utils/slugify";
import type { Category } from "@/types/database";

const emptyDraft = {
  id: undefined as string | undefined,
  name: "",
  name_mr: "",
  name_hi: "",
  slug: "",
  description: "",
  image_url: "",
  image_alt: "",
  sort_order: 0,
  is_active: true,
  is_placeholder: false,
};

export function AdminCategoriesManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function startEdit(cat: Category) {
    setDraft({
      id: cat.id,
      name: cat.name,
      name_mr: cat.name_mr ?? "",
      name_hi: cat.name_hi ?? "",
      slug: cat.slug,
      description: cat.description ?? "",
      image_url: cat.image_url ?? "",
      image_alt: cat.image_alt ?? "",
      sort_order: cat.sort_order,
      is_active: cat.is_active,
      is_placeholder: cat.is_placeholder,
    });
    setMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await saveCategoryAction(
      {
        ...draft,
        slug: draft.slug || slugify(draft.name),
        name_mr: draft.name_mr || null,
        name_hi: draft.name_hi || null,
        description: draft.description || null,
        image_url: draft.image_url || null,
        image_alt: draft.image_alt || null,
      },
      draft.id
    );
    setSaving(false);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Failed to save category." });
      return;
    }
    setMessage({ type: "ok", text: draft.id ? "Category updated." : "Category created." });
    setDraft(emptyDraft);
    router.refresh();
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setPendingDelete(null);
    setMessage(null);
    const res = await deleteCategoryAction(id);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Failed to delete." });
      return;
    }
    setMessage({ type: "ok", text: "Category deleted." });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Categories</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Create, edit, reorder, and remove unused product categories.
        </p>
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

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-border-strong bg-surface p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">
              {draft.id ? "Edit Category" : "Add Category"}
            </h2>
            {draft.id ? (
              <button
                type="button"
                onClick={() => setDraft(emptyDraft)}
                className="min-h-9 font-mono text-[10px] text-ink-muted underline uppercase"
              >
                Cancel
              </button>
            ) : null}
          </div>

          <input
            type="text"
            required
            placeholder="Category Name (English) *"
            value={draft.name}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                name: e.target.value,
                slug: d.id ? d.slug : slugify(e.target.value),
              }))
            }
            className="min-h-11 w-full border border-border-strong bg-canvas px-3"
          />
          <input
            type="text"
            placeholder="Category Name (Marathi)"
            value={draft.name_mr}
            onChange={(e) => setDraft((d) => ({ ...d, name_mr: e.target.value }))}
            className="min-h-11 w-full border border-border-strong bg-canvas px-3"
          />
          <input
            type="text"
            placeholder="Category Name (Hindi)"
            value={draft.name_hi}
            onChange={(e) => setDraft((d) => ({ ...d, name_hi: e.target.value }))}
            className="min-h-11 w-full border border-border-strong bg-canvas px-3"
          />
          <input
            type="text"
            required
            placeholder="URL Slug (e.g. cement-planters)"
            value={draft.slug}
            onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
            className="min-h-11 w-full border border-border-strong bg-canvas px-3 font-mono"
          />
          <textarea
            rows={3}
            placeholder="Short description"
            value={draft.description}
            onChange={(e) =>
              setDraft((d) => ({ ...d, description: e.target.value }))
            }
            className="w-full border border-border-strong bg-canvas px-3 py-2"
          />

          <div className="space-y-2">
            <input
              type="text"
              placeholder="Image URL (or upload below)"
              value={draft.image_url}
              onChange={(e) =>
                setDraft((d) => ({ ...d, image_url: e.target.value }))
              }
              className="min-h-11 w-full border border-border-strong bg-canvas px-3"
            />
            <ImageUploadField
              label="Upload Category Image"
              bucket="product-media"
              onUploaded={(url) => setDraft((d) => ({ ...d, image_url: url }))}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2">
              Sort Order
              <input
                type="number"
                min={0}
                value={draft.sort_order}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    sort_order: Number(e.target.value) || 0,
                  }))
                }
                className="min-h-11 w-20 border border-border-strong bg-canvas px-2"
              />
            </label>
            <label className="flex min-h-10 items-center gap-2">
              <input
                type="checkbox"
                checked={draft.is_active}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, is_active: e.target.checked }))
                }
              />
              Active
            </label>
            <label className="flex min-h-10 items-center gap-2">
              <input
                type="checkbox"
                checked={draft.is_placeholder}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, is_placeholder: e.target.checked }))
                }
              />
              Style Ref
            </label>
          </div>

          <Button type="submit" disabled={saving} className="min-h-12 w-full">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {saving
              ? "Saving…"
              : draft.id
                ? "Update Category"
                : "Add Category"}
          </Button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {initialCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-wrap items-center gap-4 border border-border bg-surface p-4"
            >
              <div className="relative h-16 w-20 shrink-0 overflow-hidden bg-surface-muted">
                <SafeImage
                  src={cat.image_url ?? ""}
                  alt={cat.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] text-ink-muted">
                  #{cat.sort_order} · /{cat.slug}{" "}
                  {!cat.is_active ? "· Hidden" : ""}
                  {cat.is_placeholder ? " · Verify" : ""}
                </p>
                <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                  {cat.name}
                </h3>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  aria-label={`Edit ${cat.name}`}
                  className="flex h-11 w-11 items-center justify-center border border-border-strong hover:border-ink"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="flex h-11 w-11 items-center justify-center border border-border-strong text-accent-accessible hover:border-accent"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Category"
        description={`Delete "${pendingDelete?.name ?? ""}"? Only categories without active products can be removed.`}
        confirmLabel="Delete Category"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
