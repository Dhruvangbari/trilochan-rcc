"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldAlert, Terminal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  enableDevSandboxAction,
  resetAdminPasswordAction,
  signInAdminAction,
} from "@/features/admin/actions";

export function AdminLoginClient({
  mode,
  canUseDevSandbox,
}: {
  mode: "supabase" | "demo";
  canUseDevSandbox: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resetMode, setResetMode] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    const res = await resetAdminPasswordAction(email);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Could not send reset email.");
      return;
    }
    setNotice(
      "If that email is registered, a password reset link has been sent. Check your inbox and spam folder."
    );
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signInAdminAction({ email, password });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Sign in failed.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  async function handleDevSandbox() {
    setError(null);
    setLoading(true);
    const res = await enableDevSandboxAction();
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Could not start local sandbox.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main
      id="main-content"
      className="bg-architectural-grid flex min-h-screen items-center justify-center px-5 py-16"
    >
      <div className="w-full max-w-md border border-border-strong bg-surface p-8 shadow-[0_24px_60px_-28px_rgba(23,25,28,0.22)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 bg-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-medium tracking-[0.16em] text-ink uppercase">
              Trilochan RCC
            </span>
          </div>
          <Lock className="h-4 w-4 text-ink-muted" aria-hidden="true" />
        </div>

        <h1 className="mt-6 font-display text-3xl font-bold text-ink">
          Admin Sign In
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Authorized owner access only. Public registration is disabled.
        </p>

        {mode === "demo" ? (
          <div className="mt-6 border border-accent/40 bg-terracotta-100/70 p-4 text-xs leading-5 text-charcoal-900">
            <div className="flex items-start gap-2.5">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Supabase Not Connected</p>
                <p className="mt-1">
                  Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
                  <code>.env.local</code> to enable real remote authentication,
                  database persistence, and cloud storage.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {mode === "supabase" ? (
          resetMode ? (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-email"
                  className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase"
                >
                  Registered Admin Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-11 w-full rounded-[2px] border border-border-strong bg-canvas px-3.5 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
                />
              </div>
              {error ? (
                <p role="alert" className="text-xs text-accent-accessible">
                  {error}
                </p>
              ) : null}
              {notice ? (
                <p role="status" className="border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
                  {notice}
                </p>
              ) : null}
              <Button type="submit" disabled={loading} className="w-full" size="lg">
                {loading ? "Sending Link…" : "Send Reset Link"}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setNotice(null);
                  setError(null);
                }}
                className="w-full text-center text-xs font-medium text-ink-muted hover:text-ink"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-11 w-full rounded-[2px] border border-border-strong bg-canvas px-3.5 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block font-mono text-[10px] font-medium tracking-[0.14em] text-ink-muted uppercase"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-11 w-full rounded-[2px] border border-border-strong bg-canvas px-3.5 text-base text-ink focus:border-ink focus:outline-none sm:text-sm"
                />
              </div>

              {error ? (
                <p role="alert" className="text-xs text-accent-accessible">
                  {error}
                </p>
              ) : null}

              <Button type="submit" disabled={loading} className="w-full" size="lg">
                {loading ? "Signing in…" : "Sign In"}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setResetMode(true);
                  setError(null);
                }}
                className="w-full text-center text-xs font-medium text-ink-muted hover:text-ink"
              >
                Forgot password? Send recovery email
              </button>
            </form>
          )
        ) : canUseDevSandbox ? (
          <div className="mt-6 space-y-4">
            {error ? (
              <p role="alert" className="text-xs text-accent-accessible">
                {error}
              </p>
            ) : null}
            <Button
              type="button"
              onClick={handleDevSandbox}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              <Terminal className="h-4 w-4" aria-hidden="true" />
              {loading ? "Opening…" : "Open Local Demo Sandbox (Dev Only)"}
            </Button>
            <p className="text-center font-mono text-[10px] leading-4 text-ink-muted">
              Available strictly during local development (`next dev`). Production
              builds require real Supabase Authentication.
            </p>
          </div>
        ) : (
          <p className="mt-6 border border-border bg-canvas p-4 text-xs leading-5 text-ink-secondary">
            Admin login is locked in production until Supabase environment
            variables are configured.
          </p>
        )}

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] text-ink-muted uppercase hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Website
        </Link>
      </div>
    </main>
  );
}
