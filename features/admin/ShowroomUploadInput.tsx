"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

export function ShowroomUploadInput({
  label,
  value,
  onChange,
  accept = "image/*",
  placeholder = "https://… or upload a file",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  placeholder?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "showroom-media");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setError(json.error || "Upload failed.");
      } else {
        onChange(json.url);
      }
    } catch {
      setError("Network error while uploading.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-ink-secondary">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-10 flex-1 rounded-sm border border-border-strong bg-canvas px-3 text-sm text-ink"
        />
        <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-border-strong bg-surface px-3 text-xs font-semibold text-ink hover:border-ink">
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          {uploading ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
