"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

export function ImageUploadField({
  label,
  bucket,
  onUploaded,
}: {
  label: string;
  bucket: "product-media" | "gallery-media" | "site-media";
  onUploaded: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setError(json.error || "Upload failed.");
        return;
      }
      onUploaded(json.url);
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-border-strong bg-canvas px-4 py-2 font-mono text-[10px] font-medium tracking-[0.12em] text-ink uppercase transition-colors hover:border-ink">
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{uploading ? "Uploading…" : label}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFileChange}
          disabled={uploading}
          className="sr-only"
        />
      </label>
      {error ? <p className="mt-1 text-xs text-accent-accessible">{error}</p> : null}
    </div>
  );
}
