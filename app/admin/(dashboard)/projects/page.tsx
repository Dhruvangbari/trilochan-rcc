import type { Metadata } from "next";
import { getProjects } from "@/services/data-service";
import { AdminProjectsManager } from "@/features/projects/AdminProjectsManager";

export const metadata: Metadata = {
  title: "Admin — Projects",
  robots: { index: false, follow: false },
};

export default async function AdminProjectsPage() {
  const projects = await getProjects({ includeUnpublished: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Completed Projects
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Publish authentic, owner-approved installation photographs to the
          public Projects showcase.
        </p>
      </div>
      <AdminProjectsManager initialProjects={projects} />
    </div>
  );
}
