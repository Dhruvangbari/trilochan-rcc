"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageUploadField } from "@/features/admin/ImageUploadField";
import {
  bulkUpdateProductsAction,
  deleteProductAction,
  saveProductAction,
} from "@/features/admin/actions";
import { formatPrice, getAvailabilityStyle } from "@/lib/utils/format";
import { slugify } from "@/lib/utils/slugify";
import type { AvailabilityStatus, Category, Product } from "@/types/database";

interface ProductDraft {
  id?: string;
  category_id: string;
  slug: string;
  name: string;
  name_mr: string;
  name_hi: string;
  short_description: string;
  description: string;
  dimensions: string;
  material: string;
  price: string;
  price_label: string;
  availability: AvailabilityStatus;
  is_featured: boolean;
  is_published: boolean;
  is_archived: boolean;
  is_placeholder: boolean;
  sort_order: number;
  images: Array<{ url: string; alt_text: string; is_primary: boolean }>;
  variants: Array<{
    label: string;
    dimensions: string;
    price: string;
    availability: AvailabilityStatus;
  }>;
}

const emptyDraft = (): ProductDraft => ({
  category_id: "",
  slug: "",
  name: "",
  name_mr: "",
  name_hi: "",
  short_description: "",
  description: "",
  dimensions: "",
  material: "",
  price: "",
  price_label: "Request a Quote",
  availability: "made_to_order",
  is_featured: false,
  is_published: true,
  is_archived: false,
  is_placeholder: false,
  sort_order: 0,
  images: [],
  variants: [],
});

export function AdminProductsManager({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingAction, setPendingAction] = useState<{
    product: Product;
    archiveOnly: boolean;
  } | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function startEdit(p: Product) {
    setDraft({
      id: p.id,
      category_id: p.category_id ?? "",
      slug: p.slug,
      name: p.name,
      name_mr: p.name_mr ?? "",
      name_hi: p.name_hi ?? "",
      short_description: p.short_description ?? "",
      description: p.description ?? "",
      dimensions: p.dimensions ?? "",
      material: p.material ?? "",
      price: p.price !== null ? String(p.price) : "",
      price_label: p.price_label ?? "Request a Quote",
      availability: p.availability,
      is_featured: p.is_featured,
      is_published: p.is_published,
      is_archived: p.is_archived,
      is_placeholder: p.is_placeholder,
      sort_order: p.sort_order,
      images: p.images.map((img) => ({
        url: img.url,
        alt_text: img.alt_text ?? "",
        is_primary: img.is_primary,
      })),
      variants: p.variants.map((v) => ({
        label: v.label,
        dimensions: v.dimensions ?? "",
        price: v.price !== null ? String(v.price) : "",
        availability: v.availability,
      })),
    });
    setMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await saveProductAction(
      {
        ...draft,
        category_id: draft.category_id || null,
        slug: draft.slug || slugify(draft.name),
        name_mr: draft.name_mr || null,
        name_hi: draft.name_hi || null,
        short_description: draft.short_description || null,
        description: draft.description || null,
        dimensions: draft.dimensions || null,
        material: draft.material || null,
        price: draft.price.trim() === "" ? null : Number(draft.price),
        price_label: draft.price_label || null,
        images: draft.images.map((img, i) => ({
          url: img.url,
          alt_text: img.alt_text || null,
          is_primary: img.is_primary || i === 0,
        })),
        variants: draft.variants
          .filter((v) => v.label.trim().length > 0)
          .map((v) => ({
            label: v.label,
            dimensions: v.dimensions || null,
            price: v.price.trim() === "" ? null : Number(v.price),
            availability: v.availability,
          })),
      },
      draft.id
    );
    setSaving(false);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Could not save product." });
      return;
    }
    setMessage({
      type: "ok",
      text: draft.id ? "Product updated." : "Product created.",
    });
    setDraft(emptyDraft());
    router.refresh();
  }

  async function handleBulk(
    action: "publish" | "draft" | "archive" | "feature" | "unfeature"
  ) {
    if (selectedIds.length === 0) return;
    setMessage(null);
    const res = await bulkUpdateProductsAction(selectedIds, action);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Bulk update failed." });
      return;
    }
    setMessage({
      type: "ok",
      text: `Updated ${res.data?.updated ?? selectedIds.length} products (${action}).`,
    });
    setSelectedIds([]);
    router.refresh();
  }

  async function confirmProductAction() {
    if (!pendingAction) return;
    const { product, archiveOnly } = pendingAction;
    setPendingAction(null);
    const res = await deleteProductAction(product.id, archiveOnly);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Operation failed." });
      return;
    }
    setMessage({
      type: "ok",
      text: archiveOnly ? "Product archived." : "Product deleted.",
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-ink">Products</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add, edit, archive, reorder, feature on homepage, and upload multiple
          photographs.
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

      {/* Product Editor Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 border border-border-strong bg-surface p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">
            {draft.id ? "Edit Product" : "Add New Product"}
          </h2>
          {draft.id ? (
            <button
              type="button"
              onClick={() => setDraft(emptyDraft())}
              className="font-mono text-[10px] text-ink-muted underline uppercase"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Product Name (EN) *"
            value={draft.name}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                name: e.target.value,
                slug: d.id ? d.slug : slugify(e.target.value),
              }))
            }
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          />
          <input
            type="text"
            placeholder="Product Name (Marathi)"
            value={draft.name_mr}
            onChange={(e) => setDraft((d) => ({ ...d, name_mr: e.target.value }))}
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          />
          <input
            type="text"
            placeholder="Product Name (Hindi)"
            value={draft.name_hi}
            onChange={(e) => setDraft((d) => ({ ...d, name_hi: e.target.value }))}
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <input
            type="text"
            required
            placeholder="URL Slug *"
            value={draft.slug}
            onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
            className="min-h-11 border border-border-strong bg-canvas px-3 font-mono text-base sm:text-sm"
          />
          <select
            value={draft.category_id}
            onChange={(e) =>
              setDraft((d) => ({ ...d, category_id: e.target.value }))
            }
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          >
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={draft.availability}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                availability: e.target.value as AvailabilityStatus,
              }))
            }
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          >
            <option value="in_stock">Available</option>
            <option value="made_to_order">Confirm on Enquiry</option>
            <option value="out_of_stock">Currently Unavailable</option>
          </select>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <input
            type="text"
            placeholder="Dimensions (optional)"
            value={draft.dimensions}
            onChange={(e) =>
              setDraft((d) => ({ ...d, dimensions: e.target.value }))
            }
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          />
          <input
            type="text"
            placeholder="Material (optional)"
            value={draft.material}
            onChange={(e) =>
              setDraft((d) => ({ ...d, material: e.target.value }))
            }
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          />
          <input
            type="number"
            min={0}
            step="0.01"
            placeholder="Price INR (blank for Quote)"
            value={draft.price}
            onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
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
            className="min-h-11 border border-border-strong bg-canvas px-3 text-base sm:text-sm"
          />
        </div>

        <input
          type="text"
          placeholder="Short description (cards)"
          value={draft.short_description}
          onChange={(e) =>
            setDraft((d) => ({ ...d, short_description: e.target.value }))
          }
          className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base sm:text-sm"
        />

        <textarea
          rows={3}
          placeholder="Full description"
          value={draft.description}
          onChange={(e) =>
            setDraft((d) => ({ ...d, description: e.target.value }))
          }
          className="w-full border border-border-strong bg-canvas px-3 py-2 text-base sm:text-sm"
        />

        {/* Multi-image manager */}
        <div className="space-y-3 border-t border-border pt-4">
          <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase">
            Product Images
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ImageUploadField
              label="Upload Image"
              bucket="product-media"
              onUploaded={(url) =>
                setDraft((d) => ({
                  ...d,
                  images: [
                    ...d.images,
                    { url, alt_text: d.name, is_primary: d.images.length === 0 },
                  ],
                }))
              }
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Or paste /images/... or https:// URL"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="min-h-11 w-60 border border-border-strong bg-canvas px-2.5 text-base sm:text-sm"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!newImageUrl.trim()) return;
                  setDraft((d) => ({
                    ...d,
                    images: [
                      ...d.images,
                      {
                        url: newImageUrl.trim(),
                        alt_text: d.name,
                        is_primary: d.images.length === 0,
                      },
                    ],
                  }));
                  setNewImageUrl("");
                }}
              >
                Add URL
              </Button>
            </div>
          </div>

          {draft.images.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {draft.images.map((img, i) => (
                <div
                  key={`${img.url}-${i}`}
                  className="relative h-20 w-24 border border-border bg-surface-muted"
                >
                  <SafeImage
                    src={img.url}
                    alt={img.alt_text || "Product image"}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        images: d.images.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="absolute right-0.5 top-0.5 bg-charcoal-900/90 p-0.5 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Variants */}
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase">
              Variants (Optional)
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  variants: [
                    ...d.variants,
                    {
                      label: "",
                      dimensions: "",
                      price: "",
                      availability: "made_to_order",
                    },
                  ],
                }))
              }
            >
              Add Variant
            </Button>
          </div>
          {draft.variants.map((v, idx) => (
            <div key={idx} className="grid gap-2 md:grid-cols-12">
              <input
                type="text"
                placeholder="Label (e.g. Large)"
                value={v.label}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    variants: d.variants.map((item, i) =>
                      i === idx ? { ...item, label: e.target.value } : item
                    ),
                  }))
                }
                className="min-h-10 border border-border-strong bg-canvas px-2.5 text-base sm:text-sm md:col-span-4"
              />
              <input
                type="text"
                placeholder="Dimensions"
                value={v.dimensions}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    variants: d.variants.map((item, i) =>
                      i === idx ? { ...item, dimensions: e.target.value } : item
                    ),
                  }))
                }
                className="min-h-10 border border-border-strong bg-canvas px-2.5 text-base sm:text-sm md:col-span-3"
              />
              <input
                type="number"
                placeholder="Price INR"
                value={v.price}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    variants: d.variants.map((item, i) =>
                      i === idx ? { ...item, price: e.target.value } : item
                    ),
                  }))
                }
                className="min-h-10 border border-border-strong bg-canvas px-2.5 text-base sm:text-sm md:col-span-2"
              />
              <select
                value={v.availability}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    variants: d.variants.map((item, i) =>
                      i === idx
                        ? {
                            ...item,
                            availability: e.target.value as AvailabilityStatus,
                          }
                        : item
                    ),
                  }))
                }
                className="min-h-10 border border-border-strong bg-canvas px-2 text-base sm:text-sm md:col-span-2"
              >
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
              <button
                type="button"
                aria-label="Remove variant"
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    variants: d.variants.filter((_, i) => i !== idx),
                  }))
                }
                className="flex h-9 items-center justify-center border border-border-strong text-accent-accessible md:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-5 border-t border-border pt-4 text-xs">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.is_published}
              onChange={(e) =>
                setDraft((d) => ({ ...d, is_published: e.target.checked }))
              }
            />
            Published
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.is_featured}
              onChange={(e) =>
                setDraft((d) => ({ ...d, is_featured: e.target.checked }))
              }
            />
            Featured on Homepage
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.is_placeholder}
              onChange={(e) =>
                setDraft((d) => ({ ...d, is_placeholder: e.target.checked }))
              }
            />
            Mark as Placeholder
          </label>
        </div>

        <Button type="submit" disabled={saving}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? "Saving…" : draft.id ? "Update Product" : "Create Product"}
        </Button>
      </form>

      {/* Bulk Product Updates Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface p-4">
        <p className="text-sm font-medium text-ink">
          {selectedIds.length} selected
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={selectedIds.length === 0} onClick={() => handleBulk("publish")} className="min-h-10 font-sans text-xs tracking-normal normal-case">
            Publish Selected
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={selectedIds.length === 0} onClick={() => handleBulk("draft")} className="min-h-10 font-sans text-xs tracking-normal normal-case">
            Move to Draft
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={selectedIds.length === 0} onClick={() => handleBulk("feature")} className="min-h-10 font-sans text-xs tracking-normal normal-case">
            Feature
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={selectedIds.length === 0} onClick={() => handleBulk("archive")} className="min-h-10 font-sans text-xs tracking-normal normal-case">
            Archive
          </Button>
        </div>
      </div>

      {/* Product list */}
      <div className="space-y-3">
        {initialProducts.map((p) => {
          const thumb = p.images.find((i) => i.is_primary) ?? p.images[0];
          const avail = getAvailabilityStyle(p.availability);
          const checked = selectedIds.includes(p.id);
          return (
            <div
              key={p.id}
              className="flex flex-wrap items-center gap-4 border border-border bg-surface p-4"
            >
              <input
                type="checkbox"
                checked={checked}
                aria-label={`Select ${p.name}`}
                onChange={() =>
                  setSelectedIds((prev) =>
                    prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                  )
                }
                className="h-5 w-5 shrink-0 accent-[#AE3F22]"
              />
              <div className="relative h-16 w-20 shrink-0 overflow-hidden bg-surface-muted">
                <SafeImage
                  src={thumb?.url ?? ""}
                  alt={p.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={`${avail.bg} ${avail.ink}`}>
                    {p.availability.replace(/_/g, " ")}
                  </Badge>
                  {!p.is_published && !p.is_archived ? (
                    <Badge className="bg-amber-100 text-amber-900">Draft</Badge>
                  ) : null}
                  {p.is_published && !p.is_archived ? (
                    <Badge className="bg-status-available-bg text-status-available-ink">Published</Badge>
                  ) : null}
                  {p.is_featured ? (
                    <Badge className="bg-charcoal-900 text-white">Featured</Badge>
                  ) : null}
                  {p.is_archived ? (
                    <Badge className="bg-concrete-200 text-ink">Archived</Badge>
                  ) : null}
                </div>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                  {p.name}
                </h3>
                <p className="font-mono text-[11px] text-ink-muted">
                  #{p.sort_order} · {p.category?.name || "Uncategorized"} ·{" "}
                  {formatPrice(p.price, p.price_label)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  aria-label={`Edit ${p.name}`}
                  className="flex h-11 w-11 items-center justify-center border border-border-strong hover:border-ink"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingAction({ product: p, archiveOnly: true })}
                  aria-label={`Archive ${p.name}`}
                  title="Archive"
                  className="flex h-11 w-11 items-center justify-center border border-border-strong hover:border-ink"
                >
                  <Archive className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingAction({ product: p, archiveOnly: false })}
                  aria-label={`Delete ${p.name}`}
                  title="Delete"
                  className="flex h-11 w-11 items-center justify-center border border-border-strong text-accent-accessible hover:border-accent"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.archiveOnly ? "Archive Product" : "Delete Product"}
        description={
          pendingAction?.archiveOnly
            ? `Archive "${pendingAction.product.name}"? This hides it from the public catalogue.`
            : `Permanently delete "${pendingAction?.product.name ?? ""}"?`
        }
        confirmLabel={pendingAction?.archiveOnly ? "Archive" : "Delete"}
        destructive={!pendingAction?.archiveOnly}
        onConfirm={confirmProductAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
