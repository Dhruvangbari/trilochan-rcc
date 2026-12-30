"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  BarChart3,
  BookOpen,
  Box,
  Boxes,
  Building2,
  Calculator,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  ClipboardCheck,
  Compass,
  ExternalLink,
  Factory,
  FileText,
  FolderTree,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  QrCode,
  Settings2,
  ShieldAlert,
  Sparkles,
  Truck,
  Users,
  Video,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { adminNavItems } from "@/config/navigation";
import { signOutAdminAction } from "@/features/admin/actions";
import { cn } from "@/lib/utils/cn";
import type { DataSourceMode } from "@/types/database";

const iconMap = {
  LayoutDashboard,
  BarChart3,
  CalendarCheck,
  CirclePlay,
  Video,
  Compass,
  Box,
  Factory,
  Sparkles,
  Package,
  FolderTree,
  Boxes,
  ClipboardCheck,
  Building2,
  FileText,
  Users,
  MessageSquareText,
  Truck,
  QrCode,
  Calculator,
  BookOpen,
  Images,
  Settings2,
} as const;

export function AdminShell({
  children,
  mode,
  email,
}: {
  children: ReactNode;
  mode: DataSourceMode;
  email: string | null;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop collapsible sidebar (lg+) */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-charcoal-800 bg-surface-inverse text-ink-inverse transition-[width] duration-200 lg:flex",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="flex items-center justify-between border-b border-charcoal-800 px-5 py-5">
          {!collapsed ? (
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 shrink-0 bg-accent" aria-hidden="true" />
                <span className="truncate font-display text-lg font-bold tracking-tight">
                  Trilochan RCC
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-ink-inverse-muted uppercase">
                Admin Portal
              </p>
            </div>
          ) : (
            <span className="mx-auto h-3 w-3 bg-accent" aria-hidden="true" />
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-charcoal-700 text-ink-inverse-muted hover:border-concrete-50 hover:text-concrete-50"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav aria-label="Admin" className="flex-1 space-y-1 p-3">
          {adminNavItems.map((item) => {
            const Icon = iconMap[item.icon];
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-accent-accessible text-concrete-pure"
                    : "text-ink-inverse-muted hover:bg-charcoal-800 hover:text-concrete-50"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed ? <span className="truncate">{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-charcoal-800 p-4 text-xs">
          {!collapsed ? (
            <p className="truncate font-mono text-[10px] text-ink-inverse-muted">
              {email || "Admin"}
            </p>
          ) : null}
          <div className={cn("mt-3 flex flex-col gap-2", collapsed && "items-center")}>
            <Link
              href="/"
              target="_blank"
              title="View Live Site"
              className="inline-flex min-h-9 items-center gap-1.5 text-concrete-50/80 hover:text-concrete-50"
            >
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed ? <span>View Live Site</span> : null}
            </Link>
            <form action={signOutAdminAction}>
              <button
                type="submit"
                title="Sign Out"
                className="inline-flex min-h-9 items-center gap-1.5 text-ink-inverse-muted hover:text-accent"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed ? <span>Sign Out</span> : null}
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      <AnimatePresence>
      {sidebarOpen ? (
        <div className="fixed inset-0 z-[100] flex lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-charcoal-950/70 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-72 max-w-[85vw] flex-col bg-surface-inverse pt-safe text-ink-inverse shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-charcoal-800 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 bg-accent" aria-hidden="true" />
                <span className="font-display text-lg font-bold">Admin Portal</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin menu"
                className="flex h-11 w-11 items-center justify-center border border-charcoal-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Admin Mobile" className="flex-1 space-y-1 overflow-y-auto p-3">
              {adminNavItems.map((item) => {
                const Icon = iconMap[item.icon];
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex min-h-12 items-center gap-3 px-4 text-sm font-medium",
                      active
                        ? "bg-accent-accessible text-white"
                        : "text-ink-inverse-muted hover:bg-charcoal-800"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-charcoal-800 p-4 pb-safe text-xs">
              <p className="truncate font-mono text-[10px] text-ink-inverse-muted">
                {email || "Admin"}
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href="/"
                  target="_blank"
                  className="inline-flex min-h-10 items-center gap-2 text-concrete-50"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  View Live Site
                </Link>
                <form action={signOutAdminAction}>
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center gap-2 text-accent"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign Out
                  </button>
                </form>
              </div>
            </div>
          </motion.aside>
        </div>
      ) : null}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile / Tablet header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 pt-safe backdrop-blur-sm lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-11 w-11 items-center justify-center border border-border-strong bg-canvas"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-base font-bold text-ink">
              Trilochan Admin
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1 border border-border-strong px-3 font-mono text-[10px] uppercase text-ink"
          >
            Site
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
        </header>

        {mode === "demo" ? (
          <div className="flex items-start gap-2.5 border-b border-accent/30 bg-terracotta-100/80 px-4 py-3 text-xs leading-5 text-charcoal-900 sm:px-8">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible"
              aria-hidden="true"
            />
            <p>
              <strong>Local Demo Mode:</strong> Changes persist locally in{" "}
              <code>.data/demo-store.json</code>. Connect Supabase in{" "}
              <code>.env.local</code> for remote PostgreSQL, Auth, and Cloud
              Storage.
            </p>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-safe sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
