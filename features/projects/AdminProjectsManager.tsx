"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveProjectAction, deleteProjectAction } from "@/features/admin/actions";
import { ImageUploadField } from "@/features/admin/ImageUploadField";
import { SafeImage } from "@/components/ui/SafeImage";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { slugify } from "@/lib/utils/slugify";
import { getProjectCategoryLabel } from "@/lib/utils/format";
import type { Project, ProjectCategory } from "@/types/database";

const emptyForm = {
  title: "",
  slug: "",
  title_mr: "",
  title_hi: "",
  category: "compound_wall" as ProjectCategory,
  location: "",
  products_used: "",
  description: "",
  image_url: "",
  image_alt: "",
  before_image_url: "",
  is_published: true,
  sort_order: 0,
};

export function AdminProjectsManager({
  initialProjects,
}: {
  initialProjects: Project[];
}) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      slug: p.slug,
      title_mr: p.title_mr ?? "",
      title_hi: p.title_hi ?? "",
      category: p.category,
      location: p.location ?? "",
      products_used: p.products_used ?? "",
      description: p.description ?? "",
      image_url: p.image_url,
      image_alt: p.image_alt ?? "",
      before_image_url: p.before_image_url ?? "",
      is_published: p.is_published,
      sort_order: p.sort_order,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const payload = {
      ...form,
      slug: form.slug || slugify(form.title),
      title_mr: form.title_mr || null,
      title_hi: form.title_hi || null,
      location: form.location || null,
      products_used: form.products_used || null,
      description: form.description || null,
      image_alt: form.image_alt || null,
      before_image_url: form.before_image_url || null,
    };

    const res = await saveProjectAction(payload, editingId ?? undefined);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error || "Could not save project." });
      return;
    }
    setFeedback({
      type: "ok",
      text: editingId ? "Project updated. Refresh to view latest." : "Project added. Refresh to view latest.",
    });
    window.location.reload();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteProjectAction(deleteTarget.id);
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setFeedback({ type: "ok", text: "Project deleted." });
    } else {
      setFeedback({ type: "err", text: res.error || "Could not delete project." });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-sm border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">
            {editingId ? "Edit Completed Project" : "Add Completed Project"}
          </h2>
          {editingId ? (
            <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
              Cancel Edit
            </Button>
          ) : null}
        </div>

        <p className="rounded-sm border border-amber-300 bg-status-order-bg p-3 text-xs text-status-order-ink">
          Only upload authentic, owner-approved photographs of Trilochan RCC
          projects. Never use stock images or third-party branded photos.
        </p>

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

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-ink-secondary">
            Project Title *
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  title: e.target.value,
                  slug: editingId ? f.slug : slugify(e.target.value),
                }))
              }
              placeholder="e.g. Boisar East Boundary Wall"
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            URL Slug *
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 font-mono text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Category *
            <select
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value as ProjectCategory }))
              }
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            >
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
              <option value="compound_wall">Compound Wall</option>
              <option value="custom_rcc">Custom RCC</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Approved Location (optional)
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="e.g. Boisar East, Palghar"
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Products Used (optional)
            <input
              type="text"
              value={form.products_used}
              onChange={(e) => setForm((f) => ({ ...f, products_used: e.target.value }))}
              placeholder="e.g. RCC Compound Wall Panels"
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-secondary">
            Sort Order
            <input
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) || 0 }))}
              className="mt-1 min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </label>
        </div>

        <label className="block text-xs font-medium text-ink-secondary">
          Description (optional)
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="mt-1 w-full border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <ImageUploadField
              label="Main / After Photo *"
              bucket="gallery-media"
              onUploaded={(url) => setForm((f) => ({ ...f, image_url: url }))}
            />
            {form.image_url ? (
              <input
                type="text"
                value={form.image_url}
                onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
                className="min-h-10 w-full border border-border-strong bg-canvas px-2.5 font-mono text-xs text-ink"
              />
            ) : null}
          </div>
          <div className="space-y-2">
            <ImageUploadField
              label="Before Photo (optional)"
              bucket="gallery-media"
              onUploaded={(url) => setForm((f) => ({ ...f, before_image_url: url }))}
            />
            {form.before_image_url ? (
              <input
                type="text"
                value={form.before_image_url}
                onChange={(e) => setForm((f) => ({ ...f, before_image_url: e.target.value }))}
                className="min-h-10 w-full border border-border-strong bg-canvas px-2.5 font-mono text-xs text-ink"
              />
            ) : null}
          </div>
        </div>

        <label className="inline-flex min-h-10 items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.is_published}
            onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
            className="h-4 w-4 accent-accent-accessible"
          />
          Publish on public Projects page
        </label>

        <div>
          <Button type="submit" variant="primary" size="md" disabled={saving}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? "Saving…" : editingId ? "Update Project" : "Add Project"}
          </Button>
        </div>
      </form>

      {/* Project list */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-ink">
          Saved Projects ({projects.length})
        </h2>
        {projects.length === 0 ? (
          <p className="rounded-sm border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-muted">
            No completed projects added yet. Add your first verified project above.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-sm border border-border bg-surface">
                <div className="relative aspect-[4/3] bg-surface-muted">
                  <SafeImage src={p.image_url} alt={p.title} fill sizes="320px" className="object-cover" />
                </div>
                <div className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase text-accent-accessible">
                      {getProjectCategoryLabel(p.category)}
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {p.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-ink">{p.title}</h3>
                  {p.location ? <p className="text-xs text-ink-muted">{p.location}</p> : null}
                  <div className="flex gap-2 pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => startEdit(p)}>
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(p)}
                      className="text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project?"
        description={`Remove "${deleteTarget?.title}" from your projects showcase?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
