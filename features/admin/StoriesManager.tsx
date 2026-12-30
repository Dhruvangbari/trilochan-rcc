"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteStoryAction, saveStoryAction } from "@/features/admin/showroom-actions";
import { ShowroomUploadInput } from "@/features/admin/ShowroomUploadInput";
import type { ProductStory } from "@/types/database";

const EMPTY = {
  category: "Cement Pots",
  title: "",
  caption: "",
  media_type: "image" as "image" | "video",
  media_url: "",
  thumbnail_url: "",
  product_slug: "",
  duration_sec: 6,
  is_published: true,
  sort_order: 0,
};

export function StoriesManager({ initial }: { initial: ProductStory[] }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const res = await saveStoryAction(form);
    setSaving(false);
    if (!res.ok) {
      setStatus(res.error || "Could not save story.");
      return;
    }
    setForm(EMPTY);
    setStatus("Story published.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this story?")) return;
    await deleteStoryAction(id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 rounded-sm border border-border bg-surface p-5"
      >
        <h2 className="font-display text-base font-bold text-ink">Add Product Story</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Category (e.g. Cement Pots)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            required
            placeholder="Story title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <select
            value={form.media_type}
            onChange={(e) => setForm({ ...form, media_type: e.target.value as "image" | "video" })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          >
            <option value="image">Image</option>
            <option value="video">Video (MP4/WebM)</option>
          </select>
          <input
            placeholder="Linked product slug (optional)"
            value={form.product_slug}
            onChange={(e) => setForm({ ...form, product_slug: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            placeholder="Short caption (optional)"
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm sm:col-span-2"
          />
        </div>
        <ShowroomUploadInput
          label="Story Media URL (image or short video)"
          value={form.media_url}
          accept={form.media_type === "video" ? "video/mp4,video/webm" : "image/*"}
          onChange={(url) => setForm({ ...form, media_url: url })}
        />
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            Duration (sec)
            <input
              type="number"
              min={3}
              max={60}
              value={form.duration_sec}
              onChange={(e) => setForm({ ...form, duration_sec: Number(e.target.value) })}
              className="min-h-9 w-20 rounded-sm border border-border-strong bg-canvas px-2"
            />
          </label>
          <label className="inline-flex items-center gap-2 font-medium text-ink">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            />
            Published
          </label>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-sm bg-accent-accessible px-4 text-sm font-semibold text-white"
          >
            {saving ? "Saving…" : "Save Story"}
          </button>
          {status ? <span className="text-xs text-ink-secondary">{status}</span> : null}
        </div>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {initial.map((s) => (
          <div key={s.id} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface p-3 text-xs">
            <div className="min-w-0">
              <p className="font-semibold text-accent-accessible">{s.category}</p>
              <p className="truncate font-bold text-ink">{s.title}</p>
              <p className="text-ink-muted">{s.media_type} · {s.duration_sec}s</p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(s.id)}
              aria-label="Delete story"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-red-200 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
