import { cookies } from "next/headers";
import { DEMO_ADMIN_COOKIE_NAME } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DataSourceMode } from "@/types/database";

export interface AuthSessionState {
  mode: DataSourceMode;
  isAuthenticated: boolean;
  isAdmin: boolean;
  email: string | null;
  fullName: string | null;
  canUseDevSandbox: boolean;
}

export function isDevSandboxAllowed(): boolean {
  return !isSupabaseConfigured() && process.env.NODE_ENV === "development";
}

/**
 * Server-side authentication and role check.
 * - Supabase mode: verifies JWT via getUser() and checks profiles.role === 'admin'.
 * - Demo mode (no Supabase): NEVER grants admin access in production builds;
 *   only permits an explicit local preview cookie in development mode.
 */
export async function getAuthSession(): Promise<AuthSessionState> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        return {
          mode: "supabase",
          isAuthenticated: false,
          isAdmin: false,
          email: null,
          fullName: null,
          canUseDevSandbox: false,
        };
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name, email")
        .eq("id", user.id)
        .single();

      return {
        mode: "supabase",
        isAuthenticated: true,
        isAdmin: profile?.role === "admin",
        email: profile?.email ?? user.email ?? null,
        fullName: profile?.full_name ?? null,
        canUseDevSandbox: false,
      };
    } catch {
      return {
        mode: "supabase",
        isAuthenticated: false,
        isAdmin: false,
        email: null,
        fullName: null,
        canUseDevSandbox: false,
      };
    }
  }

  const canUseDevSandbox = isDevSandboxAllowed();
  if (!canUseDevSandbox) {
    return {
      mode: "demo",
      isAuthenticated: false,
      isAdmin: false,
      email: null,
      fullName: null,
      canUseDevSandbox: false,
    };
  }

  const cookieStore = await cookies();
  const hasSandboxCookie =
    cookieStore.get(DEMO_ADMIN_COOKIE_NAME)?.value === "active";

  return {
    mode: "demo",
    isAuthenticated: hasSandboxCookie,
    isAdmin: hasSandboxCookie,
    email: hasSandboxCookie ? "local-demo@localhost" : null,
    fullName: hasSandboxCookie ? "Local Dev Sandbox" : null,
    canUseDevSandbox: true,
  };
}

export async function requireAdminSession(): Promise<AuthSessionState> {
  const session = await getAuthSession();
  if (!session.isAdmin) {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return session;
}
