"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteVideoAction, saveVideoAction } from "@/features/admin/showroom-actions";
import { ShowroomUploadInput } from "@/features/admin/ShowroomUploadInput";
import type { ProductVideo } from "@/types/database";

const EMPTY = {
  category: "Showroom",
  title: "",
  description: "",
  video_url: "",
  thumbnail_url: "",
  caption_url: "",
  orientation: "horizontal" as "horizontal" | "vertical",
  product_slug: "",
  sort_order: 0,
  is_published: true,
};

export function VideosManager({ initial }: { initial: ProductVideo[] }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const res = await saveVideoAction(form);
    setSaving(false);
    if (!res.ok) {
      setStatus(res.error || "Could not save video.");
      return;
    }
    setForm(EMPTY);
    setStatus("Video saved.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this video?")) return;
    await deleteVideoAction(id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 rounded-sm border border-border bg-surface p-5"
      >
        <h2 className="font-display text-base font-bold text-ink">Add Product or Yard Video</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Category (e.g. Product Demo, Manufacturing, Reel)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            required
            placeholder="Video title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <select
            value={form.orientation}
            onChange={(e) =>
              setForm({ ...form, orientation: e.target.value as "horizontal" | "vertical" })
            }
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          >
            <option value="horizontal">Horizontal (16:9)</option>
            <option value="vertical">Vertical Reel (9:16)</option>
          </select>
          <input
            placeholder="Linked product slug (optional)"
            value={form.product_slug}
            onChange={(e) => setForm({ ...form, product_slug: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            placeholder="Short description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm sm:col-span-2"
          />
        </div>
        <ShowroomUploadInput
          label="Video File (MP4/WebM, max 25 MB) or URL"
          value={form.video_url}
          accept="video/mp4,video/webm"
          onChange={(url) => setForm({ ...form, video_url: url })}
        />
        <ShowroomUploadInput
          label="Thumbnail Image (optional)"
          value={form.thumbnail_url}
          onChange={(url) => setForm({ ...form, thumbnail_url: url })}
        />
        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink">
          <input
            type="checkbox"
            checked={form.is_published}
            onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
          />
          Published
        </label>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-sm bg-accent-accessible px-4 text-sm font-semibold text-white"
          >
            {saving ? "Saving…" : "Save Video"}
          </button>
          {status ? <span className="text-xs text-ink-secondary">{status}</span> : null}
        </div>
      </form>

      <div className="space-y-3">
        {initial.map((v) => (
          <div key={v.id} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface p-4 text-xs">
            <div>
              <p className="font-semibold text-accent-accessible">
                {v.category} · {v.orientation}
              </p>
              <p className="text-sm font-bold text-ink">{v.title}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(v.id)}
              aria-label="Delete video"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-red-200 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
