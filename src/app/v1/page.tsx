import type { Metadata } from "next";
import Link from "next/link";
import { ProjectGrid } from "@/components/hub/ProjectGrid";
import type { ProjectItem } from "@/components/hub/ProjectGrid";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Hub v1",
  description: "Personal hub — resume and project directory",
};

const PROJECTS: ProjectItem[] = [
  {
    title: "Blog",
    description: "Personal blog — notes and posts.",
    href: "/blog",
    size: "wide",
  },
  {
    title: "Tools",
    description: "Small utilities and interactive tools in one place.",
    href: "/tools",
    size: "wide",
  },
  {
    title: "Tasks",
    description: "Kanban + Eisenhower task manager.",
    href: "/tasks",
    size: "wide",
  },
  {
    title: "Project Alpha",
    description: "Branching project or tool. Description and link TBD.",
    href: "#",
    size: "default",
  },
  {
    title: "Project Beta",
    description: "Another branch. Add real projects and routes as you build.",
    href: "#",
    size: "default",
  },
  {
    title: "Project Gamma",
    description: "Optional taller card for a featured or larger project.",
    href: "#",
    size: "tall",
  },
  {
    title: "Project Delta",
    description: "More projects go here. Replace with real entries.",
    href: "#",
    size: "default",
  },
];

export default async function V1HubPage(): Promise<React.ReactElement> {
  const { user } = await getSession();
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-8 md:px-10 md:py-12">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                brydencodes
              </h1>
              <p className="mt-2 max-w-xl text-muted md:text-lg">
                Personal web application hub — a minimal resume and project
                directory. Each card branches to a sub-project or tool.
              </p>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <SignOutButton />
              ) : (
                <Link
                  href="/login?next=/v1"
                  className="text-sm font-medium text-muted hover:text-foreground transition-colors"
                >
                  Sign in
                </Link>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="px-6 py-10 md:px-10 md:py-14">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-6 text-sm font-medium uppercase tracking-wider text-muted">
            Projects
          </h2>
          <ProjectGrid projects={PROJECTS} />
        </div>
      </main>
    </div>
  );
}
