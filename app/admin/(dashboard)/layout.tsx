import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/features/admin/AdminShell";
import { getAuthSession } from "@/services/auth-service";
import { Skeleton } from "@/components/ui/Skeleton";

async function ProtectedAdminBoundary({ children }: { children: ReactNode }) {
  const session = await getAuthSession();
  if (!session.isAdmin) {
    redirect("/admin/login");
  }
  return (
    <AdminShell mode={session.mode} email={session.email}>
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas p-8">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="mt-6 h-72 w-full" />
        </div>
      }
    >
      <ProtectedAdminBoundary>{children}</ProtectedAdminBoundary>
    </Suspense>
  );
}
