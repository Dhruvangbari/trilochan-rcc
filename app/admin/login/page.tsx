import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminLoginClient } from "@/features/admin/AdminLoginClient";
import { getAuthSession } from "@/services/auth-service";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

async function LoginGate() {
  const session = await getAuthSession();
  if (session.isAdmin) {
    redirect("/admin");
  }
  return (
    <AdminLoginClient
      mode={session.mode}
      canUseDevSandbox={session.canUseDevSandbox}
    />
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-6">
          <Skeleton className="h-96 w-full max-w-md" />
        </div>
      }
    >
      <LoginGate />
    </Suspense>
  );
}
