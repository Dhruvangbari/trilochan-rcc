"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#F4F2ED] px-6 text-center text-[#17191C]">
        <h1 className="text-3xl font-bold">Application Error</h1>
        <p className="mt-3 max-w-md text-sm text-[#55595E]">
          A critical error occurred. Please refresh the page to continue.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 bg-[#AE3F22] px-5 py-2.5 font-mono text-xs font-medium tracking-widest text-white uppercase"
        >
          Reload
        </button>
      </body>
    </html>
  );
}
