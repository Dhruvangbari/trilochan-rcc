"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { Layers } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SafeImageProps extends Omit<ImageProps, "alt"> {
  alt: string;
  fallbackLabel?: string;
}

/**
 * Resilient Next.js Image wrapper that displays an architectural fallback
 * surface if a remote image fails to load or is missing.
 */
export function SafeImage({
  alt,
  fallbackLabel = "Trilochan RCC",
  className,
  onError,
  ...props
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !props.src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-muted p-6 text-center text-ink-muted",
          className
        )}
      >
        <Layers className="h-6 w-6 stroke-[1.5]" aria-hidden="true" />
        <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <Image
      alt={alt}
      className={className}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      {...props}
    />
  );
}
