import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_ADMIN_COOKIE_NAME } from "./config/site";

/**
 * Next.js 16 Proxy (replaces deprecated middleware.ts).
 * 1. Refreshes Supabase SSR auth cookies when Supabase is configured.
 * 2. Performs an immediate HTTP-level redirect (307) for unauthenticated /admin
 *    requests so crawlers/clients never receive the admin layout shell.
 *
 * Defence in depth: every admin Server Component, Server Action, and protected
 * API route STILL runs its own strict server-side authorization check.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;

  const isProtectedAdminRoute =
    pathname === "/admin" ||
    (pathname.startsWith("/admin/") && pathname !== "/admin/login");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const supabaseReady = Boolean(
    supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("https://")
  );

  if (supabaseReady && supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (isProtectedAdminRoute && !user) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return response;
  }

  // Local Demo Mode (no Supabase configured)
  if (isProtectedAdminRoute) {
    const hasDevSandbox =
      process.env.NODE_ENV === "development" &&
      request.cookies.get(DEMO_ADMIN_COOKIE_NAME)?.value === "active";
    if (!hasDevSandbox) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif)$).*)",
  ],
};
