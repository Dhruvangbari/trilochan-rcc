import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getProjects, getSiteSettings } from "@/services/data-service";
import { ProjectsClient } from "@/features/projects/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects Showcase",
  description:
    "Explore owner-approved residential, commercial, industrial, and compound wall RCC projects by Trilochan RCC in Boisar East, Palghar.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const [projects, settings] = await Promise.all([
    getProjects(),
    getSiteSettings(),
  ]);

  return (
    <div className="bg-canvas py-10 sm:py-14">
      <div className="container-site">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
            Authentic Work Only
          </p>
          <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
            Projects Showcase
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
            Filter verified installations across residential, commercial,
            industrial, compound wall, and custom RCC categories. We never
            display stock photography as completed company work.
          </p>
        </div>

        <div className="mt-8">
          <ProjectsClient
            projects={projects}
            whatsappNumber={settings.whatsapp_number}
          />
        </div>
      </div>
    </div>
  );
}
