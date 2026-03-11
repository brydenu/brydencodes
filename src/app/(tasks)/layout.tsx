import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth";
import { TasksNav } from "./_components/TasksNav";
import "./tasks.css";

export const metadata: Metadata = {
  title: "Tasks",
  description: "Kanban + Eisenhower task manager",
};

export default async function TasksBranchLayout({
  children,
}: Readonly<{ children: React.ReactNode }>): Promise<React.ReactElement> {
  await requireAuth("/tasks");
  return (
    <div className="tasks-branch min-h-screen bg-[var(--tasks-background)] text-[var(--tasks-foreground)]">
      <TasksNav />
      <main className="tasks-main">{children}</main>
    </div>
  );
}
