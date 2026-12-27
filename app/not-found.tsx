import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="bg-architectural-grid flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center"
    >
      <p className="font-mono text-xs tracking-[0.2em] text-accent-accessible uppercase">
        Error 404
      </p>
      <h1 className="mt-4 font-display text-5xl font-bold tracking-tight text-ink sm:text-6xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-ink-muted">
        The page you requested does not exist or may have been moved. Explore
        our catalogue or return to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClasses({ variant: "primary" })}>
          Return Home
        </Link>
        <Link
          href="/products"
          className={buttonClasses({ variant: "outline" })}
        >
          Explore Products
        </Link>
      </div>
    </main>
  );
}
