"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  deleteManufacturingStepAction,
  saveManufacturingStepAction,
} from "@/features/admin/showroom-actions";
import { ShowroomUploadInput } from "@/features/admin/ShowroomUploadInput";
import type { ManufacturingStep } from "@/types/database";

const EMPTY = {
  step_number: 1,
  title: "",
  body: "",
  media_url: "",
  media_type: "image" as "image" | "video",
  sort_order: 0,
  is_published: true,
};

export function ManufacturingManager({ initial }: { initial: ManufacturingStep[] }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const res = await saveManufacturingStepAction(form);
    setSaving(false);
    if (!res.ok) {
      setStatus(res.error || "Could not save step.");
      return;
    }
    setForm({ ...EMPTY, step_number: form.step_number + 1 });
    setStatus("Manufacturing step saved.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this manufacturing step?")) return;
    await deleteManufacturingStepAction(id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 rounded-sm border border-border bg-surface p-5"
      >
        <h2 className="font-display text-base font-bold text-ink">
          Add Verified Process Step
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="number"
            min={1}
            max={50}
            required
            placeholder="Step #"
            value={form.step_number}
            onChange={(e) => setForm({ ...form, step_number: Number(e.target.value) })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <input
            required
            placeholder="Title (e.g. Mould Preparation)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm sm:col-span-2"
          />
          <textarea
            required
            rows={3}
            placeholder="Factual description (do not invent machinery specs or curing times)"
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            className="rounded-sm border border-border-strong bg-canvas p-3 text-sm sm:col-span-3"
          />
        </div>
        <ShowroomUploadInput
          label="Optional Step Photo"
          value={form.media_url}
          onChange={(url) => setForm({ ...form, media_url: url })}
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-sm bg-accent-accessible px-4 text-sm font-semibold text-white"
          >
            {saving ? "Saving…" : "Save Step"}
          </button>
          {status ? <span className="text-xs text-ink-secondary">{status}</span> : null}
        </div>
      </form>

      <div className="space-y-3">
        {initial.map((s) => (
          <div key={s.id} className="flex items-start justify-between gap-3 rounded-sm border border-border bg-surface p-4 text-xs">
            <div>
              <p className="font-mono font-bold text-accent-accessible">STEP {s.step_number}</p>
              <p className="text-sm font-bold text-ink">{s.title}</p>
              <p className="mt-1 text-ink-secondary">{s.body}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(s.id)}
              aria-label="Delete step"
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
