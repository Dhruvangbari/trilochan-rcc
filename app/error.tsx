"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error.digest ?? "unknown");
  }, [error]);

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-24 text-center"
    >
      <p className="font-mono text-xs tracking-[0.2em] text-accent-accessible uppercase">
        Unexpected Error
      </p>
      <h1 className="mt-4 font-display text-4xl font-bold text-ink">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-ink-muted">
        We encountered an issue loading this view. Please retry or contact
        Trilochan RCC directly if the problem persists.
      </p>
      <div className="mt-8 flex gap-3">
        <Button onClick={reset}>Try Again</Button>
      </div>
    </main>
  );
}
